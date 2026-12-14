import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdminMediaAssetDto } from '@sl-travel/shared-types';
import { AdminMediaGallery } from '@/features/admin/components/AdminMediaGallery';
import * as mediaService from '@/features/admin/services/media.service';

const MOCK_ASSET: AdminMediaAssetDto = {
  id: 'asset-1',
  entityType: 'DESTINATION',
  entityId: 'dest-1',
  publicId: 'sl-travel/destinations/sigiriya/cover-1',
  secureUrl: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/cover-1.jpg',
  cardUrl: 'https://res.cloudinary.com/demo-cloud/image/upload/c_fill,w_960,h_720/v1/cover-1.jpg',
  thumbnailUrl:
    'https://res.cloudinary.com/demo-cloud/image/upload/c_fill,w_480,h_360/v1/cover-1.jpg',
  galleryUrl:
    'https://res.cloudinary.com/demo-cloud/image/upload/c_limit,w_1400,h_1050/v1/cover-1.jpg',
  format: 'jpg',
  width: 1600,
  height: 1200,
  bytes: 420000,
  altTextEn: 'Sigiriya fortress vista',
  altTextSi: null,
  captionEn: 'Morning reflection pool',
  captionSi: null,
  isPrimary: true,
  sortOrder: 0,
  moderationStatus: 'APPROVED',
  uploadedById: 'adm-1',
  createdAt: '2026-12-12T00:00:00.000Z',
  updatedAt: '2026-12-12T00:00:00.000Z',
};

function renderGallery(props: Partial<Parameters<typeof AdminMediaGallery>[0]> = {}) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={qc}>
      <AdminMediaGallery
        entityType="DESTINATION"
        entityId="dest-1"
        entitySlug="sigiriya"
        {...props}
      />
    </QueryClientProvider>,
  );
}

describe('AdminMediaGallery UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows empty state and rejects invalid file formats (e.g. SVG) client-side before signing', async () => {
    vi.spyOn(mediaService, 'listEntityMedia').mockResolvedValue([]);
    const signSpy = vi.spyOn(mediaService, 'requestSignedMediaUpload');

    renderGallery();

    expect(
      await screen.findByText(/No images associated with this record yet/i),
    ).toBeInTheDocument();

    const input = screen.getByLabelText(/Select gallery images/i) as HTMLInputElement;
    const svgFile = new File(['<svg></svg>'], 'malware.svg', { type: 'image/svg+xml' });
    fireEvent.change(input, { target: { files: [svgFile] } });

    expect(await screen.findByText(/Unsupported format/i)).toBeInTheDocument();
    expect(signSpy).not.toHaveBeenCalled();
  });

  it('executes signed upload -> direct Cloudinary upload -> backend associate flow on valid JPEG', async () => {
    vi.spyOn(mediaService, 'listEntityMedia')
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([MOCK_ASSET]);

    const signSpy = vi.spyOn(mediaService, 'requestSignedMediaUpload').mockResolvedValue({
      cloudName: 'demo-cloud',
      apiKey: 'demo-key',
      timestamp: 1700000000,
      signature: 'sig',
      folder: 'sl-travel/destinations/sigiriya',
      resourceType: 'image',
      allowedFormats: 'jpg,jpeg,png,webp',
      maxFileBytes: 10 * 1024 * 1024,
      uploadUrl: 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
      entityId: 'dest-1',
      entitySlug: 'sigiriya',
      entityType: 'DESTINATION',
    });

    vi.spyOn(mediaService, 'uploadFileToCloudinaryDirect').mockResolvedValue({
      publicId: 'sl-travel/destinations/sigiriya/cover-1',
      secureUrl: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/cover-1.jpg',
      format: 'jpg',
      width: 1600,
      height: 1200,
      bytes: 420000,
    });

    const associateSpy = vi
      .spyOn(mediaService, 'associateUploadedAsset')
      .mockResolvedValue(MOCK_ASSET);

    renderGallery();
    await screen.findByText(/No images associated with this record yet/i);

    // JPEG magic bytes FF D8 FF E0
    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const validFile = new File([jpegBytes], 'sigiriya-sunrise.jpg', { type: 'image/jpeg' });

    fireEvent.change(screen.getByLabelText(/Select gallery images/i), {
      target: { files: [validFile] },
    });

    await waitFor(() => {
      expect(signSpy).toHaveBeenCalledTimes(1);
      expect(associateSpy).toHaveBeenCalledTimes(1);
    });

    expect(await screen.findByText('Primary Cover')).toBeInTheDocument();
    expect(screen.getByText(/1600x1200/i)).toBeInTheDocument();
  });

  it('links an existing uploaded asset without signing or uploading again', async () => {
    vi.spyOn(mediaService, 'listEntityMedia').mockResolvedValue([]);
    const sign = vi.spyOn(mediaService, 'requestSignedMediaUpload');
    const upload = vi.spyOn(mediaService, 'uploadFileToCloudinaryDirect');
    const associate = vi
      .spyOn(mediaService, 'associateUploadedAsset')
      .mockResolvedValue(MOCK_ASSET);
    renderGallery({
      pendingQueue: [
        {
          localId: 'existing',
          file: new File([], 'cover.jpg', { type: 'image/jpeg' }),
          previewUrl: '',
          altTextEn: 'Existing Sigiriya photo',
          altTextSi: '',
          captionEn: '',
          captionSi: '',
          isPrimary: false,
          progress: 95,
          status: 'failed',
          uploadedAsset: {
            publicId: MOCK_ASSET.publicId,
            secureUrl: MOCK_ASSET.secureUrl,
            assetId: 'cloudinary-asset-1',
            resourceType: 'image',
            format: 'jpg',
            width: 1600,
            height: 1200,
            bytes: 420000,
          },
        },
      ],
    });
    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));
    await waitFor(() =>
      expect(associate).toHaveBeenCalledWith(
        expect.objectContaining({
          assetId: 'cloudinary-asset-1',
          resourceType: 'image',
          publicId: MOCK_ASSET.publicId,
          entitySlug: 'sigiriya',
          entityType: 'DESTINATION',
        }),
      ),
    );
    expect(sign).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
  });

  it('retains failed associations, retries without re-uploading, and warns on Primary delete', async () => {
    vi.spyOn(mediaService, 'listEntityMedia').mockResolvedValue([MOCK_ASSET]);
    vi.spyOn(mediaService, 'requestSignedMediaUpload').mockResolvedValue({
      cloudName: 'demo-cloud',
      apiKey: 'demo-key',
      timestamp: 1700000000,
      signature: 'sig',
      folder: 'sl-travel/destinations/sigiriya',
      resourceType: 'image',
      allowedFormats: 'jpg,jpeg,png,webp',
      maxFileBytes: 10 * 1024 * 1024,
      uploadUrl: 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
      entityId: 'dest-1',
      entitySlug: 'sigiriya',
      entityType: 'DESTINATION',
    });
    const uploadSpy = vi.spyOn(mediaService, 'uploadFileToCloudinaryDirect').mockResolvedValue({
      publicId: 'sl-travel/destinations/sigiriya/orphan-1',
      secureUrl: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/orphan-1.jpg',
      format: 'jpg',
      width: 1200,
      height: 900,
      bytes: 200000,
    });
    const associateSpy = vi
      .spyOn(mediaService, 'associateUploadedAsset')
      .mockRejectedValueOnce(new Error('DB write rejected'))
      .mockResolvedValueOnce(MOCK_ASSET);
    const cleanupSpy = vi
      .spyOn(mediaService, 'cleanupOrphanUpload')
      .mockResolvedValue({ cleaned: true });

    const deleteSpy = vi
      .spyOn(mediaService, 'deleteMediaAsset')
      .mockResolvedValue({ deleted: true, cloudinaryDeleted: true });

    renderGallery();

    expect(await screen.findByText('Sigiriya fortress vista')).toBeInTheDocument();

    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const validFile = new File([jpegBytes], 'orphan-check.jpg', { type: 'image/jpeg' });
    fireEvent.change(screen.getByLabelText(/Select gallery images/i), {
      target: { files: [validFile] },
    });

    expect(
      await screen.findByText(/Image uploaded, but linking failed: DB write rejected/i),
    ).toBeInTheDocument();
    expect(cleanupSpy).not.toHaveBeenCalled();
    expect(screen.queryByText('Linked')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));
    expect(await screen.findByText('Linked')).toBeInTheDocument();
    expect(uploadSpy).toHaveBeenCalledTimes(1);
    expect(associateSpy).toHaveBeenCalledTimes(2);
    expect(associateSpy.mock.calls[1]![0].publicId).toBe(
      'sl-travel/destinations/sigiriya/orphan-1',
    );

    fireEvent.click(screen.getByRole('button', { name: /Delete Sigiriya fortress vista/i }));
    expect(await screen.findByText(/Delete Primary Cover Image\?/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Delete Image/i }));
    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith('asset-1', {
        entityType: 'DESTINATION',
        entityId: 'dest-1',
        confirmPrimaryDelete: true,
      });
    });
  });
});
