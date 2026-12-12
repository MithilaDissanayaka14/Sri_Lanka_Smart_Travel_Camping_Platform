import type { MediaAsset } from '@prisma/client';
import type { PublicMediaSummary, SupportedLanguage } from '@sl-travel/shared-types';

function applyCloudinaryTransform(secureUrl: string, transformation: string): string {
  const marker = '/upload/';
  if (!secureUrl.includes('res.cloudinary.com') || !secureUrl.includes(marker)) {
    return secureUrl;
  }
  return secureUrl.replace(marker, `${marker}${transformation}/`);
}

export function pickPrimaryPublicMedia(
  assets: MediaAsset[],
  lang: SupportedLanguage,
): PublicMediaSummary | null {
  const approvedImages = assets
    .filter((a) => a.moderationStatus === 'APPROVED' && a.resourceType === 'IMAGE')
    .sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) {
        return a.isPrimary ? -1 : 1;
      }
      return a.sortOrder - b.sortOrder;
    });

  const primary = approvedImages[0];
  if (!primary) {
    return null;
  }

  const altText =
    lang === 'si' && primary.altTextSi && primary.altTextSi.trim().length > 0
      ? primary.altTextSi
      : primary.altTextEn;

  return {
    id: primary.id,
    publicId: primary.publicId,
    url: applyCloudinaryTransform(primary.secureUrl, 'c_fill,w_960,h_720,q_auto,f_auto'),
    thumbnailUrl: applyCloudinaryTransform(primary.secureUrl, 'c_fill,w_480,h_360,q_auto,f_auto'),
    altText,
    width: primary.width,
    height: primary.height,
  };
}

