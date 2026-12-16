import { useState } from 'react';
import { Camera } from 'lucide-react';
import type { PublicMediaSummary } from '@sl-travel/shared-types';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import { DETAILS_COPY } from '../details.i18n';

function GalleryImage({ image, name }: { image?: PublicMediaSummary; name: string }) {
  const [broken, setBroken] = useState(false);
  const { language } = useLanguage();
  if (!image || broken)
    return (
      <div
        role="img"
        aria-label={`${name}: ${DETAILS_COPY[language].missingPhoto}`}
        className="flex h-full items-center justify-center gap-3 bg-surface-muted p-5 text-center text-ink-muted"
      >
        <Camera className="h-7 w-7 shrink-0" aria-hidden="true" />
        <span>{DETAILS_COPY[language].missingPhoto}</span>
      </div>
    );
  return (
    <img
      src={image.heroUrl || image.galleryUrl || image.url}
      alt={image.altText || name}
      onError={() => setBroken(true)}
      className="h-full w-full bg-surface-muted object-cover"
      decoding="async"
    />
  );
}

export function DestinationGallery({
  images,
  name,
}: {
  images: PublicMediaSummary[];
  name: string;
}) {
  const [selected, setSelected] = useState(0);
  const { language } = useLanguage(),
    copy = DETAILS_COPY[language];
  const index = Math.min(selected, Math.max(0, images.length - 1));
  const image = images[index];
  const move = (step: number) => setSelected((index + step + images.length) % images.length);
  return (
    <section
      aria-label={copy.gallery}
      onKeyDown={(event) => {
        if (images.length < 2) return;
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          move(1);
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          move(-1);
        }
      }}
    >
      <figure>
        <div className="aspect-[16/9] max-h-[420px] w-full overflow-hidden rounded-2xl border border-border bg-surface-muted">
          <GalleryImage
            key={
              image ? `${image.id}:${image.heroUrl || image.galleryUrl || image.url}` : 'missing'
            }
            image={image}
            name={name}
          />
        </div>
        {image?.caption ? (
          <figcaption className="mt-2 text-sm break-words text-ink-muted">
            {image.caption}
          </figcaption>
        ) : null}
      </figure>
      {images.length > 1 ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <Button variant="secondary" className="min-h-11" onClick={() => move(-1)}>
            {copy.previous}
          </Button>
          <div
            role="group"
            aria-label={copy.gallery}
            className="flex max-w-full flex-wrap justify-center gap-1"
          >
            {images.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-label={`${copy.photo} ${i + 1}`}
                aria-pressed={index === i}
                className="min-h-11 min-w-11 rounded-lg border border-border px-2 text-sm text-ink aria-pressed:bg-forest aria-pressed:text-warm-white dark:aria-pressed:bg-nature"
                onClick={() => setSelected(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <Button variant="secondary" className="min-h-11" onClick={() => move(1)}>
            {copy.next}
          </Button>
          <p role="status" className="sr-only">
            {copy.photo} {index + 1} {copy.of} {images.length}
          </p>
        </div>
      ) : null}
    </section>
  );
}
