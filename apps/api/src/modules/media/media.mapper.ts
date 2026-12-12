import type { MediaAsset } from '@prisma/client';
import type {
  AdminMediaAssetDto,
  PublicMediaSummary,
  SupportedLanguage,
} from '@sl-travel/shared-types';

export function applyCloudinaryTransform(secureUrl: string, transformation: string): string {
  const marker = '/upload/';
  if (!secureUrl.includes('res.cloudinary.com') || !secureUrl.includes(marker)) {
    return secureUrl;
  }
  return secureUrl.replace(marker, `${marker}${transformation}/`);
}

export function toPublicMediaSummary(
  asset: MediaAsset,
  lang: SupportedLanguage,
): PublicMediaSummary {
  const altText =
    lang === 'si' && asset.altTextSi && asset.altTextSi.trim().length > 0
      ? asset.altTextSi
      : asset.altTextEn;

  const caption =
    lang === 'si' && asset.captionSi && asset.captionSi.trim().length > 0
      ? asset.captionSi
      : (asset.captionEn ?? null);

  return {
    id: asset.id,
    publicId: asset.publicId,
    url: applyCloudinaryTransform(asset.secureUrl, 'c_fill,w_960,h_720,q_auto,f_auto'),
    thumbnailUrl: applyCloudinaryTransform(asset.secureUrl, 'c_fill,w_480,h_360,q_auto,f_auto'),
    galleryUrl: applyCloudinaryTransform(asset.secureUrl, 'c_limit,w_1400,h_1050,q_auto,f_auto'),
    heroUrl: applyCloudinaryTransform(asset.secureUrl, 'c_fill,w_1920,h_1080,q_auto,f_auto'),
    mapThumbnailUrl: applyCloudinaryTransform(asset.secureUrl, 'c_fill,w_320,h_240,q_auto,f_auto'),
    altText,
    caption,
    format: asset.format,
    width: asset.width,
    height: asset.height,
  };
}

export function pickPrimaryPublicMedia(
  assets: MediaAsset[],
  lang: SupportedLanguage,
): PublicMediaSummary | null {
  // Explicitly require isPrimary=true; first uploaded gallery asset never becomes primary automatically.
  const primary = assets
    .filter((a) => a.moderationStatus === 'APPROVED' && a.resourceType === 'IMAGE' && a.isPrimary)
    .sort((a, b) => a.sortOrder - b.sortOrder)[0];

  if (!primary) {
    return null;
  }

  return toPublicMediaSummary(primary, lang);
}

export function mapPublicMediaGallery(
  assets: MediaAsset[],
  lang: SupportedLanguage,
): PublicMediaSummary[] {
  return assets
    .filter((a) => a.moderationStatus === 'APPROVED' && a.resourceType === 'IMAGE')
    .sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) {
        return a.isPrimary ? -1 : 1;
      }
      return a.sortOrder - b.sortOrder;
    })
    .map((asset) => toPublicMediaSummary(asset, lang));
}

export function toAdminMediaDto(asset: MediaAsset): AdminMediaAssetDto {
  return {
    id: asset.id,
    entityType: asset.entityType,
    entityId: asset.entityId,
    publicId: asset.publicId,
    secureUrl: asset.secureUrl,
    cardUrl: applyCloudinaryTransform(asset.secureUrl, 'c_fill,w_960,h_720,q_auto,f_auto'),
    thumbnailUrl: applyCloudinaryTransform(asset.secureUrl, 'c_fill,w_480,h_360,q_auto,f_auto'),
    galleryUrl: applyCloudinaryTransform(asset.secureUrl, 'c_limit,w_1400,h_1050,q_auto,f_auto'),
    format: asset.format,
    width: asset.width,
    height: asset.height,
    bytes: asset.bytes,
    altTextEn: asset.altTextEn,
    altTextSi: asset.altTextSi,
    captionEn: asset.captionEn,
    captionSi: asset.captionSi,
    isPrimary: asset.isPrimary,
    sortOrder: asset.sortOrder,
    moderationStatus: asset.moderationStatus,
    uploadedById: asset.uploadedById,
    createdAt: asset.createdAt.toISOString(),
    updatedAt: asset.updatedAt.toISOString(),
  };
}
