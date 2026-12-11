import {
  ArrowLeft,
  Box,
  Cpu,
  Globe,
  Grid2x2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CadGarageWorkspace, PartIcon } from '../cad';
import { enabledSensorIds, PART_SLOTS, type PartId, type PartSlot } from '../engine';
import { getTranslations } from '../i18n';
import { SLOT_COLORS, useRobotStore } from '../store/robotStore';
import { useStudioStore } from '../store/studioStore';
import { playSynthCue } from '../utils/audioCue';

export function StudioLayout() {
  const {
    locale,
    soundEnabled,
    visualFirstMode,
    activeWorkspace,
    toggleLocale,
    toggleSound,
    setActiveWorkspace,
    emitVisualCue,
  } = useStudioStore();

  const { config, stats } = useRobotStore();
  const t = getTranslations(locale);

  const triggerCue = (kind: 'click' | 'step' | 'run', color = '#0F766E') => {
    playSynthCue(kind, soundEnabled, visualFirstMode || !soundEnabled);
    emitVisualCue(color);
  };

  const isCad = activeWorkspace === 'cad';

  return (
    <div
      className={`w-full hw-canvas-bg font-studio text-[#132A27] flex flex-col ${
        isCad ? 'min-h-screen lg:h-screen lg:overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Sleek Deep Studio Teal Header (~60px) */}
      <header className="min-h-[60px] sticky top-0 z-30 bg-[#0F766E] text-white border-b-2 border-[#0B5B55] shadow-[0_2px_10px_-3px_rgba(15,118,110,0.35)]">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Amber-Gold DuduCode Emblem + Crisp White Title */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#FBBF24] text-[#0B5B55] border border-[#D97706] border-b-[3px] flex items-center justify-center shadow-xs shrink-0">
              <Cpu className="w-5 h-5" aria-hidden="true" />
            </div>

            <h1 className="font-heading text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap">
              {t.app.name}
            </h1>
          </div>

          {/* Center: Recessed Dark-Teal Switch with Crisp White Active Pill */}
          <div
            role="tablist"
            aria-label="Workspace mode"
            className="bg-[#0B5B55] border border-white/15 rounded-xl p-1 inline-flex items-center gap-1 shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeWorkspace === 'cad'}
              onClick={() => {
                setActiveWorkspace('cad');
                triggerCue('click', '#0F766E');
              }}
              className={`hw-keycap inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[13px] font-bold whitespace-nowrap cursor-pointer border-b-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                activeWorkspace === 'cad'
                  ? 'bg-[#F6FAF8] text-[#0F766E] border-[#99F6E4] shadow-xs'
                  : 'bg-transparent border-transparent text-teal-100 hover:text-white hover:bg-white/10'
              }`}
            >
              <Box className="w-4 h-4" aria-hidden="true" />
              <span>{t.nav.cad}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeWorkspace === 'arena'}
              onClick={() => {
                setActiveWorkspace('arena');
                triggerCue('click', '#0F766E');
              }}
              className={`hw-keycap inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[13px] font-bold whitespace-nowrap cursor-pointer border-b-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                activeWorkspace === 'arena'
                  ? 'bg-[#F6FAF8] text-[#0F766E] border-[#99F6E4] shadow-xs'
                  : 'bg-transparent border-transparent text-teal-100 hover:text-white hover:bg-white/10'
              }`}
            >
              <Grid2x2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.nav.arena}</span>
            </button>
          </div>

          {/* Right: Crisp Translucent-Light Sound & EN/VI Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                toggleSound();
                if (next) playSynthCue('click', true, visualFirstMode);
              }}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? t.accessibility.soundOn : t.accessibility.soundOff}
              title={soundEnabled ? t.accessibility.soundOn : t.accessibility.soundOff}
              className={`hw-keycap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[13px] font-bold whitespace-nowrap cursor-pointer border border-b-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                soundEnabled
                  ? 'bg-white/15 hover:bg-white/24 text-white border-white/25 border-b-black/25'
                  : 'bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] border-[#FBBF24] border-b-[#D97706]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {soundEnabled ? t.accessibility.soundOn : t.accessibility.soundOff}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                toggleLocale();
                triggerCue('click');
              }}
              className="hw-keycap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-code text-xs font-bold tracking-wider bg-white/15 hover:bg-white/24 text-white border border-white/25 border-b-[3px] border-b-black/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Globe className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
              <span>{t.accessibility.language}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      {isCad ? (
        <main className="flex-1 min-h-0 flex flex-col">
          <CadGarageWorkspace />
        </main>
      ) : (
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 flex flex-col gap-4">
          <section className="hw-panel rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#CFE0DB] border-b border-[#A6C9C1] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" aria-hidden="true" />
                <h2 className="font-heading text-base font-extrabold tracking-tight text-[#132A27]">
                  {t.cad.arenaPlaceholder.title}
                </h2>
              </div>
              <span className="font-code text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#E8F1EE] text-[#0F766E] border border-[#A6C9C1]">
                {t.cad.arenaPlaceholder.badge}
              </span>
            </div>

            <div className="p-6 space-y-6">
              <div className="space-y-1.5">
                <h3 className="font-heading text-lg font-bold text-[#132A27]">
                  {t.cad.customBuild}
                </h3>
                <p className="text-sm font-medium text-[#3F5B56] leading-relaxed">
                  {t.cad.arenaPlaceholder.body}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {PART_SLOTS.map((slot: PartSlot) => {
                  const color = SLOT_COLORS[slot];
                  let iconId: PartId | 'none' = 'none';
                  let label = t.cad.noneMounted;

                  if (slot === 'chassis') {
                    iconId = config.chassis;
                    label = t.engine.parts[config.chassis];
                  } else if (slot === 'drivetrain') {
                    iconId = config.drivetrain;
                    label = t.engine.parts[config.drivetrain];
                  } else if (slot === 'manipulator') {
                    if (config.frontTool !== 'none' && config.topTool !== 'none') {
                      iconId = config.frontTool;
                      label = `${t.engine.parts[config.frontTool]} + ${t.engine.parts[config.topTool]}`;
                    } else if (config.frontTool !== 'none') {
                      iconId = config.frontTool;
                      label = t.engine.parts[config.frontTool];
                    } else if (config.topTool !== 'none') {
                      iconId = config.topTool;
                      label = t.engine.parts[config.topTool];
                    }
                  } else {
                    const activeSensors = enabledSensorIds(config.sensors);
                    if (activeSensors.length > 0) {
                      iconId = activeSensors[0];
                      label = activeSensors.map((id) => t.engine.parts[id]).join(', ');
                    }
                  }

                  return (
                    <div
                      key={slot}
                      className="rounded-xl bg-[#E8F1EE] border border-[#B4D0C9] p-3 flex flex-col items-center text-center gap-2"
                    >
                      <div className="w-12 h-12 rounded-lg bg-[#F6FAF8] border border-[#A6C9C1] flex items-center justify-center">
                        <PartIcon partId={iconId} color={color} sizeClass="w-8 h-8" />
                      </div>
                      <div>
                        <span className="inline-flex items-center gap-1 font-code text-[11px] font-bold uppercase tracking-wider text-[#3F5B56]">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: color }}
                            aria-hidden="true"
                          />
                          {t.cad.slots[slot]}
                        </span>
                        <span className="block text-[13px] font-bold text-[#132A27] mt-0.5">
                          {label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#B4D0C9]">
                <div className="flex flex-wrap gap-1.5">
                  {stats.unlockedAPIs.map((api) => (
                    <code
                      key={api}
                      className="font-code text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#E8F1EE] text-[#132A27] border border-[#B4D0C9]"
                    >
                      {api}()
                    </code>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveWorkspace('cad');
                    triggerCue('click', '#0F766E');
                  }}
                  className="hw-keycap inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold bg-[#0F766E] hover:bg-[#115E59] text-white border border-[#115E59] border-b-[3px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{t.cad.arenaPlaceholder.backToCad}</span>
                </button>
              </div>
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
