import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Compass, Sparkles, Tent } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';

const quickPlannerSchema = z.object({
  startingLocation: z.string().max(100).optional(),
  destinationOrInterest: z.string().min(2, 'Enter a destination or interest').max(140),
  durationDays: z.coerce.number().int().min(1, 'Min 1 day').max(30, 'Max 30 days'),
  budgetLkr: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) > 0), 'Enter a positive LKR amount')
    .optional(),
});

type QuickPlannerFormValues = z.infer<typeof quickPlannerSchema>;
type QuickPlannerFormInput = z.input<typeof quickPlannerSchema>;

interface AiTripPlannerSectionProps {
  defaultDurationDays?: number;
}

export function AiTripPlannerSection({ defaultDurationDays = 3 }: AiTripPlannerSectionProps) {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuickPlannerFormInput, unknown, QuickPlannerFormValues>({
    resolver: zodResolver(quickPlannerSchema),
    defaultValues: {
      startingLocation: '',
      destinationOrInterest: 'Ella & Hill Country',
      durationDays: defaultDurationDays,
      budgetLkr: '',
    },
  });

  const onSubmit = (values: QuickPlannerFormValues) => {
    const params = new URLSearchParams();
    if (values.startingLocation?.trim()) {
      params.set('from', values.startingLocation.trim());
    }
    params.set('interest', values.destinationOrInterest.trim());
    params.set('days', String(values.durationDays));
    if (values.budgetLkr?.trim()) {
      params.set('budgetLkr', values.budgetLkr.trim());
    }
    navigate(`/planner?${params.toString()}`);
  };

  return (
    <section
      aria-labelledby="ai-planner-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <Reveal>
        <div className="overflow-hidden rounded-3xl border border-border bg-surface-card shadow-lg">
          <div className="grid lg:grid-cols-12">
            {/* Atmospheric Forest Green visual panel */}
            <div className="relative flex min-h-[280px] flex-col justify-between overflow-hidden bg-gradient-to-br from-forest-deep via-forest to-[#295740] p-6 text-warm-white sm:p-8 lg:col-span-5 lg:min-h-[440px]">
              <svg
                aria-hidden="true"
                viewBox="0 0 420 260"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full opacity-25"
                preserveAspectRatio="none"
              >
                <path d="M0 190 Q 95 105, 200 165 T 420 130 L 420 260 L 0 260 Z" fill="#4D8060" />
                <path
                  d="M0 220 Q 130 165, 270 205 T 420 185 L 420 260 L 0 260 Z"
                  fill="#E9B96E"
                  opacity="0.25"
                />
              </svg>

              <div className="relative z-10 flex items-center gap-2 text-xs text-sage/85">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-gold ring-1 ring-white/20">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sage ring-1 ring-white/20">
                  <Tent className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              <div className="relative z-10 mt-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-forest-deep/70 px-3 py-1 text-xs font-semibold text-gold backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.aiPlanner.eyebrow}</span>
                </span>
                <h2
                  id="ai-planner-heading"
                  className="mt-3 font-heading text-2xl font-bold text-white sm:text-3xl"
                >
                  {copy.aiPlanner.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sage/90">
                  {copy.aiPlanner.description}
                </p>
              </div>
            </div>

            {/* Quick Planner Form */}
            <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="grid gap-5 sm:grid-cols-2"
                noValidate
              >
                <div className="sm:col-span-2">
                  <label htmlFor="planner-start" className="block text-sm font-semibold text-ink">
                    {copy.aiPlanner.startingLocation}
                  </label>
                  <input
                    id="planner-start"
                    type="text"
                    placeholder={copy.aiPlanner.startingLocationPlaceholder}
                    {...register('startingLocation')}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-nature focus:bg-surface-card focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="planner-interest"
                    className="block text-sm font-semibold text-ink"
                  >
                    {copy.aiPlanner.destinationOrInterest}
                  </label>
                  <input
                    id="planner-interest"
                    type="text"
                    placeholder={copy.aiPlanner.destinationPlaceholder}
                    {...register('destinationOrInterest')}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-nature focus:bg-surface-card focus:outline-none"
                  />
                  {errors.destinationOrInterest ? (
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.destinationOrInterest.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="planner-days" className="block text-sm font-semibold text-ink">
                    {copy.aiPlanner.durationDays}
                  </label>
                  <input
                    id="planner-days"
                    type="number"
                    min={1}
                    max={30}
                    {...register('durationDays')}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-nature focus:bg-surface-card focus:outline-none"
                  />
                  {errors.durationDays ? (
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.durationDays.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="planner-budget" className="block text-sm font-semibold text-ink">
                    {copy.aiPlanner.budgetLkr}
                  </label>
                  <input
                    id="planner-budget"
                    type="text"
                    inputMode="numeric"
                    placeholder={copy.aiPlanner.budgetPlaceholder}
                    {...register('budgetLkr')}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-nature focus:bg-surface-card focus:outline-none"
                  />
                  {errors.budgetLkr ? (
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.budgetLkr.message}
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-ink-muted">{copy.aiPlanner.budgetHint}</p>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
                    <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
                    <span>{copy.aiPlanner.cta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <p className="text-xs text-ink-muted">{copy.aiPlanner.previewNote}</p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
