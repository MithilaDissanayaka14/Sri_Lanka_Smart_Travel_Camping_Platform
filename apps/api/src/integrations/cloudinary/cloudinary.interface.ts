export type MediaResourceType = 'image' | 'video';

export interface SignedUploadRequest {
  folder: string;
  resourceType?: MediaResourceType;
  publicId?: string;
  allowedFormats?: string;
}

export interface SignedUploadParams {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: MediaResourceType;
  allowedFormats: string;
  maxFileBytes: number;
  uploadUrl: string;
  publicId?: string;
}

export interface VerifiedCloudinaryAsset {
  assetId?: string;
  publicId: string;
  secureUrl: string;
  resourceType: MediaResourceType;
  width: number;
  height: number;
  bytes: number;
  format: string;
}

export interface MediaAssetReference {
  publicId: string;
  secureUrl: string;
  resourceType: MediaResourceType;
  width?: number;
  height?: number;
  bytes?: number;
  format?: string;
}

export interface MediaStorageProvider {
  isConfigured(): boolean;
  getCloudName(): string | undefined;
  getMaxFileBytes(): number;
  getMaxFilesPerRequest(): number;
  createSignedUploadParams(request: SignedUploadRequest): SignedUploadParams;
  verifyUploadedAsset(
    publicId: string,
    resourceType?: MediaResourceType,
  ): Promise<VerifiedCloudinaryAsset>;
  deleteAsset(publicId: string, resourceType?: MediaResourceType): Promise<{ deleted: boolean }>;
}
