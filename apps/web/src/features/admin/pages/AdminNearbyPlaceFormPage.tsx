import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, ArrowLeft, Link2, Save, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { z } from 'zod';
import { NEARBY_SERVICE_CATEGORIES } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { AdminMediaGallery } from '@/features/admin/components/AdminMediaGallery';
import {
  useAdminDestinationsQuery,
  useAdminNearbyPlaceDetailQuery,
  useAdminNearbyPlaceMutations,
  useAdminNearbyPlacesQuery,
} from '@/features/admin/hooks/useAdminQueries';
import {
  runSignedUploadForItem,
  type QueuedMediaUploadItem,
} from '@/features/admin/services/media-upload-runner';

const nearbyPlaceSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only'),
  nameEn: z.string().trim().min(2, 'English name is required').max(160),
  nameSi: z.string().trim().min(2, 'Sinhala name is required').max(160),
  category: z.enum(NEARBY_SERVICE_CATEGORIES),
  shortDescEn: z.string().trim().max(360).optional(),
  shortDescSi: z.string().trim().max(360).optional(),
  addressEn: z.string().trim().max(240).optional(),
  addressSi: z.string().trim().max(240).optional(),
  districtEn: z.string().trim().min(2, 'English district is required').max(100),
  districtSi: z.string().trim().min(2, 'Sinhala district is required').max(100),
  latitude: z.coerce.number().min(5.5, 'Must be inside Sri Lanka (5.5–10.2)').max(10.2),
  longitude: z.coerce.number().min(79.2, 'Must be inside Sri Lanka (79.2–82.2)').max(82.2),
  publicPhone: z.string().trim().max(40).optional(),
  websiteUrl: z
    .string()
    .trim()
    .refine((v) => !v || /^https?:\/\/.+/.test(v), 'Enter a valid http(s) URL')
    .optional(),
  openingHoursText: z.string().trim().max(240).optional(),
  sourceType: z.enum(['ADMIN_SUBMITTED', 'PLATFORM_CURATED']),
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
});

type NearbyPlaceFormValues = z.infer<typeof nearbyPlaceSchema>;

export function AdminNearbyPlaceFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const preselectedDestId = searchParams.get('destinationId') ?? '';
  const queryClient = useQueryClient();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [linkDestId, setLinkDestId] = useState<string>(preselectedDestId);
  const [linkNotes, setLinkNotes] = useState<string>('');
  const [queuedMedia, setQueuedMedia] = useState<QueuedMediaUploadItem[]>(
    () => (location.state as { queuedMedia?: QueuedMediaUploadItem[] } | null)?.queuedMedia ?? [],
  );

  const detailQuery = useAdminNearbyPlaceDetailQuery(id);
  const destinationsQuery = useAdminDestinationsQuery({ page: 1, limit: 50 });
  const mutations = useAdminNearbyPlaceMutations();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<NearbyPlaceFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(nearbyPlaceSchema) as any,
    defaultValues: {
      slug: '',
      nameEn: '',
      nameSi: '',
      category: 'FUEL_STATION',
      shortDescEn: '',
      shortDescSi: '',
      addressEn: '',
      addressSi: '',
      districtEn: '',
      districtSi: '',
      latitude: 7.2906,
      longitude: 80.6337,
      publicPhone: '',
      websiteUrl: '',
      openingHoursText: '',
      sourceType: 'ADMIN_SUBMITTED',
      moderationStatus: 'PENDING',
      operationalStatus: 'ACTIVE',
      visibility: 'PUBLIC',
      verificationStatus: 'UNVERIFIED',
      sourceName: '',
      sourceUrl: '',
      provenanceNotes: '',
    },
  });

  const watchedName = watch('nameEn');
  const watchedLat = watch('latitude');
  const watchedLng = watch('longitude');

  // Duplicate check before creating a curated place
  const duplicateCheckQuery = useAdminNearbyPlacesQuery({
    page: 1,
    limit: 5,
    search: !isEdit && watchedName.trim().length >= 3 ? watchedName.trim() : '__none__',
  });

  useEffect(() => {
    if (detailQuery.data) {
      const p = detailQuery.data;
      reset({
        slug: p.slug,
        nameEn: p.nameEn,
        nameSi: p.nameSi,
        category: p.category,
        shortDescEn: p.shortDescEn ?? '',
        shortDescSi: p.shortDescSi ?? '',
        addressEn: p.addressEn ?? '',
        addressSi: p.addressSi ?? '',
        districtEn: p.districtEn,
        districtSi: p.districtSi,
        latitude: p.latitude,
        longitude: p.longitude,
        publicPhone: p.publicPhone ?? '',
        websiteUrl: p.websiteUrl ?? '',
        openingHoursText: p.openingHoursText ?? '',
        sourceType: p.sourceType,
        moderationStatus: p.moderationStatus,
        operationalStatus: p.operationalStatus,
        visibility: p.visibility,
        verificationStatus: p.verificationStatus,
        sourceName: p.sourceName ?? '',
        sourceUrl: p.sourceUrl ?? '',
        provenanceNotes: p.provenanceNotes ?? '',
      });
    }
  }, [detailQuery.data, reset]);

  const onSubmit = async (values: NearbyPlaceFormValues) => {
    setSubmitError(null);
    const payload = {
      ...values,
      shortDescEn: values.shortDescEn || null,
      shortDescSi: values.shortDescSi || null,
      addressEn: values.addressEn || null,
      addressSi: values.addressSi || null,
      publicPhone: values.publicPhone || null,
      websiteUrl: values.websiteUrl || null,
      openingHoursText: values.openingHoursText || null,
      sourceName: values.sourceName || null,
      sourceUrl: values.sourceUrl || null,
      provenanceNotes: values.provenanceNotes || null,
      ...(!isEdit && preselectedDestId ? { destinationIds: [preselectedDestId] } : {}),
    };

    try {
      if (isEdit && id) {
        await mutations.update.mutateAsync({ id, payload });
        navigate('/admin/nearby-places');
      } else {
        const created = await mutations.create.mutateAsync(payload);
        queryClient.setQueryData(['admin', 'nearby-places', 'detail', created.id], created);

        const nextQueue = queuedMedia.map((item) => ({ ...item }));
        if (queuedMedia.length > 0) {
          let hadUploadError = false;
          for (const item of nextQueue) {
            try {
              await runSignedUploadForItem(
                item,
                { entityType: 'NEARBY_PLACE', entitySlug: created.slug },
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
          if (hadUploadError) {
            navigate(`/admin/nearby-places/${created.id}/edit`, {
              state: { queuedMedia: nextQueue },
            });
            return;
          }
        }
        navigate('/admin/nearby-places');
      }
    } catch (err) {
      setSubmitError((err as Error).message);
    }
  };

  if (isEdit && detailQuery.isPending) {
    return <LoadingState label="Loading curated nearby place..." />;
  }

  if (isEdit && detailQuery.isError) {
    return <Alert tone="error">{(detailQuery.error as Error).message}</Alert>;
  }

  const potentialDuplicates =
    !isEdit && watchedName.trim().length >= 3 ? (duplicateCheckQuery.data?.items ?? []) : [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        type="button"
        onClick={() => navigate('/admin/nearby-places')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Nearby Places
      </button>

      {submitError ? <Alert tone="error">{submitError}</Alert> : null}

      {potentialDuplicates.length > 0 ? (
        <Alert tone="info" title="Possible existing curated places found">
          <p className="text-xs">
            Review existing records before creating a duplicate. You can link an existing place to
            additional destinations instead:
          </p>
          <ul className="mt-1 list-disc pl-4 text-xs">
            {potentialDuplicates.map((d) => (
              <li key={d.id}>
                {d.nameEn} ({d.districtEn}) — <code>{d.slug}</code>
              </li>
            ))}
          </ul>
        </Alert>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-6">
        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-bold text-ink">
            1. Service Identity &amp; Bilingual Details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="np-slug"
              label="URL Slug *"
              placeholder="kandy-ceypetco-fuel"
              error={errors.slug?.message}
              {...register('slug')}
            />
            <div>
              <label htmlFor="np-category" className="block text-sm font-semibold text-ink">
                Service Category *
              </label>
              <select
                id="np-category"
                className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('category')}
              >
                {NEARBY_SERVICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <Input
              id="np-name-en"
              label="Name (English) *"
              error={errors.nameEn?.message}
              {...register('nameEn')}
            />
            <Input
              id="np-name-si"
              label="Name (Sinhala) *"
              error={errors.nameSi?.message}
              {...register('nameSi')}
            />
            <Input
              id="np-dist-en"
              label="District (English) *"
              error={errors.districtEn?.message}
              {...register('districtEn')}
            />
            <Input
              id="np-dist-si"
              label="District (Sinhala) *"
              error={errors.districtSi?.message}
              {...register('districtSi')}
            />
            <Input id="np-addr-en" label="Address (English)" {...register('addressEn')} />
            <Input id="np-addr-si" label="Address (Sinhala)" {...register('addressSi')} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="np-desc-en" className="block text-sm font-medium text-ink">
                Description (English)
              </label>
              <textarea
                id="np-desc-en"
                rows={2}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
                {...register('shortDescEn')}
              />
            </div>
            <div>
              <label htmlFor="np-desc-si" className="block text-sm font-medium text-ink">
                Description (Sinhala)
              </label>
              <textarea
                id="np-desc-si"
                rows={2}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
                {...register('shortDescSi')}
              />
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-heading text-base font-bold text-ink">
            2. Coordinates &amp; Optional Public Contact Details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="np-lat"
              label="Latitude (Sri Lanka 5.5–10.2) *"
              type="number"
              step="0.0001"
              error={errors.latitude?.message}
              {...register('latitude')}
            />
            <Input
              id="np-lng"
              label="Longitude (Sri Lanka 79.2–82.2) *"
              type="number"
              step="0.0001"
              error={errors.longitude?.message}
              {...register('longitude')}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span>Quick regional pin:</span>
            {[
              { label: 'Kandy', lat: 7.2906, lng: 80.6337 },
              { label: 'Ella', lat: 6.8667, lng: 81.0466 },
              { label: 'Sigiriya', lat: 7.957, lng: 80.7603 },
              { label: 'Galle', lat: 6.0535, lng: 80.221 },
            ].map((hub) => (
              <button
                key={hub.label}
                type="button"
                onClick={() => {
                  setValue('latitude', hub.lat, { shouldValidate: true });
                  setValue('longitude', hub.lng, { shouldValidate: true });
                }}
                className="rounded-lg border border-border bg-surface px-2.5 py-1 hover:border-nature"
              >
                {hub.label} ({hub.lat}, {hub.lng})
              </button>
            ))}
            <span className="ml-auto font-mono">
              Pin: {Number(watchedLat || 0).toFixed(4)}, {Number(watchedLng || 0).toFixed(4)}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              id="np-phone"
              label="Public Phone (leave blank if unknown)"
              placeholder="+94 81 222 0000"
              {...register('publicPhone')}
            />
            <Input
              id="np-web"
              label="Website URL"
              placeholder="https://..."
              error={errors.websiteUrl?.message}
              {...register('websiteUrl')}
            />
            <Input
              id="np-hours"
              label="Opening Hours (leave blank if unknown)"
              placeholder="Daily 06:00–22:00"
              {...register('openingHoursText')}
            />
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-base font-bold text-ink">
              3. Source, Moderation &amp; Verification Governance
            </h2>
            <Badge tone="gold">
              <AlertTriangle className="mr-1 h-3 w-3" aria-hidden="true" />
              Approval ≠ Official Verification
            </Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="np-src-type" className="block text-xs font-semibold text-ink">
                Source Type
              </label>
              <select
                id="np-src-type"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('sourceType')}
              >
                <option value="ADMIN_SUBMITTED">ADMIN_SUBMITTED</option>
                <option value="PLATFORM_CURATED">PLATFORM_CURATED</option>
              </select>
            </div>
            <div>
              <label htmlFor="np-mod-state" className="block text-xs font-semibold text-ink">
                Moderation
              </label>
              <select
                id="np-mod-state"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('moderationStatus')}
              >
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
            <div>
              <label htmlFor="np-op-state" className="block text-xs font-semibold text-ink">
                Operational
              </label>
              <select
                id="np-op-state"
                className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                {...register('operationalStatus')}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="TEMPORARILY_CLOSED">TEMPORARILY_CLOSED</option>
                <option value="PERMANENTLY_CLOSED">PERMANENTLY_CLOSED</option>
              </select>
            </div>
            <div>
              <label htmlFor="np-vis-state" className="block text-xs font-semibold text-ink">
                Visibility
              </label>
              <select
                id="np-vis-state"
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
              <label htmlFor="np-ver-state" className="block text-xs font-semibold text-ink">
                Verification
              </label>
              <select
                id="np-ver-state"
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
            <Input id="np-src-name" label="Provenance / Authority" {...register('sourceName')} />
            <Input
              id="np-src-url"
              label="Source Reference URL"
              error={errors.sourceUrl?.message}
              {...register('sourceUrl')}
            />
          </div>
        </Card>

        {isEdit && detailQuery.data ? (
          <Card className="space-y-4 p-6">
            <h2 className="font-heading text-base font-bold text-ink">
              4. Linked Destinations (without duplicating place)
            </h2>
            {detailQuery.data.linkedDestinations.length > 0 ? (
              <div className="space-y-2">
                {detailQuery.data.linkedDestinations.map((dest) => (
                  <div
                    key={dest.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-surface px-3.5 py-2 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-ink">{dest.nameEn}</span>
                      <span className="ml-2 text-xs text-ink-muted">{dest.districtEn}</span>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        void mutations.unlinkDestination.mutateAsync({
                          id: detailQuery.data!.id,
                          destinationId: dest.id,
                        })
                      }
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5 text-red-600" />
                      Unlink
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-muted">No destinations linked explicitly yet.</p>
            )}

            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-[220px] flex-1">
                <label htmlFor="link-dest-select" className="block text-xs font-semibold text-ink">
                  Link another Destination
                </label>
                <select
                  id="link-dest-select"
                  value={linkDestId}
                  onChange={(e) => setLinkDestId(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3 text-xs text-ink"
                >
                  <option value="">Select destination...</option>
                  {(destinationsQuery.data?.items ?? []).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nameEn} ({d.districtEn})
                    </option>
                  ))}
                </select>
              </div>
              <Input
                id="link-dest-notes"
                label="Link note (optional)"
                value={linkNotes}
                onChange={(e) => setLinkNotes(e.target.value)}
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={!linkDestId || mutations.linkDestination.isPending}
                onClick={() => {
                  if (!linkDestId) return;
                  void mutations.linkDestination
                    .mutateAsync({
                      id: detailQuery.data!.id,
                      destinationId: linkDestId,
                      notes: linkNotes.trim() || null,
                    })
                    .then(() => {
                      setLinkDestId('');
                      setLinkNotes('');
                    });
                }}
              >
                <Link2 className="mr-1.5 h-3.5 w-3.5" />
                Link Destination
              </Button>
            </div>
          </Card>
        ) : null}

        <AdminMediaGallery
          entityType="NEARBY_PLACE"
          entityId={id}
          entitySlug={detailQuery.data?.slug}
          pendingQueue={queuedMedia}
          onPendingQueueChange={setQueuedMedia}
        />

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/admin/nearby-places')}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Nearby Place' : 'Create Nearby Place'}
          </Button>
        </div>
      </form>
    </div>
  );
}
