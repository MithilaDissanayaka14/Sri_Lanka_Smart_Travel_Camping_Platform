import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import type { AppEnv } from '@/config/env.schema';
import type {
  MediaResourceType,
  MediaStorageProvider,
  SignedUploadParams,
  SignedUploadRequest,
  VerifiedCloudinaryAsset,
} from '@/integrations/cloudinary/cloudinary.interface';

export const ALLOWED_CLOUDINARY_FORMATS = ['jpg', 'jpeg', 'png', 'webp'] as const;
const ALLOWED_FORMAT_STRING = 'jpg,jpeg,png,webp';
const MIN_IMAGE_DIMENSION = 50;
const MAX_IMAGE_DIMENSION = 10000;

@Injectable()
export class CloudinaryService implements MediaStorageProvider {
  private readonly logger = new Logger(CloudinaryService.name);
  private readonly cloudName?: string;
  private readonly apiKey?: string;
  private readonly apiSecret?: string;
  private readonly maxFileBytes: number;
  private readonly maxFilesPerRequest: number;

  constructor(private readonly configService: ConfigService<AppEnv, true>) {
    this.cloudName = this.configService.get('CLOUDINARY_CLOUD_NAME', { infer: true });
    this.apiKey = this.configService.get('CLOUDINARY_API_KEY', { infer: true });
    this.apiSecret = this.configService.get('CLOUDINARY_API_SECRET', { infer: true });
    this.maxFileBytes =
      this.configService.get('CLOUDINARY_MAX_FILE_BYTES', { infer: true }) ?? 10 * 1024 * 1024;
    this.maxFilesPerRequest =
      this.configService.get('CLOUDINARY_MAX_FILES_PER_REQUEST', { infer: true }) ?? 5;

    const partialConfig =
      Boolean(this.cloudName || this.apiKey || this.apiSecret) && !this.isConfigured();

    if (partialConfig) {
      this.logger.warn(
        'Partial Cloudinary configuration detected; all three CLOUDINARY_* variables are required.',
      );
    }

    if (this.isConfigured()) {
      cloudinary.config({
        cloud_name: this.cloudName,
        api_key: this.apiKey,
        api_secret: this.apiSecret,
        secure: true,
      });
    }
  }

  public isConfigured(): boolean {
    return Boolean(this.cloudName && this.apiKey && this.apiSecret);
  }

  public getCloudName(): string | undefined {
    return this.cloudName;
  }

  public getMaxFileBytes(): number {
    return this.maxFileBytes;
  }

  public getMaxFilesPerRequest(): number {
    return this.maxFilesPerRequest;
  }

  public createSignedUploadParams(request: SignedUploadRequest): SignedUploadParams {
    this.assertConfigured();

    const timestamp = Math.floor(Date.now() / 1000);
    const resourceType: MediaResourceType = request.resourceType ?? 'image';
    const sanitizedFolder = request.folder.replace(/^\/+|\/+$/g, '');
    const allowedFormats = request.allowedFormats ?? ALLOWED_FORMAT_STRING;

    const paramsToSign: Record<string, string | number> = {
      allowed_formats: allowedFormats,
      folder: sanitizedFolder,
      timestamp,
      ...(request.publicId ? { public_id: request.publicId } : {}),
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, this.apiSecret!);

    return {
      cloudName: this.cloudName!,
      apiKey: this.apiKey!,
      timestamp,
      signature,
      folder: sanitizedFolder,
      resourceType,
      allowedFormats,
      maxFileBytes: this.maxFileBytes,
      uploadUrl: `https://api.cloudinary.com/v1_1/${this.cloudName}/${resourceType}/upload`,
      ...(request.publicId ? { publicId: request.publicId } : {}),
    };
  }

  public async verifyUploadedAsset(
    publicId: string,
    resourceType: MediaResourceType = 'image',
  ): Promise<VerifiedCloudinaryAsset> {
    this.assertConfigured();

    let resource: Record<string, unknown>;
    try {
      resource = (await cloudinary.api.resource(publicId, {
        resource_type: resourceType,
      })) as Record<string, unknown>;
    } catch (err: unknown) {
      const httpCode =
        typeof err === 'object' && err !== null && 'http_code' in err
          ? Number((err as { http_code?: unknown }).http_code)
          : undefined;
      if (httpCode === 404) {
        throw new BadRequestException(
          'Uploaded asset was not found in the configured Cloudinary account.',
        );
      }
      throw new ServiceUnavailableException(
        'Unable to verify uploaded asset with Cloudinary Admin API.',
      );
    }

    const returnedPublicId = String(resource['public_id'] ?? '');
    const secureUrl = String(resource['secure_url'] ?? '');
    const returnedResourceType = String(resource['resource_type'] ?? '');
    const format = String(resource['format'] ?? '').toLowerCase();
    const width = Number(resource['width'] ?? 0);
    const height = Number(resource['height'] ?? 0);
    const bytes = Number(resource['bytes'] ?? 0);

    if (!returnedPublicId || returnedPublicId !== publicId) {
      throw new BadRequestException('Cloudinary public ID mismatch.');
    }

    if (
      !secureUrl.startsWith(`https://res.cloudinary.com/${this.cloudName}/`) ||
      returnedResourceType !== 'image'
    ) {
      throw new BadRequestException('Asset must be a valid image hosted in the configured cloud.');
    }

    if (
      !ALLOWED_CLOUDINARY_FORMATS.includes(format as (typeof ALLOWED_CLOUDINARY_FORMATS)[number])
    ) {
      throw new BadRequestException(
        `Unsupported Cloudinary asset format "${format}". Only JPEG, PNG, and WebP images are permitted.`,
      );
    }

    if (!Number.isFinite(bytes) || bytes <= 0 || bytes > this.maxFileBytes) {
      throw new BadRequestException(
        `Uploaded image byte size (${bytes}) exceeds the ${this.maxFileBytes} byte limit.`,
      );
    }

    if (
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width < MIN_IMAGE_DIMENSION ||
      height < MIN_IMAGE_DIMENSION ||
      width > MAX_IMAGE_DIMENSION ||
      height > MAX_IMAGE_DIMENSION
    ) {
      throw new BadRequestException(
        `Image dimensions (${width}x${height}) must be between ${MIN_IMAGE_DIMENSION}px and ${MAX_IMAGE_DIMENSION}px.`,
      );
    }

    return {
      assetId: typeof resource['asset_id'] === 'string' ? resource['asset_id'] : undefined,
      publicId: returnedPublicId,
      secureUrl,
      resourceType: 'image',
      format,
      width,
      height,
      bytes,
    };
  }

  public async deleteAsset(
    publicId: string,
    resourceType: MediaResourceType = 'image',
  ): Promise<{ deleted: boolean }> {
    this.assertConfigured();

    try {
      const result = (await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        invalidate: true,
      })) as { result?: string };

      return {
        deleted: result.result === 'ok' || result.result === 'not found',
      };
    } catch {
      throw new ServiceUnavailableException('Cloudinary asset deletion request failed.');
    }
  }

  private assertConfigured(): void {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        'Cloudinary media storage is not configured in environment variables.',
      );
    }
  }
}
