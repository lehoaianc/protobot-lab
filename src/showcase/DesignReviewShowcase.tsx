import { Cpu, Globe } from 'lucide-react';
import { CATEGORY_COLORS, type CommandCategory } from '../engine';
import { getTranslations } from '../i18n';
import { useStudioStore } from '../store/studioStore';
import { DesignDirectionCard } from './DesignDirectionCard';
import { APPROVED_DESIGN_ID } from './themeConfigs';

const CATEGORY_ORDER: readonly CommandCategory[] = [
  'movement',
  'manipulator',
  'sensor',
  'logic',
  'teleop',
];

export function DesignReviewShowcase() {
  const { locale, toggleLocale } = useStudioStore();
  const t = getTranslations(locale);

  return (
    <div className="min-h-screen surface-makecode-arcade font-toybox text-slate-900">
      <header className="bg-[#0F766E] text-white border-b-4 border-[#115E59] px-4 sm:px-6 py-4 shadow-md">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FACC15] text-[#115E59] flex items-center justify-center border-b-4 border-[#CA8A04] shadow-sm shrink-0">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  {t.app.name} — {t.showcase.title}
                </h1>
                <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-[#FEF08A] text-[#854D0E] border border-[#FACC15] shadow-2xs">
                  {t.app.phaseBadge}
                </span>
              </div>
              <p className="text-xs text-teal-100 max-w-2xl mt-1">
                {t.showcase.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5">
              {CATEGORY_ORDER.map((category) => (
                <span
                  key={category}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-white border border-white/30 shadow-2xs whitespace-nowrap"
                  style={{ backgroundColor: CATEGORY_COLORS[category] }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  {t.categories[category]}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white text-[#0F766E] border-2 border-[#99F6E4] border-b-4 hover:bg-teal-50 cursor-pointer tactile-push"
            >
              <Globe className="w-3.5 h-3.5 text-[#0F766E]" />
              {t.accessibility.language}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <DesignDirectionCard
          optionId={APPROVED_DESIGN_ID}
          locale={locale}
          onToggleLocale={toggleLocale}
        />
      </main>
    </div>
  );
}
