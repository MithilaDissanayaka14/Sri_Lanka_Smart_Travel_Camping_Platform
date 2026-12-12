import type { AdminMediaAssetDto, MediaEntityKind } from '@sl-travel/shared-types';
import {
  associateUploadedAsset,
  cleanupOrphanUpload,
  requestSignedMediaUpload,
  uploadFileToCloudinaryDirect,
} from '@/features/admin/services/media.service';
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
}

export async function runSignedUploadForItem(
  item: QueuedMediaUploadItem,
  target: { entityType: MediaEntityKind; entitySlug: string },
  onProgress: (percent: number, stage: QueuedMediaUploadItem['status']) => void,
): Promise<AdminMediaAssetDto> {
  onProgress(5, 'signing');
  const signed = await requestSignedMediaUpload({
    entityType: target.entityType,
    entitySlug: target.entitySlug,
    mimeType: item.file.type,
    fileSizeBytes: item.file.size,
  });

  onProgress(15, 'uploading');
  const uploaded = await uploadFileToCloudinaryDirect(item.file, signed, (pct) => {
    onProgress(Math.max(15, Math.min(90, pct)), 'uploading');
  });

  onProgress(95, 'associating');
  try {
    const associated = await associateUploadedAsset({
      entityType: target.entityType,
      entitySlug: target.entitySlug,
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
    // Clean up orphaned asset in Cloudinary if DB persistence fails
    if (uploaded.publicId) {
      await cleanupOrphanUpload({
        entityType: target.entityType,
        entitySlug: target.entitySlug,
        publicId: uploaded.publicId,
      }).catch(() => undefined);
    }
    throw err;
  }
}

