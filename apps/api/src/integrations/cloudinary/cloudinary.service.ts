import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import type { AppEnv } from '@/config/env.schema';
import type {
  MediaResourceType,
  MediaStorageProvider,
  SignedUploadParams,
  SignedUploadRequest,
} from '@/integrations/cloudinary/cloudinary.interface';

@Injectable()
export class CloudinaryService implements MediaStorageProvider {
  private readonly cloudName?: string;
  private readonly apiKey?: string;
  private readonly apiSecret?: string;

  constructor(private readonly configService: ConfigService<AppEnv, true>) {
    this.cloudName = this.configService.get('CLOUDINARY_CLOUD_NAME', { infer: true });
    this.apiKey = this.configService.get('CLOUDINARY_API_KEY', { infer: true });
    this.apiSecret = this.configService.get('CLOUDINARY_API_SECRET', { infer: true });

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

  public createSignedUploadParams(request: SignedUploadRequest): SignedUploadParams {
    this.assertConfigured();

    const timestamp = Math.floor(Date.now() / 1000);
    const resourceType: MediaResourceType = request.resourceType ?? 'image';
    const sanitizedFolder = request.folder.replace(/^\/+|\/+$/g, '');

    const paramsToSign: Record<string, string | number> = {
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
      uploadUrl: `https://api.cloudinary.com/v1_1/${this.cloudName}/${resourceType}/upload`,
      ...(request.publicId ? { publicId: request.publicId } : {}),
    };
  }

  public async deleteAsset(
    publicId: string,
    resourceType: MediaResourceType = 'image',
  ): Promise<{ deleted: boolean }> {
    this.assertConfigured();

    const result = (await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    })) as { result?: string };

    return {
      deleted: result.result === 'ok' || result.result === 'not found',
    };
  }

  private assertConfigured(): void {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        'Cloudinary media storage is not configured in environment variables.',
      );
    }
  }
}
