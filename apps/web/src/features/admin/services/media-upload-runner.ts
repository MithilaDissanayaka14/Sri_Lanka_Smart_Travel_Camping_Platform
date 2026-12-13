import type { AdminMediaAssetDto, MediaEntityKind } from '@sl-travel/shared-types';
import {
  associateUploadedAsset,
  requestSignedMediaUpload,
  uploadFileToCloudinaryDirect,
  type CloudinaryDirectUploadResult,
} from '@/features/admin/services/media.service';
import { ApiClientError } from '@/lib/api-client';
import { deriveDefaultAltText } from '@/features/admin/utils/media-validation';

export interface QueuedMediaUploadItem {
  localId: string;
  file: File;
  previewUrl: string;
  altTextEn: string;
  altTextSi: string;
  captionEn: string;
  captionSi: string;
  isPrimary: boolean;
  progress: number;
  status: 'queued' | 'signing' | 'uploading' | 'associating' | 'uploaded' | 'failed';
  errorMessage?: string;
  uploadedAsset?: CloudinaryDirectUploadResult;
}

export async function runSignedUploadForItem(
  item: QueuedMediaUploadItem,
  target: { entityType: MediaEntityKind; entitySlug: string },
  onProgress: (percent: number, stage: QueuedMediaUploadItem['status']) => void,
  onUploaded?: (asset: CloudinaryDirectUploadResult) => void,
): Promise<AdminMediaAssetDto> {
  let uploaded = item.uploadedAsset;
  if (!uploaded) {
    onProgress(5, 'signing');
    const signed = await requestSignedMediaUpload({
      entityType: target.entityType,
      entitySlug: target.entitySlug,
      mimeType: item.file.type,
      fileSizeBytes: item.file.size,
    });

    onProgress(15, 'uploading');
    uploaded = await uploadFileToCloudinaryDirect(item.file, signed, (pct) => {
      onProgress(Math.max(15, Math.min(90, pct)), 'uploading');
    });
    onUploaded?.(uploaded);
  }

  onProgress(95, 'associating');
  try {
    const associated = await associateUploadedAsset({
      entityType: target.entityType,
      entitySlug: target.entitySlug,
      assetId: uploaded.assetId,
      resourceType: uploaded.resourceType,
      publicId: uploaded.publicId,
      secureUrl: uploaded.secureUrl,
      format: uploaded.format,
      width: uploaded.width,
      height: uploaded.height,
      bytes: uploaded.bytes,
      altTextEn: item.altTextEn.trim() || deriveDefaultAltText(item.file.name),
      altTextSi: item.altTextSi.trim() || null,
      captionEn: item.captionEn.trim() || null,
      captionSi: item.captionSi.trim() || null,
      isPrimary: item.isPrimary,
    });
    onProgress(100, 'uploaded');
    return associated;
  } catch (err) {
    const details =
      err instanceof ApiClientError && Array.isArray(err.details)
        ? err.details.filter((detail): detail is string => typeof detail === 'string').join('; ')
        : '';
    const message = err instanceof Error ? err.message : 'Association request failed.';
    throw new Error(
      `Image uploaded, but linking failed: ${details || message} Retry to link the existing upload without uploading again.`,
      { cause: err },
    );
  }
}
