import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DIRECTOR_DESK_SECTION, SITE_IMAGES } from '../data/defaults';
import { SafeImage } from './SafeImage';
import type { HomepageSection } from '../types';

interface DirectorDeskSectionProps {
  section?: HomepageSection;
  hideAction?: boolean;
}

export function DirectorDeskSection({
  section,
  hideAction = false,
}: DirectorDeskSectionProps) {
  const eyebrow = section?.eyebrow || DIRECTOR_DESK_SECTION.eyebrow || "From the Director’s Desk";
  const title = section?.title || DIRECTOR_DESK_SECTION.title;
  const subtitle =
    section?.subtitle ||
    DIRECTOR_DESK_SECTION.subtitle ||
    "Prof. Pradip Giri · Founder & Director, Giri Sir’s Gurukul Classes";
  const body = section?.body || DIRECTOR_DESK_SECTION.body || '';
  const imageUrl = section?.image_url || SITE_IMAGES.directorDesk;
  const buttonLabel = section?.button_label ?? DIRECTOR_DESK_SECTION.button_label;
  const buttonLink = section?.button_link ?? DIRECTOR_DESK_SECTION.button_link;

  const paragraphs = body
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const lastIdx = paragraphs.length - 1;
  const lastLine = lastIdx >= 0 ? paragraphs[lastIdx] : '';
  const hasMottoClosing = /quest for excellence/i.test(lastLine);
  const bodyParagraphs = hasMottoClosing ? paragraphs.slice(0, lastIdx) : paragraphs;

  const [directorName, directorRole] = subtitle.includes('·')
    ? subtitle.split('·').map((part) => part.trim())
    : [subtitle, "Giri Sir’s Gurukul Classes"];

  return (
    <section
      aria-labelledby="director-desk-heading"
      className="border-y border-[hsl(var(--border))] bg-[#FAFBFD] py-14 sm:py-20"
    >
      <div className="shell">
        <div className="grid items-start gap-8 sm:gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
          <figure className="min-w-0 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-white shadow-xs">
              <div className="aspect-[3/2] w-full overflow-hidden bg-[hsl(var(--brand-surface))]">
                <SafeImage
                  src={imageUrl}
                  alt={directorName || "Director, Giri Sir's Gurukul Classes"}
                  fit="cover"
                  variant="full"
                  className="h-full w-full object-top"
                />
              </div>
              <figcaption className="border-t border-[hsl(var(--border))] bg-white px-5 py-4">
                <p className="text-sm font-bold text-[hsl(var(--brand-navy))] sm:text-base">
                  {directorName || 'Prof. Pradip Giri'}
                </p>
                {directorRole && (
                  <p className="mt-0.5 text-xs font-medium text-[hsl(var(--muted-foreground))]">
                    {directorRole}
                  </p>
                )}
              </figcaption>
            </div>
          </figure>

          <div className="min-w-0 max-w-prose">
            <p className="eyebrow">{eyebrow}</p>
            <h2
              id="director-desk-heading"
              className="display-face mt-3 text-[1.9rem] leading-tight text-[hsl(var(--brand-navy))] sm:text-[2.45rem]"
            >
              {title}
            </h2>

            <div className="my-5 h-px w-full bg-[hsl(var(--border))]" aria-hidden="true" />

            <div className="space-y-4 text-[15px] leading-[1.78] text-[hsl(var(--foreground))]/85 sm:text-[15.5px]">
              {bodyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {hasMottoClosing && (
              <div className="mt-6 border-t border-[hsl(var(--border))] pt-5">
                <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
                  {lastLine.replace(/["“]?\s*QUEST FOR EXCELLENCE!?\s*["”]?/i, '').replace(/[–—-]\s*$/, '').trim()}{' '}
                  <span className="sr-only">QUEST FOR EXCELLENCE!</span>
                </p>
                <p className="display-face mt-1.5 text-2xl tracking-tight text-[hsl(var(--brand-navy))] sm:text-[1.75rem]">
                  “QUEST FOR EXCELLENCE!”
                </p>
              </div>
            )}

            {!hideAction && buttonLabel && buttonLink && (
              <div className="mt-7">
                <Link
                  to={buttonLink}
                  className="inline-flex items-center gap-2 rounded-lg border border-[hsl(var(--brand-navy))]/25 bg-white px-4 py-2.5 text-sm font-semibold text-[hsl(var(--brand-navy))] transition hover:bg-[hsl(var(--brand-surface))]"
                >
                  <span>{buttonLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
