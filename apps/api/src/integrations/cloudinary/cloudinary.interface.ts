export type MediaResourceType = 'image' | 'video';

export interface SignedUploadRequest {
  folder: string;
  resourceType?: MediaResourceType;
  publicId?: string;
}

export interface SignedUploadParams {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: MediaResourceType;
  uploadUrl: string;
  publicId?: string;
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
  createSignedUploadParams(request: SignedUploadRequest): SignedUploadParams;
  deleteAsset(publicId: string, resourceType?: MediaResourceType): Promise<{ deleted: boolean }>;
}
