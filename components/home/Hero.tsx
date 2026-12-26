import { Festive } from '@/components/festive/Festive';
import { Sky } from '@/components/festive/sky/Sky';
import { t } from '@/lib/i18n/server';

/** Home opener: the tagline and what the site answers. */
export function Hero() {
  const d = t().home.hero;
  return (
    <section className="py-6 sm:py-8">
      <h1 className="type-hero text-[32px] sm:text-[40px]">
        {d.milega} <span className="highlight">{d.checkFirst}</span>
      </h1>
      <p className="mt-2 max-w-xl text-base text-muted-foreground">
        {d.lead}
      </p>
      <Sky />
      <Festive loopSleigh />
    </section>
  );
}
