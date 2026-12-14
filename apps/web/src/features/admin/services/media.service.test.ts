import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SignedCloudinaryUploadDto } from '@sl-travel/shared-types';
import { uploadFileToCloudinaryDirect } from './media.service';

const signed: SignedCloudinaryUploadDto = {
  cloudName: 'demo-cloud',
  apiKey: 'demo-key',
  timestamp: 1700000000,
  signature: 'signed-value',
  folder: 'sl-travel/destinations/sigiriya',
  resourceType: 'image',
  allowedFormats: 'jpg,jpeg,png,webp',
  maxFileBytes: 10485760,
  uploadUrl: 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
  entityId: 'dest-1',
  entitySlug: 'sigiriya',
  entityType: 'DESTINATION',
};

function stubUploadResponse(body: Record<string, unknown>, status = 200) {
  const open = vi.fn();
  const send = vi.fn();
  vi.stubGlobal(
    'XMLHttpRequest',
    class {
      status = status;
      responseText = JSON.stringify(body);
      upload = {};
      onload?: () => void;
      open = open;
      send(form: FormData) {
        send(form);
        this.onload?.();
      }
    },
  );
  return { open, send };
}

afterEach(() => vi.unstubAllGlobals());

describe('direct Cloudinary upload response', () => {
  it('sends signed parameters and retains the asset identity and metadata for association', async () => {
    const { open, send } = stubUploadResponse({
      public_id: 'sl-travel/destinations/sigiriya/cover',
      asset_id: 'cloudinary-asset-id',
      resource_type: 'image',
      secure_url: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/cover.jpg',
      format: 'jpg',
      width: 1600,
      height: 1200,
      bytes: 420000,
    });
    const result = await uploadFileToCloudinaryDirect(new File(['photo'], 'cover.jpg'), signed);
    expect(open).toHaveBeenCalledWith('POST', signed.uploadUrl);
    expect((send.mock.calls[0]![0] as FormData).get('signature')).toBe(signed.signature);
    expect(result).toEqual({
      publicId: 'sl-travel/destinations/sigiriya/cover',
      assetId: 'cloudinary-asset-id',
      resourceType: 'image',
      secureUrl: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/cover.jpg',
      format: 'jpg',
      width: 1600,
      height: 1200,
      bytes: 420000,
    });
  });

  it('rejects incomplete success responses before attempting association', async () => {
    stubUploadResponse({
      secure_url: 'https://res.cloudinary.com/demo-cloud/image/upload/cover.jpg',
    });
    await expect(
      uploadFileToCloudinaryDirect(new File(['photo'], 'cover.jpg'), signed),
    ).rejects.toThrow('incomplete image upload response');
  });

  it('surfaces a Cloudinary upload error', async () => {
    stubUploadResponse({ error: { message: 'Invalid upload signature' } }, 401);
    await expect(
      uploadFileToCloudinaryDirect(new File(['photo'], 'cover.jpg'), signed),
    ).rejects.toThrow('Invalid upload signature');
  });
});
