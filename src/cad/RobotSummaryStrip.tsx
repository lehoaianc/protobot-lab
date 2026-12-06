import { useEffect, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { type HardwareApi } from '../engine';
import { getTranslations } from '../i18n';
import { SLOT_COLORS, useRobotStore } from '../store/robotStore';
import { useStudioStore } from '../store/studioStore';
import { playSynthCue } from '../utils/audioCue';

function apiLedColor(api: HardwareApi): string {
  if (api.startsWith('wheels.')) return SLOT_COLORS.drivetrain;
  if (api.startsWith('tool.')) return SLOT_COLORS.manipulator;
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

  const speedPct = Math.round(stats.maxSpeed * 100);
  const strengthPct = stats.pushPower >= 3 ? 100 : stats.pushPower === 2 ? 70 : 38;

  const speedTier =
    stats.maxSpeed >= 0.95
      ? t.cad.summary.speedTiers.fast
      : stats.maxSpeed >= 0.8
        ? t.cad.summary.speedTiers.balanced
        : t.cad.summary.speedTiers.steady;

  const strengthTier =
    stats.pushPower >= 3
      ? t.cad.summary.strengthTiers.heavy
      : stats.pushPower === 2
        ? t.cad.summary.strengthTiers.armored
        : t.cad.summary.strengthTiers.agile;

  const toolValue = config.manipulator
    ? t.cad.summary.toolModes[config.manipulator]
    : t.cad.noneMounted;

  const sensorValue = config.sensor
    ? t.cad.summary.sensorModes[config.sensor]
    : t.cad.noneMounted;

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

      <div className="px-4 sm:px-5 py-3.5">
        {/* Row 1: 4 Truthful Hardware Indicators + Right-Aligned Reset Build */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 flex-1 min-w-0">
            {/* Speed Bar */}
            <div className="w-[140px] sm:w-[155px] space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-bold text-[#132A27]">
                  {t.cad.summary.speed}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xs font-bold text-[#3F5B56]">
                    {speedTier}
                  </span>
                  <span className="font-code tabular-nums text-xs font-bold text-[#2563EB]">
                    {speedPct}%
                  </span>
                </div>
              </div>
              <div className="hw-well h-2 w-full rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${speedPct}%` }}
                />
              </div>
            </div>

            {/* Strength Bar */}
            <div className="w-[140px] sm:w-[155px] space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-bold text-[#132A27]">
                  {t.cad.summary.strength}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xs font-bold text-[#3F5B56]">
                    {strengthTier}
                  </span>
                  <span className="font-code tabular-nums text-xs font-bold text-[#EA580C]">
                    {strengthPct}%
                  </span>
                </div>
              </div>
              <div className="hw-well h-2 w-full rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
                  style={{ width: `${strengthPct}%` }}
                />
              </div>
            </div>

            <span className="hidden sm:block h-7 w-px bg-[#B4D0C9]" aria-hidden="true" />

            {/* Tool Status Pill */}
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                config.manipulator
                  ? 'bg-[#FFF7ED] border-[#FDBA74] text-[#C2410C]'
                  : 'bg-[#F6FAF8] border-[#B4D0C9] text-[#132A27]'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor: config.manipulator ? SLOT_COLORS.manipulator : '#7B948F',
                }}
                aria-hidden="true"
              />
              <span className="text-[#3F5B56] font-semibold">{t.cad.summary.toolLabel}:</span>
              <span className={config.manipulator ? 'text-[#9A3412]' : 'text-[#132A27]'}>
                {toolValue}
              </span>
            </div>

            {/* Sensor Status Pill */}
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                config.sensor
                  ? 'bg-[#F5F3FF] border-[#C4B5FD] text-[#6D28D9]'
                  : 'bg-[#F6FAF8] border-[#B4D0C9] text-[#132A27]'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor: config.sensor ? SLOT_COLORS.sensor : '#7B948F',
                }}
                aria-hidden="true"
              />
              <span className="text-[#3F5B56] font-semibold">{t.cad.summary.sensorLabel}:</span>
              <span className={config.sensor ? 'text-[#5B21B6]' : 'text-[#132A27]'}>
                {sensorValue}
              </span>
            </div>
          </div>

          {/* Right-Aligned Reset Build Keycap */}
          <button
            type="button"
            onClick={resetBuild}
            className="hw-keycap ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-bold whitespace-nowrap cursor-pointer bg-[#F6FAF8] hover:bg-white text-[#0F766E] border border-[#B4D0C9] border-b-[3px] border-b-[#97BCB3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>{t.cad.resetBuild}</span>
          </button>
        </div>

        {/* Row 2: Full-Width Unified PYTHON API Strip */}
        <div className="pt-3 mt-3 border-t border-[#B4D0C9] flex flex-wrap items-center gap-2">
          <span className="font-code text-xs font-bold uppercase tracking-wider text-[#0F766E] mr-0.5 inline-flex items-center gap-1.5">
            <span>PYTHON API</span>
            <span className="tabular-nums px-2 py-0.5 rounded-md bg-[#C6DBD5] text-[#0F766E] border border-[#A6C9C1]">
              {stats.unlockedAPIs.length}
            </span>
          </span>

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

          {config.manipulator === 'dozer_plow' && (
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
