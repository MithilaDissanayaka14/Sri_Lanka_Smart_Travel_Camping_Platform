import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router';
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
  useAdminCampingDetailQuery,
  useAdminCampingMutations,
} from '@/features/admin/hooks/useAdminQueries';

const campingFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only'),
  nameEn: z.string().trim().min(2).max(160),
  nameSi: z.string().trim().min(2).max(160),
  areaEn: z.string().trim().min(2).max(120),
  areaSi: z.string().trim().min(2).max(120),
  districtEn: z.string().trim().min(2).max(100),
  districtSi: z.string().trim().min(2).max(100),
  shortDescEn: z.string().trim().min(10).max(360),
  shortDescSi: z.string().trim().min(10).max(360),
  campingCategory: z.enum(['FREE', 'PAID', 'GOVERNMENT_NATIONAL_PARK', 'PRIVATE']),
  authorityName: z.string().trim().max(180).optional(),
  permitRequired: z.boolean(),
  permitSummaryEn: z.string().trim().max(280).optional(),
  permitSummarySi: z.string().trim().max(280).optional(),
  priceAmountText: z.string().trim().optional(),
  priceCurrency: z.string().trim().max(10).optional(),
  priceNoteEn: z.string().trim().max(200).optional(),
  priceNoteSi: z.string().trim().max(200).optional(),
  facilitiesCsv: z.string().trim().optional(),
  latitudeText: z.string().trim().optional(),
  longitudeText: z.string().trim().optional(),
  suppressExactCoords: z.boolean(),
  coordinatePrecision: z.enum(['EXACT_PUBLIC', 'APPROXIMATE']),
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

type CampingFormValues = z.infer<typeof campingFormSchema>;

export function AdminCampingFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const location = useLocation();
  const [queuedMedia, setQueuedMedia] = useState<QueuedMediaUploadItem[]>(
    () => (location.state as { queuedMedia?: QueuedMediaUploadItem[] } | null)?.queuedMedia ?? [],
  );

  const detailQuery = useAdminCampingDetailQuery(id);
  const mutations = useAdminCampingMutations();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<CampingFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(campingFormSchema) as any,
    defaultValues: {
      slug: '',
      nameEn: '',
      nameSi: '',
      areaEn: '',
      areaSi: '',
      districtEn: '',
      districtSi: '',
      shortDescEn: '',
      shortDescSi: '',
      campingCategory: 'GOVERNMENT_NATIONAL_PARK',
      authorityName: '',
      permitRequired: true,
      permitSummaryEn: '',
      permitSummarySi: '',
      priceAmountText: '',
      priceCurrency: '',
      priceNoteEn: '',
      priceNoteSi: '',
      facilitiesCsv: '',
      latitudeText: '',
      longitudeText: '',
      suppressExactCoords: true,
      coordinatePrecision: 'APPROXIMATE',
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
      const c = detailQuery.data;
      reset({
        slug: c.slug,
        nameEn: c.nameEn,
        nameSi: c.nameSi,
        areaEn: c.areaEn,
        areaSi: c.areaSi,
        districtEn: c.districtEn,
        districtSi: c.districtSi,
        shortDescEn: c.shortDescEn,
        shortDescSi: c.shortDescSi,
        campingCategory: c.campingCategory,
        authorityName: c.authorityName ?? '',
        permitRequired: c.permitRequired,
        permitSummaryEn: c.permitSummaryEn ?? '',
        permitSummarySi: c.permitSummarySi ?? '',
        priceAmountText: c.priceAmount !== null ? String(c.priceAmount) : '',
        priceCurrency: c.priceCurrency ?? '',
        priceNoteEn: c.priceNoteEn ?? '',
        priceNoteSi: c.priceNoteSi ?? '',
        facilitiesCsv: c.facilities.join(', '),
        latitudeText: c.latitude !== null ? String(c.latitude) : '',
        longitudeText: c.longitude !== null ? String(c.longitude) : '',
        suppressExactCoords: c.suppressExactCoords,
        coordinatePrecision: c.coordinatePrecision,
        moderationStatus: c.moderationStatus,
        operationalStatus: c.operationalStatus,
        visibility: c.visibility,
        verificationStatus: c.verificationStatus,
        sourceName: c.sourceName ?? '',
        sourceUrl: c.sourceUrl ?? '',
        provenanceNotes: c.provenanceNotes ?? '',
        isFeatured: c.isFeatured,
        featuredOrder: c.featuredOrder,
        isMapFeatured: c.isMapFeatured,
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
    if (isDirty && !window.confirm('Discard unsaved camping site changes?')) {
      return;
    }
    navigate('/admin/camping-sites');
  };

  const onSubmit = async (values: CampingFormValues) => {
    setSubmitError(null);

    const parsedPrice =
      values.priceAmountText && values.priceAmountText.length > 0
        ? Number(values.priceAmountText)
        : null;
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      setSubmitError('Verified price must be a non-negative number or left blank when unknown.');
      return;
    }

    const parsedLat =
      values.latitudeText && values.latitudeText.length > 0 ? Number(values.latitudeText) : null;
    const parsedLng =
      values.longitudeText && values.longitudeText.length > 0 ? Number(values.longitudeText) : null;
    if (parsedLat !== null && (Number.isNaN(parsedLat) || parsedLat < 5.5 || parsedLat > 10.2)) {
      setSubmitError('Latitude must fall within Sri Lanka bounds (5.5 to 10.2) or stay blank.');
      return;
    }
    if (parsedLng !== null && (Number.isNaN(parsedLng) || parsedLng < 79.2 || parsedLng > 82.2)) {
      setSubmitError('Longitude must fall within Sri Lanka bounds (79.2 to 82.2) or stay blank.');
      return;
    }

    const facilities = (values.facilitiesCsv ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      slug: values.slug,
      nameEn: values.nameEn,
      nameSi: values.nameSi,
      areaEn: values.areaEn,
      areaSi: values.areaSi,
      districtEn: values.districtEn,
      districtSi: values.districtSi,
      shortDescEn: values.shortDescEn,
      shortDescSi: values.shortDescSi,
      campingCategory: values.campingCategory,
      authorityName: values.authorityName || null,
      permitRequired: values.permitRequired,
      permitSummaryEn: values.permitSummaryEn || null,
      permitSummarySi: values.permitSummarySi || null,
      priceAmount: parsedPrice,
      priceCurrency: values.priceCurrency || null,
      priceNoteEn: values.priceNoteEn || null,
      priceNoteSi: values.priceNoteSi || null,
      facilities,
      latitude: parsedLat,
      longitude: parsedLng,
      suppressExactCoords: values.suppressExactCoords,
      coordinatePrecision: values.suppressExactCoords ? 'APPROXIMATE' : values.coordinatePrecision,
      moderationStatus: values.moderationStatus,
      operationalStatus: values.operationalStatus,
      visibility: values.visibility,
      verificationStatus: values.verificationStatus,
      sourceName: values.sourceName || null,
      sourceUrl: values.sourceUrl || null,
      provenanceNotes: values.provenanceNotes || null,
      isFeatured: values.isFeatured,
      featuredOrder: values.featuredOrder,
      isMapFeatured: values.isMapFeatured,
    };

    try {
      if (isEdit && id) {
        await mutations.update.mutateAsync({ id, payload });
        navigate('/admin/camping-sites');
      } else {
        const created = await mutations.create.mutateAsync(payload);
        queryClient.setQueryData(['admin', 'camping-sites', 'detail', created.id], created);
        const nextQueue = queuedMedia.map((item) => ({ ...item }));
        if (queuedMedia.length > 0) {
          let hadUploadError = false;
          for (const item of nextQueue) {
            try {
              await runSignedUploadForItem(
                item,
                { entityType: 'CAMPING_SITE', entitySlug: created.slug },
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
            navigate(`/admin/camping-sites/${created.id}/edit`, {
              state: { queuedMedia: nextQueue },
            });
            return;
          }
        }
        navigate('/admin/camping-sites');
      }
    } catch (err) {
      setSubmitError((err as Error).message);
    }
  };

  if (isEdit && detailQuery.isPending) {
    return <LoadingState label="Loading camping site..." />;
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
          Back to Camping Sites
        </button>
        {isDirty ? (
          <span className="text-xs font-medium text-amber-700 dark:text-gold">Unsaved changes</span>
        ) : null}
      </div>

      {submitError ? <Alert tone="error">{submitError}</Alert> : null}

      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-6">
        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-bold text-ink">
            1. Site Identity &amp; Bilingual Descriptions
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="camp-slug"
              label="URL Slug *"
              error={errors.slug?.message}
              {...register('slug')}
            />

            <div className="space-y-1.5">
              <label htmlFor="camp-cat" className="block text-sm font-semibold text-ink">
                Camping Classification *
              </label>
              <select
                id="camp-cat"
                className="h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('campingCategory')}
              >
                <option value="GOVERNMENT_NATIONAL_PARK">GOVERNMENT_NATIONAL_PARK</option>
                <option value="PRIVATE">PRIVATE</option>
                <option value="PAID">PAID</option>
                <option value="FREE">FREE</option>
              </select>
            </div>

            <Input id="camp-name-en" label="Name (English) *" {...register('nameEn')} />
            <Input id="camp-name-si" label="Name (Sinhala) *" {...register('nameSi')} />

            <Input
              id="camp-area-en"
              label="Park / Forest Area (English) *"
              {...register('areaEn')}
            />
            <Input
              id="camp-area-si"
              label="Park / Forest Area (Sinhala) *"
              {...register('areaSi')}
            />

            <Input id="camp-dist-en" label="District (English) *" {...register('districtEn')} />
            <Input id="camp-dist-si" label="District (Sinhala) *" {...register('districtSi')} />

            <div>
              <label htmlFor="camp-short-en" className="block text-sm font-medium text-ink">
                Summary (English) *
              </label>
              <textarea
                id="camp-short-en"
                rows={3}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
                {...register('shortDescEn')}
              />
            </div>
            <div>
              <label htmlFor="camp-short-si" className="block text-sm font-medium text-ink">
                Summary (Sinhala) *
              </label>
              <textarea
                id="camp-short-si"
                rows={3}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
                {...register('shortDescSi')}
              />
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-bold text-ink">
            2. Permits, Authorities &amp; Fees (Unknown Fees Must Stay Blank)
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="camp-authority"
              label="Managing Authority / Operator"
              {...register('authorityName')}
            />
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-forest"
                  {...register('permitRequired')}
                />
                Advance Permit Required
              </label>
            </div>

            <Input
              id="camp-permit-en"
              label="Permit Summary (English)"
              {...register('permitSummaryEn')}
            />
            <Input
              id="camp-permit-si"
              label="Permit Summary (Sinhala)"
              {...register('permitSummarySi')}
            />

            <Input
              id="camp-price"
              label="Verified Fee Amount (leave empty for null)"
              placeholder="Blank = Unverified / Null"
              {...register('priceAmountText')}
            />
            <Input id="camp-currency" label="Currency (e.g. LKR)" {...register('priceCurrency')} />

            <Input
              id="camp-price-note-en"
              label="Fee Note (English)"
              {...register('priceNoteEn')}
            />
            <Input
              id="camp-facilities"
              label="Facilities (comma-separated)"
              placeholder="Ranger post, Designated tent pad, Water point"
              {...register('facilitiesCsv')}
            />
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-bold text-ink">
            3. Coordinates, Sensitivity &amp; Governance States
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input id="camp-lat" label="Latitude (5.5–10.2)" {...register('latitudeText')} />
            <Input id="camp-lng" label="Longitude (79.2–82.2)" {...register('longitudeText')} />
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-forest"
                  {...register('suppressExactCoords')}
                />
                Suppress exact GPS in public API
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="camp-mod" className="block text-xs font-semibold text-ink">
                Moderation
              </label>
              <select
                id="camp-mod"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('moderationStatus')}
              >
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
            <div>
              <label htmlFor="camp-op" className="block text-xs font-semibold text-ink">
                Operational
              </label>
              <select
                id="camp-op"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('operationalStatus')}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="TEMPORARILY_CLOSED">TEMPORARILY_CLOSED</option>
                <option value="PERMANENTLY_CLOSED">PERMANENTLY_CLOSED</option>
              </select>
            </div>
            <div>
              <label htmlFor="camp-vis" className="block text-xs font-semibold text-ink">
                Visibility
              </label>
              <select
                id="camp-vis"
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
              <label htmlFor="camp-ver" className="block text-xs font-semibold text-ink">
                Verification
              </label>
              <select
                id="camp-ver"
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
            <Input
              id="camp-src-name"
              label="Source / Authority Reference"
              {...register('sourceName')}
            />
            <Input
              id="camp-src-url"
              label="Source URL"
              error={errors.sourceUrl?.message}
              {...register('sourceUrl')}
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
          </div>
        </Card>

        <AdminMediaGallery
          entityType="CAMPING_SITE"
          entityId={id}
          entitySlug={detailQuery.data?.slug}
          pendingQueue={queuedMedia}
          onPendingQueueChange={setQueuedMedia}
        />

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={handleBackNavigation}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Camping Site'}
          </Button>
        </div>
      </form>
    </div>
  );
}
