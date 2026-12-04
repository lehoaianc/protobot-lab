import { useEffect, useState } from 'react';
import {
  Box,
  Check,
  ChevronRight,
  Code2,
  Cpu,
  Eye,
  EyeOff,
  FileCode2,
  Globe,
  Grid2x2,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  StepForward,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATEGORY_COLORS } from '../engine';
import { getTranslations } from '../i18n';
import {
  CATEGORY_BEVELS,
  CATEGORY_PASTELS,
  SAMPLE_PARTS,
  SAMPLE_PYTHON_BLOCKS,
  SIM_SPEEDS,
  type SamplePartId,
  type SimSpeed,
} from '../showcase/themeConfigs';
import { useStudioStore } from '../store/studioStore';
import { playSynthCue } from '../utils/audioCue';

function PartSchematic({
  partId,
  color,
  sizeClass = 'w-14 h-14',
}: {
  partId: SamplePartId;
  color: string;
  sizeClass?: string;
}) {
  if (partId === 'mecanum') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect
          x="10"
          y="8"
          width="44"
          height="48"
          rx="10"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <line x1="16" y1="20" x2="28" y2="12" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="36" y1="20" x2="48" y2="12" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="16" y1="36" x2="28" y2="28" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="36" y1="36" x2="48" y2="28" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="16" y1="52" x2="28" y2="44" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <line x1="36" y1="52" x2="48" y2="44" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="32" r="5" fill="#0F172A" />
      </svg>
    );
  }
  if (partId === 'claw') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect x="22" y="38" width="20" height="16" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
        <path
          d="M24 38 L14 24 L22 12"
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M40 38 L50 24 L42 12"
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="46" r="3.5" fill="#0F172A" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
      <rect x="10" y="24" width="44" height="24" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
      <circle cx="24" cy="36" r="6" fill="#0F172A" stroke={color} strokeWidth="2.5" />
      <circle cx="40" cy="36" r="6" fill="#0F172A" stroke={color} strokeWidth="2.5" />
      <path d="M24 18 Q32 8 40 18" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function SyntaxHighlightedLine({
  code,
  darkSurface,
}: {
  code: string;
  darkSurface: boolean;
}) {
  const tokens = code.split(
    /(\bdef\b|\bif\b|\b\d+(?:\.\d+)?\b|\b(?:on_teleop_tick|distance_cm|strafe|set_angle)\b|\b(?:lidar|drive|claw|dist|vx|vy)\b)/g
  );

  return (
    <span>
      {tokens.map((token, idx) => {
        if (!token) return null;
        if (token === 'def' || token === 'if') {
          return (
            <span
              key={idx}
              className={darkSurface ? 'text-amber-300 font-bold' : 'text-[#1E3A8A] font-bold'}
            >
              {token}
            </span>
          );
        }
        if (/^\d+(?:\.\d+)?$/.test(token)) {
          return (
            <span
              key={idx}
              className={darkSurface ? 'text-orange-300 font-semibold' : 'text-[#B45309] font-bold'}
            >
              {token}
            </span>
          );
        }
        if (['on_teleop_tick', 'distance_cm', 'strafe', 'set_angle'].includes(token)) {
          return (
            <span
              key={idx}
              className={darkSurface ? 'text-sky-300 font-semibold' : 'text-[#6D28D9] font-semibold'}
            >
              {token}
            </span>
          );
        }
        if (['lidar', 'drive', 'claw', 'dist', 'vx', 'vy'].includes(token)) {
          return (
            <span
              key={idx}
              className={darkSurface ? 'text-emerald-300 font-medium' : 'text-[#047857] font-semibold'}
            >
              {token}
            </span>
          );
        }
        return (
          <span key={idx} className={darkSurface ? 'text-slate-100' : 'text-slate-900'}>
            {token}
          </span>
        );
      })}
    </span>
  );
}

export function StudioLayout() {
  const {
    locale,
    soundEnabled,
    visualFirstMode,
    activeWorkspace,
    editorMode,
    codeTheme,
    toggleLocale,
    toggleSound,
    toggleVisualFirstMode,
    setActiveWorkspace,
    setEditorMode,
    toggleCodeTheme,
  } = useStudioStore();

  const [selectedPart, setSelectedPart] = useState<SamplePartId>('mecanum');
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState<SimSpeed>(1);
  const [tick, setTick] = useState(0);
  const [visualPulseCount, setVisualPulseCount] = useState(0);

  const t = getTranslations(locale);
  const isDarkCode = codeTheme === 'dark';
  const activeLine = (tick % SAMPLE_PYTHON_BLOCKS.length) + 1;

  useEffect(() => {
    if (!isRunning) return;
    const intervalMs = Math.round(900 / speed);
    const timer = window.setInterval(() => {
      setTick((prev) => prev + 1);
      setVisualPulseCount((prev) => prev + 1);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isRunning, speed]);

  const triggerCue = (kind: 'click' | 'step' | 'run') => {
    playSynthCue(kind, soundEnabled, visualFirstMode);
    if (visualFirstMode) {
      setVisualPulseCount((prev) => prev + 1);
    }
  };

  const activePartMeta =
    SAMPLE_PARTS.find((part) => part.id === selectedPart) ?? SAMPLE_PARTS[0];
  const activePartCopy = t.showcase.parts[selectedPart];
  const activePastel = CATEGORY_PASTELS[activePartMeta.category];
  const activeWorkspaceLabel =
    activeWorkspace === 'cad' ? t.nav.cad : t.nav.arena;

  return (
    <div className="min-h-screen surface-makecode-arcade font-studio text-slate-900 flex flex-col">
      {/* Full-Width Top Navigation Bar */}
      <header className="sticky top-0 z-20 bg-[#0F766E]/95 backdrop-blur-md text-white border-b-2 border-[#115E59] shadow-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Brand Icon + Title + Breadcrumbs */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FACC15] text-[#115E59] flex items-center justify-center border-2 border-[#CA8A04] border-b-2 shadow-sm shrink-0">
              <Cpu className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-extrabold tracking-tight text-white leading-none">
                  {t.app.name}
                </h1>
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF08A] text-[#854D0E] border border-[#FACC15]">
                  STEM Studio
                </span>
              </div>
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1 text-xs font-semibold text-teal-100 mt-1"
              >
                <span>{t.showcase.breadcrumbStudio}</span>
                <ChevronRight className="w-3.5 h-3.5 text-teal-200/80" aria-hidden="true" />
                <span>{t.showcase.breadcrumbProject}</span>
                <ChevronRight className="w-3.5 h-3.5 text-teal-200/80" aria-hidden="true" />
                <span className="text-[#FEF08A] font-bold">{activeWorkspaceLabel}</span>
              </nav>
            </div>
          </div>

          {/* Center: Workspace Mode Switcher */}
          <div className="inline-flex rounded-xl bg-[#115E59]/85 p-1 border border-white/25">
            <button
              type="button"
              onClick={() => {
                setActiveWorkspace('cad');
                triggerCue('click');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                activeWorkspace === 'cad'
                  ? 'bg-[#FEF08A] text-[#115E59] border border-[#FACC15] border-b-2 shadow-xs'
                  : 'text-teal-100 hover:text-white hover:bg-white/10'
              }`}
            >
              <Box className="w-3.5 h-3.5" aria-hidden="true" />
              {t.nav.cad}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveWorkspace('arena');
                triggerCue('click');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                activeWorkspace === 'arena'
                  ? 'bg-[#FEF08A] text-[#115E59] border border-[#FACC15] border-b-2 shadow-xs'
                  : 'text-teal-100 hover:text-white hover:bg-white/10'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
              {t.nav.arena}
            </button>
          </div>

          {/* Right: Accessibility & Language Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !visualFirstMode;
                toggleVisualFirstMode();
                if (next) setVisualPulseCount((prev) => prev + 1);
              }}
              aria-pressed={visualFirstMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border border-b-2 tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                visualFirstMode
                  ? 'bg-[#FACC15] text-[#115E59] border-[#CA8A04]'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/30'
              }`}
            >
              {visualFirstMode ? (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{t.accessibility.visualFirstOn}</span>
            </button>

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
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border border-b-2 tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                soundEnabled
                  ? 'bg-white/15 hover:bg-white/25 text-white border-white/30'
                  : 'bg-[#FB7185] text-white border-[#BE123C]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {soundEnabled ? t.accessibility.soundOn : t.accessibility.soundOff}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                toggleLocale();
                triggerCue('click');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-[#0F766E] border border-[#99F6E4] border-b-2 hover:bg-teal-50 cursor-pointer tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Globe className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
              <span>{t.accessibility.language}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Breathable Full-Screen Studio Workspace */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-5">
        {visualFirstMode && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#EDE9FE] border-2 border-[#7C3AED] text-[#4C1D95] text-xs font-bold shadow-sm"
          >
            <span className="inline-flex items-center gap-2.5">
              <span
                key={visualPulseCount}
                className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] animate-ping"
              />
              {t.accessibility.visualCueNotice}
            </span>
            <span className="font-code bg-white text-[#7C3AED] border border-[#C4B5FD] rounded-full px-2.5 py-0.5">
              #{visualPulseCount}
            </span>
          </div>
        )}

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Studio Pane: Robot Part Selector + Simulation Controls */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Hardware Workbench Card */}
            <section className="clay-card bg-[#E3F4F0] border-2 border-[#5EEAD4]/85 overflow-hidden flex flex-col">
              <div className="bg-[#CCFBF1] border-b-2 border-[#99F6E4] px-5 py-3 flex items-center justify-between gap-2 text-[#115E59]">
                <h2 className="font-display text-base font-bold tracking-tight">
                  {t.showcase.sectionPart}
                </h2>
                <span
                  className="text-xs font-bold px-3 py-0.5 rounded-full text-white shadow-xs whitespace-nowrap"
                  style={{ backgroundColor: activePartMeta.color }}
                >
                  {t.categories[activePartMeta.category]}
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Dynamic Category Part Tabs */}
                <div className="flex flex-wrap gap-2.5">
                  {SAMPLE_PARTS.map((part) => {
                    const isSelected = part.id === selectedPart;
                    const tabBevel = CATEGORY_BEVELS[part.category];
                    return (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() => {
                          setSelectedPart(part.id);
                          triggerCue('click');
                        }}
                        style={
                          isSelected
                            ? {
                                backgroundColor: part.color,
                                borderColor: tabBevel,
                                boxShadow: `0 6px 14px -4px ${part.color}55`,
                              }
                            : { borderColor: `${part.color}66` }
                        }
                        className={`flex-1 min-w-fit inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold whitespace-nowrap rounded-2xl border-2 border-b-[3px] cursor-pointer tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                          isSelected
                            ? 'text-white'
                            : 'bg-white text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: isSelected ? '#FFFFFF' : part.color,
                          }}
                        />
                        <span>{t.showcase.parts[part.id].tabLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Part Card with Dynamic Category Border & Soft Colored Glow */}
                <div
                  className="bg-white border-2 rounded-2xl overflow-hidden transition-all duration-200"
                  style={{
                    borderColor: activePartMeta.color,
                    boxShadow: `0 12px 26px -10px ${activePartMeta.color}4D`,
                  }}
                >
                  <div
                    className="h-2 w-full"
                    style={{ backgroundColor: activePartMeta.color }}
                  />
                  <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-4">
                    <div
                      className="p-3 rounded-2xl border-2 shrink-0"
                      style={{
                        backgroundColor: activePastel.bg,
                        borderColor: activePastel.border,
                      }}
                    >
                      <PartSchematic partId={selectedPart} color={activePartMeta.color} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          {activePartCopy.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 bg-[#DCFCE7] text-[#166534] border border-[#86EFAC] rounded-full px-3 py-0.5 text-xs font-bold shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          {t.showcase.installed}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-600">
                        {activePartCopy.subtitle}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {activePartCopy.specs.map((spec) => (
                          <span
                            key={spec}
                            style={{
                              backgroundColor: activePastel.bg,
                              borderColor: activePastel.border,
                              color: activePastel.text,
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border"
                          >
                            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{spec}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mounted Hardware Quick-Select Cards (Dynamic Category Borders) */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#115E59]/80">
                    {t.showcase.mountedHardware}
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {SAMPLE_PARTS.map((part) => {
                      const isSelected = part.id === selectedPart;
                      const pastel = CATEGORY_PASTELS[part.category];
                      return (
                        <button
                          key={part.id}
                          type="button"
                          onClick={() => {
                            setSelectedPart(part.id);
                            triggerCue('click');
                          }}
                          style={{
                            borderColor: part.color,
                            backgroundColor: isSelected ? pastel.bg : '#FFFFFF',
                            boxShadow: isSelected
                              ? `0 6px 14px -4px ${part.color}40`
                              : undefined,
                          }}
                          className="rounded-xl border-2 border-b-[3px] p-2.5 flex flex-col items-center gap-1.5 text-center cursor-pointer tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                        >
                          <PartSchematic
                            partId={part.id}
                            color={part.color}
                            sizeClass="w-8 h-8"
                          />
                          <span className="text-[11px] font-bold text-slate-900 whitespace-nowrap">
                            {t.showcase.parts[part.id].tabLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Tactile Simulation Control Deck */}
            <section className="clay-card bg-[#E3F4F0] border-2 border-[#5EEAD4]/85 overflow-hidden mt-auto">
              <div className="bg-[#CCFBF1] border-b-2 border-[#99F6E4] px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[#115E59]">
                <h2 className="font-display text-base font-bold tracking-tight">
                  {t.showcase.sectionSim}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="bg-[#FEF08A] text-[#854D0E] border border-[#FACC15] rounded-full px-3 py-0.5 text-xs font-code font-bold">
                    {t.showcase.tickLabel}: {tick}
                  </span>
                  <span className="bg-white text-[#0F766E] border border-[#5EEAD4] rounded-full px-3 py-0.5 text-xs font-code font-bold">
                    {t.showcase.lineLabel}: {activeLine}
                  </span>
                </div>
              </div>

              <div className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !isRunning;
                      setIsRunning(next);
                      triggerCue(next ? 'run' : 'click');
                    }}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold whitespace-nowrap rounded-2xl border-2 border-b-[3px] cursor-pointer tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
                      isRunning
                        ? 'bg-[#F97316] hover:bg-[#EA580C] text-white border-[#C2410C]'
                        : 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#166534]'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-4 h-4" aria-hidden="true" />
                        {t.showcase.pause}
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" aria-hidden="true" />
                        {t.showcase.run}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsRunning(false);
                      setTick((prev) => prev + 1);
                      triggerCue('step');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold whitespace-nowrap rounded-2xl bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#134E4A] border-2 border-[#F59E0B] border-b-[3px] cursor-pointer tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                  >
                    <StepForward className="w-4 h-4" aria-hidden="true" />
                    {t.showcase.step}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsRunning(false);
                      setTick(0);
                      triggerCue('click');
                    }}
                    aria-label={t.showcase.reset}
                    title={t.showcase.reset}
                    className="inline-flex items-center justify-center p-2.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-300 border-b-[3px] cursor-pointer tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5" role="group" aria-label={t.showcase.speed}>
                  {SIM_SPEEDS.map((spd) => {
                    const selected = speed === spd;
                    return (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => {
                          setSpeed(spd);
                          triggerCue('click');
                        }}
                        className={`px-3 py-2 text-xs font-code font-bold rounded-xl border-2 border-b-[3px] cursor-pointer tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                          selected
                            ? 'bg-[#0F766E] text-white border-[#115E59]'
                            : 'bg-white text-[#115E59] border-[#5EEAD4] hover:bg-[#F0FDFA]'
                        }`}
                      >
                        {spd}x
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* Right Studio Pane: Full-Height Code Editor IDE */}
          <section className="lg:col-span-7 clay-card bg-[#E3F4F0] border-2 border-[#5EEAD4]/85 overflow-hidden flex flex-col min-h-[520px]">
            {/* IDE Header Bar */}
            <div className="bg-[#CCFBF1] border-b-2 border-[#99F6E4] px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-[#115E59]">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-base font-bold tracking-tight">
                  {t.showcase.sectionCode}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-code font-bold bg-white text-[#0F766E] border border-[#5EEAD4] shadow-2xs">
                  <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.showcase.ideFileName}
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isRunning ? 'bg-[#16A34A] animate-pulse' : 'bg-[#F59E0B]'
                    }`}
                  />
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                {/* Blocks <-> Python Mode Switch */}
                <div className="inline-flex rounded-xl bg-[#99F6E4]/65 p-1 border border-[#5EEAD4]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditorMode('blocks');
                      triggerCue('click');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                      editorMode === 'blocks'
                        ? 'bg-[#0F766E] text-white shadow-xs'
                        : 'text-[#115E59] hover:bg-white/75'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.nav.blocks}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditorMode('python');
                      triggerCue('click');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                      editorMode === 'python'
                        ? 'bg-[#0F766E] text-white shadow-xs'
                        : 'text-[#115E59] hover:bg-white/75'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.nav.python}
                  </button>
                </div>

                {/* Integrated Light/Dark Code Editor Switcher (Sun / Moon) */}
                <button
                  type="button"
                  onClick={() => {
                    toggleCodeTheme();
                    triggerCue('click');
                  }}
                  aria-pressed={!isDarkCode}
                  aria-label={isDarkCode ? t.showcase.codeThemeLight : t.showcase.codeThemeDark}
                  title={isDarkCode ? t.showcase.codeThemeLight : t.showcase.codeThemeDark}
                  className={`relative inline-flex items-center w-14 h-9 rounded-xl p-1 cursor-pointer border-2 border-b-[3px] transition-colors duration-200 tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    isDarkCode
                      ? 'bg-[#163038] border-[#0D2127] text-amber-300'
                      : 'bg-[#FEF9C3] border-[#EAB308] text-amber-600'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shadow-xs transition-transform duration-200 ${
                      isDarkCode
                        ? 'translate-x-0 bg-[#0F766E] text-teal-100'
                        : 'translate-x-5 bg-white text-amber-500'
                    }`}
                  >
                    {isDarkCode ? (
                      <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>
              </div>
            </div>

            {/* Expanded IDE Canvas */}
            <div className="flex-1 p-5 flex flex-col">
              <div
                className={`flex-1 rounded-2xl p-5 transition-colors duration-200 flex flex-col justify-center ${
                  isDarkCode
                    ? 'bg-[#163038] border-2 border-[#0D2127] shadow-ide'
                    : 'bg-[#EDF4F6] border border-[#BFD6DC] shadow-inner'
                }`}
              >
                {editorMode === 'blocks' ? (
                  <div className="space-y-3">
                    {SAMPLE_PYTHON_BLOCKS.map((block) => {
                      const isActive = block.line === activeLine;
                      const blockColor = CATEGORY_COLORS[block.category];
                      return (
                        <button
                          key={block.id}
                          type="button"
                          onClick={() => {
                            setTick(block.line - 1);
                            triggerCue('step');
                          }}
                          style={{
                            marginLeft: `${block.indent * 20}px`,
                            backgroundColor: blockColor,
                            width: `calc(100% - ${block.indent * 20}px)`,
                          }}
                          className={`relative text-left text-white px-4 py-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer border-b-[3px] border-black/30 tactile-push active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                            isActive
                              ? isDarkCode
                                ? 'ring-2 ring-[#FACC15] ring-offset-2 ring-offset-[#163038] shadow-lg scale-[1.01]'
                                : 'ring-2 ring-slate-900 ring-offset-2 ring-offset-[#EDF4F6] shadow-lg scale-[1.01]'
                              : 'opacity-95'
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                isActive ? 'bg-[#FACC15]' : 'bg-white/80'
                              }`}
                            />
                            <code className="font-code text-sm font-semibold leading-7 truncate">
                              {block.code}
                            </code>
                          </span>
                          <span className="text-xs font-bold bg-black/25 px-3 py-1 rounded-full whitespace-nowrap shrink-0">
                            {t.categories[block.category]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="font-code text-sm leading-7 overflow-x-auto space-y-1.5">
                    {SAMPLE_PYTHON_BLOCKS.map((block) => {
                      const isActive = block.line === activeLine;
                      const activeRowBg = isDarkCode
                        ? 'bg-white/15 ring-1 ring-[#FACC15]/75'
                        : 'bg-teal-100/95 ring-1 ring-[#0F766E]/45';
                      return (
                        <button
                          key={block.id}
                          type="button"
                          onClick={() => {
                            setTick(block.line - 1);
                            triggerCue('step');
                          }}
                          className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-colors ${
                            isActive
                              ? activeRowBg
                              : isDarkCode
                                ? 'hover:bg-white/5'
                                : 'hover:bg-white/80'
                          }`}
                        >
                          <span
                            className={`w-5 text-right select-none shrink-0 font-semibold ${
                              isDarkCode ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            {block.line}
                          </span>
                          <span
                            className="w-1.5 h-5 rounded-full shrink-0"
                            style={{ backgroundColor: CATEGORY_COLORS[block.category] }}
                          />
                          <span style={{ paddingLeft: `${block.indent * 20}px` }}>
                            <SyntaxHighlightedLine
                              code={block.code}
                              darkSurface={isDarkCode}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* IDE Footer Status Bar */}
            <div className="bg-[#CCFBF1]/80 border-t border-[#99F6E4] px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#115E59]">
              <span className="inline-flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.showcase.ideRuntime}</span>
              </span>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#5EEAD4] font-code text-[11px]">
                  {isDarkCode ? t.showcase.codeThemeDark : t.showcase.codeThemeLight}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    isRunning
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#FEF08A] text-[#854D0E] border border-[#FACC15]'
                  }`}
                >
                  {isRunning ? t.showcase.activeCueExecuting : t.showcase.activeCuePaused}
                </span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
