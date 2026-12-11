import { useEffect, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { type HardwareApi } from '../engine';
import { getTranslations } from '../i18n';
import { SLOT_COLORS, useRobotStore } from '../store/robotStore';
import { useStudioStore } from '../store/studioStore';
import { playSynthCue } from '../utils/audioCue';

function apiLedColor(api: HardwareApi): string {
  if (api.startsWith('wheels.')) return SLOT_COLORS.drivetrain;
  if (
    api.startsWith('intake.') ||
    api.startsWith('claw.') ||
    api.startsWith('magnet.') ||
    api.startsWith('catapult.') ||
    api.startsWith('lift.')
  ) {
    return SLOT_COLORS.manipulator;
  }
  return SLOT_COLORS.sensor;
}

export function RobotSummaryStrip() {
  const { locale, soundEnabled, visualFirstMode, emitVisualCue } = useStudioStore();
  const { config, stats, resetBuild } = useRobotStore();
  const t = getTranslations(locale);

  const [copiedApi, setCopiedApi] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedApi) return;
    const timer = window.setTimeout(() => setCopiedApi(null), 1300);
    return () => window.clearTimeout(timer);
  }, [copiedApi]);

  const handleApiClick = (api: HardwareApi) => {
    const snippet = `${api}()`;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(snippet).catch(() => {});
    }
    setCopiedApi(api);
    playSynthCue('click', soundEnabled, visualFirstMode || !soundEnabled);
    emitVisualCue(apiLedColor(api));
  };

  return (
    <section
      aria-label={t.cad.summary.heading}
      className="bg-[#DDEBE7] border-[1.5px] border-[#A6C9C1] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_2px_4px_rgba(15,118,110,0.06),0_10px_24px_-10px_rgba(19,42,39,0.12)] rounded-2xl overflow-hidden"
    >
      {/* Delicate Teal Top Structural Trim */}
      <div className="h-[2.5px] w-full bg-[#0F766E]" aria-hidden="true" />

      <div className="px-4 sm:px-5 py-3 space-y-2.5">
        {/* Header Row: PYTHON API Label + Count Badge on Left, Reset Build on Top-Right */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-code text-xs font-bold uppercase tracking-wider text-[#0F766E] inline-flex items-center gap-1.5">
            <span>PYTHON API</span>
            <span className="tabular-nums px-2 py-0.5 rounded-md bg-[#C6DBD5] text-[#0F766E] border border-[#A6C9C1]">
              {stats.unlockedAPIs.length}
            </span>
          </span>

          <button
            type="button"
            onClick={resetBuild}
            className="hw-keycap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer bg-[#F6FAF8] hover:bg-white text-[#0F766E] border border-[#B4D0C9] border-b-[3px] border-b-[#97BCB3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>{t.cad.resetBuild}</span>
          </button>
        </div>

        {/* Wrapped List of Unlocked Python API Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {stats.unlockedAPIs.length > 0 ? (
            stats.unlockedAPIs.map((api) => {
              const led = apiLedColor(api);
              const isCopied = copiedApi === api;
              return (
                <button
                  key={api}
                  type="button"
                  onClick={() => handleApiClick(api)}
                  title={`${api}()`}
                  className="hw-keycap inline-flex items-center gap-1.5 font-code text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#F6FAF8] hover:bg-white text-[#132A27] border border-[#B4D0C9] border-b-[2px] border-b-[#97BCB3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  {isCopied ? (
                    <Check className="w-3 h-3 text-[#16A34A]" aria-hidden="true" />
                  ) : (
                    <span
                      className="w-[7px] h-[7px] rounded-full shrink-0"
                      style={{ backgroundColor: led }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{isCopied ? t.cad.copiedApi.replace('{api}', api) : `${api}()`}</span>
                </button>
              );
            })
          ) : (
            <span className="text-[13px] font-medium text-[#3F5B56]">
              {t.cad.summary.noApis}
            </span>
          )}

          {config.frontTool === 'pusher_plow' && (
            <span className="inline-flex items-center gap-1.5 font-code text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#FFF7ED] text-[#C2410C] border border-[#FDBA74]">
              <span
                className="w-[7px] h-[7px] rounded-full bg-[#EA580C]"
                aria-hidden="true"
              />
              {t.cad.summary.passivePush}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
