import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save, Store } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { z } from 'zod';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { AdminMediaGallery } from '@/features/admin/components/AdminMediaGallery';
import {
  runSignedUploadForItem,
  type QueuedMediaUploadItem,
} from '@/features/admin/services/media-upload-runner';
import {
  useAdminCategoriesQuery,
  useAdminDestinationDetailQuery,
  useAdminDestinationMutations,
  useAdminNearbyPlacesQuery,
} from '@/features/admin/hooks/useAdminQueries';

const destinationFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only'),
  nameEn: z.string().trim().min(2, 'English name is required').max(160),
  nameSi: z.string().trim().min(2, 'Sinhala name is required').max(160),
  districtEn: z.string().trim().min(2, 'English district is required').max(100),
  districtSi: z.string().trim().min(2, 'Sinhala district is required').max(100),
  provinceEn: z.string().trim().max(100).optional(),
  shortDescEn: z.string().trim().min(10, 'Minimum 10 characters').max(360),
  shortDescSi: z.string().trim().min(10, 'Minimum 10 characters').max(360),
  kind: z.enum(['DESTINATION', 'ATTRACTION']),
  categoryId: z.string().optional(),
  latitude: z.coerce.number().min(5.5, 'Must be inside Sri Lanka (5.5–10.2)').max(10.2),
  longitude: z.coerce.number().min(79.2, 'Must be inside Sri Lanka (79.2–82.2)').max(82.2),
  coordinatePrecision: z.enum(['EXACT_PUBLIC', 'APPROXIMATE']),
  visitingGuidanceEn: z.string().trim().max(280).optional(),
  visitingGuidanceSi: z.string().trim().max(280).optional(),
  moderationStatus: z.enum(['PENDING', 'APPROVED', 'REJECTED']),
  operationalStatus: z.enum(['ACTIVE', 'TEMPORARILY_CLOSED', 'PERMANENTLY_CLOSED']),
  visibility: z.enum(['PUBLIC', 'RESTRICTED', 'PROTECTED_SENSITIVE', 'PRIVATE']),
  verificationStatus: z.enum([
    'OFFICIALLY_VERIFIED',
    'COMMUNITY_REPORTED',
    'ESTIMATED',
    'OUTDATED',
    'UNVERIFIED',
  ]),
  sourceName: z.string().trim().max(180).optional(),
  sourceUrl: z
    .string()
    .trim()
    .refine((v) => !v || /^https?:\/\/.+/.test(v), 'Enter a valid http(s) URL')
    .optional(),
  provenanceNotes: z.string().trim().max(600).optional(),
  isFeatured: z.boolean(),
  featuredOrder: z.coerce.number().int().min(0).max(999),
  isMapFeatured: z.boolean(),
});

type DestinationFormValues = z.infer<typeof destinationFormSchema>;

export function AdminDestinationFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const location = useLocation();
  const [queuedMedia, setQueuedMedia] = useState<QueuedMediaUploadItem[]>(
    () => (location.state as { queuedMedia?: QueuedMediaUploadItem[] } | null)?.queuedMedia ?? [],
  );

  const detailQuery = useAdminDestinationDetailQuery(id);
  const categoriesQuery = useAdminCategoriesQuery();
  const linkedNearbyQuery = useAdminNearbyPlacesQuery({
    page: 1,
    limit: 6,
    destinationId: id || '__none__',
  });
  const mutations = useAdminDestinationMutations();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<DestinationFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(destinationFormSchema) as any,
    defaultValues: {
      slug: '',
      nameEn: '',
      nameSi: '',
      districtEn: '',
      districtSi: '',
      provinceEn: '',
      shortDescEn: '',
      shortDescSi: '',
      kind: 'DESTINATION',
      categoryId: '',
      latitude: 7.8731,
      longitude: 80.7718,
      coordinatePrecision: 'EXACT_PUBLIC',
      visitingGuidanceEn: '',
      visitingGuidanceSi: '',
      moderationStatus: 'PENDING',
      operationalStatus: 'ACTIVE',
      visibility: 'PUBLIC',
      verificationStatus: 'UNVERIFIED',
      sourceName: '',
      sourceUrl: '',
      provenanceNotes: '',
      isFeatured: false,
      featuredOrder: 0,
      isMapFeatured: false,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        slug: d.slug,
        nameEn: d.nameEn,
        nameSi: d.nameSi,
        districtEn: d.districtEn,
        districtSi: d.districtSi,
        provinceEn: d.provinceEn ?? '',
        shortDescEn: d.shortDescEn,
        shortDescSi: d.shortDescSi,
        kind: d.kind,
        categoryId: d.categoryId ?? '',
        latitude: d.latitude,
        longitude: d.longitude,
        coordinatePrecision: d.coordinatePrecision,
        visitingGuidanceEn: d.visitingGuidanceEn ?? '',
        visitingGuidanceSi: d.visitingGuidanceSi ?? '',
        moderationStatus: d.moderationStatus,
        operationalStatus: d.operationalStatus,
        visibility: d.visibility,
        verificationStatus: d.verificationStatus,
        sourceName: d.sourceName ?? '',
        sourceUrl: d.sourceUrl ?? '',
        provenanceNotes: d.provenanceNotes ?? '',
        isFeatured: d.isFeatured,
        featuredOrder: d.featuredOrder,
        isMapFeatured: d.isMapFeatured,
      });
    }
  }, [detailQuery.data, reset]);

  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const handleBackNavigation = () => {
    if (isDirty && !window.confirm('You have unsaved changes. Discard and return to list?')) {
      return;
    }
    navigate('/admin/destinations');
  };

  const onSubmit = async (values: DestinationFormValues) => {
    setSubmitError(null);
    const payload = {
      ...values,
      provinceEn: values.provinceEn || null,
      categoryId: values.categoryId || null,
      visitingGuidanceEn: values.visitingGuidanceEn || null,
      visitingGuidanceSi: values.visitingGuidanceSi || null,
      sourceName: values.sourceName || null,
      sourceUrl: values.sourceUrl || null,
      provenanceNotes: values.provenanceNotes || null,
    };

    try {
      if (isEdit && id) {
        await mutations.update.mutateAsync({ id, payload });
        navigate('/admin/destinations');
      } else {
        const created = await mutations.create.mutateAsync(payload);
        queryClient.setQueryData(['admin', 'destinations', 'detail', created.id], created);
        // Retain upload receipts and errors if the edit route remounts after creation.
        const nextQueue = queuedMedia.map((item) => ({ ...item }));
        if (queuedMedia.length > 0) {
          let hadUploadError = false;
          for (const item of nextQueue) {
            try {
              await runSignedUploadForItem(
                item,
                { entityType: 'DESTINATION', entitySlug: created.slug },
                (progress, status) => {
                  Object.assign(item, { progress, status });
                  setQueuedMedia((prev) =>
                    prev.map((q) => (q.localId === item.localId ? { ...q, progress, status } : q)),
                  );
                },
                (uploadedAsset) => {
                  item.uploadedAsset = uploadedAsset;
                  setQueuedMedia((prev) =>
                    prev.map((q) => (q.localId === item.localId ? { ...q, uploadedAsset } : q)),
                  );
                },
              );
            } catch (err) {
              hadUploadError = true;
              Object.assign(item, { status: 'failed', errorMessage: (err as Error).message });
              setQueuedMedia((prev) =>
                prev.map((q) =>
                  q.localId === item.localId
                    ? { ...q, status: 'failed', errorMessage: (err as Error).message }
                    : q,
                ),
              );
            }
          }
          void queryClient.invalidateQueries({ queryKey: ['home'] });
          if (hadUploadError) {
            navigate(`/admin/destinations/${created.id}/edit`, {
              state: { queuedMedia: nextQueue },
            });
            return;
          }
        }
        navigate('/admin/destinations');
      }
    } catch (err) {
      setSubmitError((err as Error).message);
    }
  };

  if (isEdit && detailQuery.isPending) {
    return <LoadingState label="Loading destination..." />;
  }

  if (isEdit && detailQuery.isError) {
    return <Alert tone="error">{(detailQuery.error as Error).message}</Alert>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleBackNavigation}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Destinations
        </button>
        {isDirty ? (
          <span className="text-xs font-medium text-amber-700 dark:text-gold">Unsaved changes</span>
        ) : null}
      </div>

      {submitError ? <Alert tone="error">{submitError}</Alert> : null}

      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-6">
        {/* Basic Bilingual Information */}
        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-bold text-ink">
            1. Basic &amp; Localized Information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="dest-slug"
              label="URL Slug *"
              placeholder="sigiriya-rock"
              error={errors.slug?.message}
              {...register('slug')}
            />

            <div>
              <label htmlFor="dest-kind" className="block text-sm font-semibold text-ink">
                Classification *
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <select
                  id="dest-kind"
                  className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                  {...register('kind')}
                >
                  <option value="DESTINATION">Destination</option>
                  <option value="ATTRACTION">Attraction</option>
                </select>
                <select
                  aria-label="Category"
                  className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                  {...register('categoryId')}
                >
                  <option value="">No category</option>
                  {(categoriesQuery.data ?? []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Input
              id="dest-name-en"
              label="Name (English) *"
              error={errors.nameEn?.message}
              {...register('nameEn')}
            />

            <Input
              id="dest-name-si"
              label="Name (Sinhala) *"
              error={errors.nameSi?.message}
              {...register('nameSi')}
            />

            <div>
              <label htmlFor="dest-short-en" className="block text-sm font-medium text-ink">
                Short Summary (English) *
              </label>
              <textarea
                id="dest-short-en"
                rows={3}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
                {...register('shortDescEn')}
              />
              {errors.shortDescEn ? (
                <p className="mt-1 text-xs text-red-600">{errors.shortDescEn.message}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="dest-short-si" className="block text-sm font-medium text-ink">
                Short Summary (Sinhala) *
              </label>
              <textarea
                id="dest-short-si"
                rows={3}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
                {...register('shortDescSi')}
              />
              {errors.shortDescSi ? (
                <p className="mt-1 text-xs text-red-600">{errors.shortDescSi.message}</p>
              ) : null}
            </div>
          </div>
        </Card>

        {/* Location & Guidance */}
        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-bold text-ink">
            2. Location Coordinates &amp; Visiting Guidance
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              id="dest-dist-en"
              label="District (English) *"
              error={errors.districtEn?.message}
              {...register('districtEn')}
            />
            <Input
              id="dest-dist-si"
              label="District (Sinhala) *"
              error={errors.districtSi?.message}
              {...register('districtSi')}
            />
            <Input id="dest-province" label="Province (English)" {...register('provinceEn')} />

            <Input
              id="dest-lat"
              label="Latitude (Sri Lanka 5.5–10.2) *"
              type="number"
              step="0.0001"
              error={errors.latitude?.message}
              {...register('latitude')}
            />
            <Input
              id="dest-lng"
              label="Longitude (Sri Lanka 79.2–82.2) *"
              type="number"
              step="0.0001"
              error={errors.longitude?.message}
              {...register('longitude')}
            />
            <div className="space-y-1.5">
              <label htmlFor="dest-precision" className="block text-sm font-semibold text-ink">
                Coordinate Precision
              </label>
              <select
                id="dest-precision"
                className="h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('coordinatePrecision')}
              >
                <option value="EXACT_PUBLIC">EXACT_PUBLIC</option>
                <option value="APPROXIMATE">APPROXIMATE</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="dest-guide-en"
              label="Visiting Guidance (English)"
              {...register('visitingGuidanceEn')}
            />
            <Input
              id="dest-guide-si"
              label="Visiting Guidance (Sinhala)"
              {...register('visitingGuidanceSi')}
            />
          </div>
        </Card>

        {/* Independent Governance States & Provenance */}
        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-bold text-ink">
            3. Independent Lifecycle States &amp; Provenance
          </h2>
          <p className="text-xs text-ink-muted">
            Moderation approval makes a record eligible for display, but does not mean officially
            verified. Keep verification strictly grounded in cited sources.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="dest-mod" className="block text-xs font-semibold text-ink">
                Moderation
              </label>
              <select
                id="dest-mod"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('moderationStatus')}
              >
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>

            <div>
              <label htmlFor="dest-op" className="block text-xs font-semibold text-ink">
                Operational
              </label>
              <select
                id="dest-op"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('operationalStatus')}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="TEMPORARILY_CLOSED">TEMPORARILY_CLOSED</option>
                <option value="PERMANENTLY_CLOSED">PERMANENTLY_CLOSED</option>
              </select>
            </div>

            <div>
              <label htmlFor="dest-vis" className="block text-xs font-semibold text-ink">
                Visibility
              </label>
              <select
                id="dest-vis"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('visibility')}
              >
                <option value="PUBLIC">PUBLIC</option>
                <option value="RESTRICTED">RESTRICTED</option>
                <option value="PROTECTED_SENSITIVE">PROTECTED_SENSITIVE</option>
                <option value="PRIVATE">PRIVATE</option>
              </select>
            </div>

            <div>
              <label htmlFor="dest-ver" className="block text-xs font-semibold text-ink">
                Verification
              </label>
              <select
                id="dest-ver"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('verificationStatus')}
              >
                <option value="UNVERIFIED">UNVERIFIED</option>
                <option value="COMMUNITY_REPORTED">COMMUNITY_REPORTED</option>
                <option value="ESTIMATED">ESTIMATED</option>
                <option value="OUTDATED">OUTDATED</option>
                <option value="OFFICIALLY_VERIFIED">OFFICIALLY_VERIFIED</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="dest-src-name" label="Source / Authority Name" {...register('sourceName')} />
            <Input
              id="dest-src-url"
              label="Source Reference URL"
              placeholder="https://..."
              error={errors.sourceUrl?.message}
              {...register('sourceUrl')}
            />
          </div>

          <div>
            <label htmlFor="dest-prov" className="block text-sm font-medium text-ink">
              Provenance / Verification Notes
            </label>
            <textarea
              id="dest-prov"
              rows={2}
              className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
              {...register('provenanceNotes')}
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                className="h-4 w-4 accent-forest"
                {...register('isFeatured')}
              />
              Featured on Home Page
            </label>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                className="h-4 w-4 accent-forest"
                {...register('isMapFeatured')}
              />
              Featured on Map Preview
            </label>
            <Input
              id="dest-order"
              label="Featured Order"
              type="number"
              className="w-28"
              {...register('featuredOrder')}
            />
          </div>
        </Card>

        {/* Cloudinary Media Gallery */}
        <AdminMediaGallery
          entityType="DESTINATION"
          entityId={id}
          entitySlug={detailQuery.data?.slug}
          pendingQueue={queuedMedia}
          onPendingQueueChange={setQueuedMedia}
        />

        {isEdit && id ? (
          <Card className="space-y-3 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-nature" aria-hidden="true" />
                <h2 className="font-heading text-base font-bold text-ink">
                  Linked Nearby Traveller Services
                </h2>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/admin/nearby-places?destinationId=${encodeURIComponent(id)}`}
                  className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-ink hover:border-nature"
                >
                  Manage Linked Services
                </Link>
                <Link
                  to={`/admin/nearby-places/new?destinationId=${encodeURIComponent(id)}`}
                  className="rounded-xl bg-forest px-3 py-1.5 text-xs font-semibold text-warm-white hover:bg-nature"
                >
                  + Add Nearby Place
                </Link>
              </div>
            </div>
            {(linkedNearbyQuery.data?.items ?? []).length > 0 ? (
              <ul className="space-y-1.5 text-xs">
                {linkedNearbyQuery.data!.items.map((np) => (
                  <li
                    key={np.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-surface px-3 py-2"
                  >
                    <span className="font-semibold text-ink">
                      {np.nameEn} ({np.category})
                    </span>
                    <Link
                      to={`/admin/nearby-places/${np.id}/edit`}
                      className="font-semibold text-nature hover:underline"
                    >
                      Edit
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink-muted">
                No curated nearby services linked specifically to this destination yet.
              </p>
            )}
          </Card>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button type="button" variant="secondary" onClick={handleBackNavigation}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Destination'}
          </Button>
        </div>
      </form>
    </div>
  );
}
