import type {
  AdminMediaAssetDto,
  MediaEntityKind,
  ModerationStatus,
  SignedCloudinaryUploadDto,
} from '@sl-travel/shared-types';
import { apiClient, unwrapApiResponse } from '@/lib/api-client';

export interface CloudinaryDirectUploadResult {
  assetId?: string;
  resourceType?: 'image';
  publicId: string;
  secureUrl: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

export interface AssociateMediaPayload {
  assetId?: string;
  resourceType?: 'image';
  entityType: MediaEntityKind;
  entitySlug: string;
  publicId: string;
  secureUrl: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  altTextEn: string;
  altTextSi?: string | null;
  captionEn?: string | null;
  captionSi?: string | null;
  isPrimary?: boolean;
  sortOrder?: number;
}

export interface UpdateMediaMetadataPayload {
  altTextEn?: string;
  altTextSi?: string | null;
  captionEn?: string | null;
  captionSi?: string | null;
  moderationStatus?: ModerationStatus;
}

export function listEntityMedia(
  entityType: MediaEntityKind,
  entityId: string,
): Promise<AdminMediaAssetDto[]> {
  return unwrapApiResponse(
    apiClient.get('/admin/media', {
      params: { entityType, entityId },
    }),
  );
}

export function requestSignedMediaUpload(payload: {
  entityType: MediaEntityKind;
  entitySlug: string;
  mimeType: string;
  fileSizeBytes: number;
  batchCount?: number;
}): Promise<SignedCloudinaryUploadDto> {
  return unwrapApiResponse(
    apiClient.post('/admin/media/sign-upload', {
      ...payload,
      resourceType: 'IMAGE',
    }),
  );
}

export function uploadFileToCloudinaryDirect(
  file: File,
  signed: SignedCloudinaryUploadDto,
  onProgress?: (percent: number) => void,
): Promise<CloudinaryDirectUploadResult> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', signed.apiKey);
    formData.append('timestamp', String(signed.timestamp));
    formData.append('signature', signed.signature);
    formData.append('folder', signed.folder);
    formData.append('allowed_formats', signed.allowedFormats);
    if (signed.publicId) {
      formData.append('public_id', signed.publicId);
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', signed.uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText || '{}') as Record<string, unknown>;
        if (xhr.status >= 200 && xhr.status < 300) {
          if (!body['public_id'] || !body['secure_url'] || body['resource_type'] !== 'image') {
            reject(new Error('Cloudinary returned an incomplete image upload response.'));
            return;
          }
          resolve({
            assetId: typeof body['asset_id'] === 'string' ? body['asset_id'] : undefined,
            resourceType: 'image',
            publicId: String(body['public_id'] ?? ''),
            secureUrl: String(body['secure_url'] ?? ''),
            format: String(body['format'] ?? '').toLowerCase(),
            width: Number(body['width'] ?? 0),
            height: Number(body['height'] ?? 0),
            bytes: Number(body['bytes'] ?? 0),
          });
          return;
        }
        const errorObj = body['error'] as { message?: string } | undefined;
        reject(new Error(errorObj?.message || `Cloudinary upload failed with HTTP ${xhr.status}.`));
      } catch {
        reject(new Error(`Cloudinary upload failed with HTTP ${xhr.status}.`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading directly to Cloudinary.'));
    };

    xhr.send(formData);
  });
}

export function associateUploadedAsset(
  payload: AssociateMediaPayload,
): Promise<AdminMediaAssetDto> {
  return unwrapApiResponse(apiClient.post('/admin/media/associate', payload));
}

export function cleanupOrphanUpload(payload: {
  entityType: MediaEntityKind;
  entitySlug: string;
  publicId: string;
}): Promise<{ cleaned: boolean }> {
  return unwrapApiResponse(apiClient.post('/admin/media/cleanup-orphan', payload));
}

export function updateMediaMetadata(
  assetId: string,
  payload: UpdateMediaMetadataPayload,
): Promise<AdminMediaAssetDto> {
  return unwrapApiResponse(apiClient.patch(`/admin/media/${assetId}`, payload));
}

export function setPrimaryMediaAsset(assetId: string): Promise<AdminMediaAssetDto> {
  return unwrapApiResponse(apiClient.patch(`/admin/media/${assetId}/primary`, {}));
}

export function reorderMediaAssets(payload: {
  entityType: MediaEntityKind;
  entityId: string;
  orderedIds: string[];
}): Promise<AdminMediaAssetDto[]> {
  return unwrapApiResponse(apiClient.patch('/admin/media/reorder', payload));
}

export function deleteMediaAsset(
  assetId: string,
  options: {
    entityType: MediaEntityKind;
    entityId: string;
    confirmPrimaryDelete?: boolean;
  },
): Promise<{ deleted: true; cloudinaryDeleted: boolean }> {
  return unwrapApiResponse(
    apiClient.delete(`/admin/media/${assetId}`, {
      params: options,
    }),
  );
}
