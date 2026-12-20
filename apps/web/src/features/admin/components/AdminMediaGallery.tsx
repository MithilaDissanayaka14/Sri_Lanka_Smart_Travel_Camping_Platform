import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Eye,
  ImagePlus,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import type { AdminMediaAssetDto, MediaEntityKind } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ConfirmActionDialog } from '@/features/admin/components/ConfirmActionDialog';
import {
  useAdminMediaMutations,
  useEntityMediaQuery,
} from '@/features/admin/hooks/useAdminQueries';
import {
  runSignedUploadForItem,
  type QueuedMediaUploadItem,
} from '@/features/admin/services/media-upload-runner';
import {
  DEFAULT_MAX_FILES_PER_BATCH,
  DEFAULT_MAX_MEDIA_BYTES,
  deriveDefaultAltText,
  formatBytes,
  validateClientImageFile,
} from '@/features/admin/utils/media-validation';
import { cn } from '@/utils/cn';

interface AdminMediaGalleryProps {
  entityType: MediaEntityKind;
  entityId?: string;
  entitySlug?: string;
  pendingQueue?: QueuedMediaUploadItem[];
  onPendingQueueChange?: (
    updater: QueuedMediaUploadItem[] | ((prev: QueuedMediaUploadItem[]) => QueuedMediaUploadItem[]),
  ) => void;
}

export function AdminMediaGallery({
  entityType,
  entityId,
  entitySlug,
  pendingQueue,
  onPendingQueueChange,
}: AdminMediaGalleryProps) {
  const isEditMode = Boolean(entityId && entitySlug);
  const queryClient = useQueryClient();
  const activeUploads = useRef(new Set<string>());
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [internalQueue, setInternalQueue] = useState<QueuedMediaUploadItem[]>([]);

  const queue = pendingQueue ?? internalQueue;
  const setQueue = useCallback(
    (
      updater:
        QueuedMediaUploadItem[] | ((prev: QueuedMediaUploadItem[]) => QueuedMediaUploadItem[]),
    ) => {
      if (onPendingQueueChange) {
        onPendingQueueChange(updater);
      } else {
        setInternalQueue(updater);
      }
    },
    [onPendingQueueChange],
  );

  // Clean up object URLs on unmount only if component owns internalQueue
  const queueRef = useRef(queue);
  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);
  useEffect(() => {
    if (pendingQueue) return;
    return () => {
      for (const item of queueRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, [pendingQueue]);

  const galleryQuery = useEntityMediaQuery(entityType, entityId);
  const mutations = useAdminMediaMutations(entityType, entityId);

  const [editingAsset, setEditingAsset] = useState<AdminMediaAssetDto | null>(null);
  const [editFields, setEditFields] = useState({
    altTextEn: '',
    altTextSi: '',
    captionEn: '',
    captionSi: '',
  });
  const [previewAsset, setPreviewAsset] = useState<{
    url: string;
    title: string;
    subtitle?: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminMediaAssetDto | null>(null);

  const updateQueueItem = useCallback(
    (localId: string, patch: Partial<QueuedMediaUploadItem>) => {
      setQueue((prev) =>
        prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item)),
      );
    },
    [setQueue],
  );

  const executeLiveUpload = useCallback(
    async (item: QueuedMediaUploadItem) => {
      if (!entityId || !entitySlug || activeUploads.current.has(item.localId)) return;
      activeUploads.current.add(item.localId);
      try {
        await runSignedUploadForItem(
          item,
          { entityType, entitySlug },
          (progress, status) => {
            updateQueueItem(item.localId, { progress, status, errorMessage: undefined });
          },
          (uploadedAsset) => updateQueueItem(item.localId, { uploadedAsset }),
        );
        await galleryQuery.refetch();
        void queryClient.invalidateQueries({ queryKey: ['home'] });
        if (entityType === 'DESTINATION')
          void queryClient.invalidateQueries({ queryKey: ['destination-details'] });
        if (entityType === 'CAMPING_SITE')
          void queryClient.invalidateQueries({ queryKey: ['camping-explorer'] });
        setFeedback(`Uploaded "${item.file.name}" to Cloudinary and saved gallery metadata.`);
      } catch (err) {
        updateQueueItem(item.localId, {
          status: 'failed',
          errorMessage: (err as Error).message,
        });
      } finally {
        activeUploads.current.delete(item.localId);
      }
    },
    [entityId, entitySlug, entityType, galleryQuery, queryClient, updateQueueItem],
  );

  const handleSelectedFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    setFeedback(null);
    const errors: string[] = [];

    if (incoming.length > DEFAULT_MAX_FILES_PER_BATCH) {
      errors.push(
        `You selected ${incoming.length} files. Maximum ${DEFAULT_MAX_FILES_PER_BATCH} files can be uploaded per batch.`,
      );
      setValidationErrors(errors);
      return;
    }

    const validItems: QueuedMediaUploadItem[] = [];
    for (const file of incoming) {
      const err = await validateClientImageFile(file, DEFAULT_MAX_MEDIA_BYTES);
      if (err) {
        errors.push(err);
        continue;
      }

      const previewUrl = typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : '';

      validItems.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl,
        altTextEn: deriveDefaultAltText(file.name),
        altTextSi: '',
        captionEn: '',
        captionSi: '',
        isPrimary: false,
        progress: 0,
        status: 'queued',
      });
    }

    setValidationErrors(errors);
    if (validItems.length === 0) return;

    setQueue((prev) => [...prev, ...validItems]);

    if (isEditMode) {
      for (const item of validItems) {
        void executeLiveUpload(item);
      }
    }
  };

  const removeQueueItem = (localId: string) => {
    const target = queue.find((i) => i.localId === localId);
    if (target?.previewUrl && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(target.previewUrl);
    }
    setQueue((prev) => prev.filter((i) => i.localId !== localId));
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const list = galleryQuery.data ?? [];
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= list.length) return;

    const copy = [...list];
    const [moved] = copy.splice(index, 1);
    copy.splice(swapIndex, 0, moved!);
    await mutations.reorder.mutateAsync(copy.map((a) => a.id));
    setFeedback('Gallery display order updated.');
  };

  const openMetadataEditor = (asset: AdminMediaAssetDto) => {
    setEditingAsset(asset);
    setEditFields({
      altTextEn: asset.altTextEn,
      altTextSi: asset.altTextSi ?? '',
      captionEn: asset.captionEn ?? '',
      captionSi: asset.captionSi ?? '',
    });
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAsset) return;
    await mutations.updateMetadata.mutateAsync({
      id: editingAsset.id,
      payload: {
        altTextEn: editFields.altTextEn.trim(),
        altTextSi: editFields.altTextSi.trim() || null,
        captionEn: editFields.captionEn.trim() || null,
        captionSi: editFields.captionSi.trim() || null,
      },
    });
    setEditingAsset(null);
    setFeedback('Updated alt text and captions.');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await mutations.remove.mutateAsync({
      id: deleteTarget.id,
      confirmPrimaryDelete: deleteTarget.isPrimary,
    });
    setDeleteTarget(null);
    setFeedback('Removed image from Cloudinary and database.');
  };

  const persistedAssets = galleryQuery.data ?? [];

  return (
    <section
      aria-labelledby="media-gallery-heading"
      className="space-y-4 rounded-2xl border border-border bg-surface-card p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="media-gallery-heading" className="font-heading text-base font-bold text-ink">
            Photos &amp; Media Gallery (Cloudinary Signed Upload)
          </h2>
          <p className="text-xs text-ink-muted">
            {isEditMode
              ? `Signed uploads go directly to Cloudinary folder sl-travel/${entityType === 'DESTINATION' ? 'destinations' : entityType === 'NEARBY_PLACE' ? 'nearby-places' : 'camping-sites'}/${entitySlug}.`
              : 'Select or drop images now — they will upload via signed Cloudinary requests as soon as you save the record.'}
          </p>
        </div>

        <Badge tone="neutral">
          JPEG, PNG, WebP · Max {(DEFAULT_MAX_MEDIA_BYTES / (1024 * 1024)).toFixed(0)} MB
        </Badge>
      </div>

      {validationErrors.length > 0 ? (
        <Alert tone="error">
          <ul className="list-disc pl-4 text-xs">
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </Alert>
      ) : null}

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}

      {/* Drag & Drop + Browse Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.length) {
            void handleSelectedFiles(e.dataTransfer.files);
          }
        }}
        className={cn(
          'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors',
          isDragging
            ? 'border-forest bg-sage/25 dark:border-sage'
            : 'border-border bg-surface-elevated/50 hover:border-nature/60',
        )}
      >
        <UploadCloud className="h-8 w-8 text-nature" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold text-ink">
          Drag and drop destination or campsite photographs here
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Up to {DEFAULT_MAX_FILES_PER_BATCH} images per batch · First image stays non-primary until
          you click Set Primary
        </p>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          aria-label="Select gallery images"
          className="sr-only"
          onChange={(e) => {
            if (e.target.files?.length) {
              void handleSelectedFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />

        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="mt-4"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Browse Images
        </Button>
      </div>

      {/* Active Upload / Pre-Save Queue */}
      {queue.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
            {isEditMode ? 'Upload Activity' : 'Queued Images (Will Upload on Create)'}
          </h3>
          <div className="space-y-2.5">
            {queue.map((item) => (
              <div
                key={item.localId}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-3"
              >
                {item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.altTextEn}
                    className="h-14 w-18 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-18 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-xs text-ink-muted">
                    IMG
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-ink">{item.file.name}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-ink-muted">{formatBytes(item.file.size)}</span>
                      <Badge
                        tone={
                          item.status === 'uploaded'
                            ? 'forest'
                            : item.status === 'failed'
                              ? 'danger'
                              : 'gold'
                        }
                      >
                        {item.status === 'uploaded' ? 'Linked' : item.status}
                      </Badge>
                    </div>
                  </div>

                  {!isEditMode ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Input
                        id={`q-alt-${item.localId}`}
                        label="Alt text (EN)"
                        value={item.altTextEn}
                        onChange={(e) =>
                          updateQueueItem(item.localId, { altTextEn: e.target.value })
                        }
                      />
                      <Input
                        id={`q-cap-${item.localId}`}
                        label="Caption (EN)"
                        value={item.captionEn}
                        onChange={(e) =>
                          updateQueueItem(item.localId, { captionEn: e.target.value })
                        }
                      />
                      <label className="flex items-center gap-2 text-xs font-medium text-ink">
                        <input
                          type="checkbox"
                          checked={item.isPrimary}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setQueue((prev) =>
                              prev.map((entry) => ({
                                ...entry,
                                isPrimary: entry.localId === item.localId ? checked : false,
                              })),
                            );
                          }}
                        />
                        Mark as Primary after upload
                      </label>
                    </div>
                  ) : null}

                  {item.status !== 'queued' ? (
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className={cn(
                          'h-full transition-all duration-200',
                          item.status === 'failed' ? 'bg-red-600' : 'bg-nature',
                        )}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  ) : null}

                  {item.errorMessage ? (
                    <p className="text-xs text-red-600 dark:text-red-400">{item.errorMessage}</p>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5">
                  {item.status === 'signing' ||
                  item.status === 'uploading' ||
                  item.status === 'associating' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-nature" />
                  ) : null}
                  {item.status === 'uploaded' ? (
                    <CheckCircle2 className="h-4 w-4 text-forest dark:text-sage" />
                  ) : null}
                  {item.status === 'failed' && isEditMode ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => void executeLiveUpload(item)}
                    >
                      <RefreshCw className="mr-1 h-3.5 w-3.5" />
                      Retry
                    </Button>
                  ) : null}
                  {item.status !== 'uploading' && item.status !== 'associating' ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove ${item.file.name} from queue`}
                      onClick={() => removeQueueItem(item.localId)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Persisted Cloudinary Gallery (Edit Mode) */}
      {isEditMode ? (
        galleryQuery.isPending ? (
          <LoadingState label="Loading entity gallery..." />
        ) : galleryQuery.isError ? (
          <Alert tone="error">{(galleryQuery.error as Error).message}</Alert>
        ) : persistedAssets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-ink-muted">
            No images associated with this record yet. Upload authentic photographs above.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>{persistedAssets.length} associated image(s) in deterministic order</span>
              {!persistedAssets.some((a) => a.isPrimary) ? (
                <span className="font-medium text-amber-700 dark:text-gold">
                  No primary cover image selected yet — click Set Primary on a photo below.
                </span>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {persistedAssets.map((asset, index) => (
                <div
                  key={asset.id}
                  className={cn(
                    'flex flex-col overflow-hidden rounded-xl border bg-surface',
                    asset.isPrimary ? 'border-forest ring-1 ring-forest/30' : 'border-border',
                  )}
                >
                  <div className="relative aspect-[4/3] bg-surface-muted">
                    <img
                      src={asset.thumbnailUrl}
                      alt={asset.altTextEn}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-2 left-2 flex gap-1.5">
                      {asset.isPrimary ? <Badge tone="forest">Primary Cover</Badge> : null}
                      <Badge tone="neutral">#{index + 1}</Badge>
                    </div>
                    <button
                      type="button"
                      aria-label={`Preview ${asset.altTextEn}`}
                      onClick={() =>
                        setPreviewAsset({
                          url: asset.galleryUrl,
                          title: asset.altTextEn,
                          subtitle: asset.captionEn ?? undefined,
                        })
                      }
                      className="absolute right-2 bottom-2 rounded-lg bg-black/65 p-1.5 text-white hover:bg-black/80"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-3 p-3.5 text-xs">
                    <div>
                      <p className="font-semibold text-ink">{asset.altTextEn}</p>
                      {asset.captionEn ? (
                        <p className="mt-0.5 text-ink-muted">{asset.captionEn}</p>
                      ) : null}
                      <p className="mt-1.5 font-mono text-[11px] text-ink-muted">
                        {(asset.format ?? 'img').toUpperCase()} · {asset.width ?? '?'}x
                        {asset.height ?? '?'} · {formatBytes(asset.bytes)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-border pt-2.5">
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={index === 0 || mutations.reorder.isPending}
                          aria-label={`Move ${asset.altTextEn} up`}
                          onClick={() => void handleMove(index, -1)}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={
                            index === persistedAssets.length - 1 || mutations.reorder.isPending
                          }
                          aria-label={`Move ${asset.altTextEn} down`}
                          onClick={() => void handleMove(index, 1)}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      <div className="flex gap-1">
                        {!asset.isPrimary ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={mutations.setPrimary.isPending}
                            onClick={() => void mutations.setPrimary.mutateAsync(asset.id)}
                          >
                            <Star className="mr-1 h-3.5 w-3.5 text-gold-deep" />
                            Set Primary
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          aria-label={`Edit metadata for ${asset.altTextEn}`}
                          onClick={() => openMetadataEditor(asset)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          aria-label={`Delete ${asset.altTextEn}`}
                          onClick={() => setDeleteTarget(asset)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ) : null}

      {/* Metadata Edit Modal */}
      {editingAsset ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-media-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface-card p-6 shadow-2xl">
            <h3 id="edit-media-modal-title" className="font-heading text-lg font-bold text-ink">
              Edit Image Alt Text &amp; Captions
            </h3>
            <form onSubmit={(e) => void handleSaveMetadata(e)} className="mt-4 space-y-3">
              <Input
                id="edit-alt-en"
                label="Alt Text (English) *"
                value={editFields.altTextEn}
                onChange={(e) => setEditFields((p) => ({ ...p, altTextEn: e.target.value }))}
                required
              />
              <Input
                id="edit-alt-si"
                label="Alt Text (Sinhala)"
                value={editFields.altTextSi}
                onChange={(e) => setEditFields((p) => ({ ...p, altTextSi: e.target.value }))}
              />
              <Input
                id="edit-cap-en"
                label="Caption (English)"
                value={editFields.captionEn}
                onChange={(e) => setEditFields((p) => ({ ...p, captionEn: e.target.value }))}
              />
              <Input
                id="edit-cap-si"
                label="Caption (Sinhala)"
                value={editFields.captionSi}
                onChange={(e) => setEditFields((p) => ({ ...p, captionSi: e.target.value }))}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setEditingAsset(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={mutations.updateMetadata.isPending}>
                  Save Metadata
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Lightbox Image Preview Modal */}
      {previewAsset ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative max-w-3xl overflow-hidden rounded-2xl bg-surface-card p-4 shadow-2xl">
            <button
              type="button"
              onClick={() => setPreviewAsset(null)}
              aria-label="Close preview"
              className="absolute top-3 right-3 rounded-lg bg-black/60 p-1.5 text-white hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={previewAsset.url}
              alt={previewAsset.title}
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
            <p className="mt-3 text-sm font-semibold text-ink">{previewAsset.title}</p>
            {previewAsset.subtitle ? (
              <p className="text-xs text-ink-muted">{previewAsset.subtitle}</p>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Confirm Delete Modal (with Primary guard) */}
      <ConfirmActionDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.isPrimary ? 'Delete Primary Cover Image?' : 'Delete Gallery Image'}
        description={
          deleteTarget?.isPrimary
            ? `Warning: "${deleteTarget.altTextEn}" is the current Primary Cover image. Removing it will leave this record without a cover photo on the public website until another image is set as primary.`
            : `Are you sure you want to permanently remove "${deleteTarget?.altTextEn ?? ''}" from Cloudinary and this record's gallery?`
        }
        confirmLabel="Delete Image"
        tone="danger"
        isSubmitting={mutations.remove.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
