import { useEffect, useState } from 'react';
import {
  Box,
  Check,
  Code2,
  Cpu,
  Eye,
  EyeOff,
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
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATEGORY_COLORS } from '../engine';
import { getTranslations, type Locale } from '../i18n';
import { useStudioStore } from '../store/studioStore';
import { playSynthCue } from '../utils/audioCue';
import {
  CATEGORY_BEVELS,
  CATEGORY_PASTELS,
  DESIGN_THEMES,
  SAMPLE_PARTS,
  SAMPLE_PYTHON_BLOCKS,
  SIM_SPEEDS,
  type DesignOptionId,
  type SamplePartId,
  type SimSpeed,
} from './themeConfigs';

interface DesignDirectionCardProps {
  optionId: DesignOptionId;
  locale?: Locale;
  onToggleLocale?: () => void;
}

function PartSchematic({ partId, color }: { partId: SamplePartId; color: string }) {
  if (partId === 'mecanum') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
        <rect
          x="10"
          y="8"
          width="44"
          height="48"
          rx="10"
          fill="#FFFFFF"
          stroke="#1E293B"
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
      <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
        <rect x="22" y="38" width="20" height="16" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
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
    <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" aria-hidden="true">
      <rect x="10" y="24" width="44" height="24" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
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
              className={darkSurface ? 'text-emerald-300' : 'text-[#047857] font-semibold'}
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

export function DesignDirectionCard({
  optionId,
  locale: controlledLocale,
  onToggleLocale,
}: DesignDirectionCardProps) {
  const theme = DESIGN_THEMES[optionId];
  const { codeTheme, toggleCodeTheme } = useStudioStore();
  const isDarkCode =
    optionId === 'cleanlab' ? codeTheme === 'dark' && false : codeTheme === 'dark';

  const [internalLocale, setInternalLocale] = useState<Locale>('en');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [visualFirstMode, setVisualFirstMode] = useState(false);
  const [workspace, setWorkspace] = useState<'cad' | 'arena'>('cad');
  const [selectedPart, setSelectedPart] = useState<SamplePartId>('mecanum');
  const [editorMode, setEditorMode] = useState<'blocks' | 'python'>('blocks');
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState<SimSpeed>(1);
  const [tick, setTick] = useState(0);
  const [visualPulseCount, setVisualPulseCount] = useState(0);

  const locale = controlledLocale ?? internalLocale;
  const t = getTranslations(locale);
  const optionCopy = t.showcase.options[optionId];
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

  const handleLocaleToggle = () => {
    if (onToggleLocale) {
      onToggleLocale();
    } else {
      setInternalLocale((prev) => (prev === 'en' ? 'vi' : 'en'));
    }
    triggerCue('click');
  };

  const activePartMeta =
    SAMPLE_PARTS.find((part) => part.id === selectedPart) ?? SAMPLE_PARTS[0];
  const activePartCopy = t.showcase.parts[selectedPart];
  const activePastel = CATEGORY_PASTELS[activePartMeta.category];

  return (
    <article data-testid={`design-card-${optionId}`} className={theme.cardShell}>
      {/* Direction Meta Header */}
      <div className={theme.metaBanner}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={theme.badgeStyle}>{optionCopy.badge}</span>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              {optionCopy.name}
            </h2>
            <span className={theme.subtitlePill}>{optionCopy.subtitle}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0" aria-label="Theme color swatches">
            {theme.paletteSwatches.map((hex) => (
              <span
                key={hex}
                title={hex}
                className="w-4 h-4 rounded-full border-2 border-white shadow-xs"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">{optionCopy.summary}</p>
        <div className="text-[11px] font-code font-medium text-slate-600">
          {theme.fontLabel}
        </div>
      </div>

      {/* 1. Saturated Colored Top Navigation Bar */}
      <div className={theme.topNavBar}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className={theme.topNavLogoBox}>
              <Cpu className="w-4 h-4" />
            </div>
            <div className={theme.topNavSwitcherWrap}>
              <button
                type="button"
                onClick={() => {
                  setWorkspace('cad');
                  triggerCue('click');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  workspace === 'cad' ? theme.topNavTabActive : theme.topNavTabInactive
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                {t.nav.cad}
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkspace('arena');
                  triggerCue('click');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  workspace === 'arena' ? theme.topNavTabActive : theme.topNavTabInactive
                }`}
              >
                <Grid2x2 className="w-3.5 h-3.5" />
                {t.nav.arena}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const next = !visualFirstMode;
                setVisualFirstMode(next);
                if (next) setVisualPulseCount((prev) => prev + 1);
              }}
              aria-pressed={visualFirstMode}
              title={t.accessibility.visualFirstOn}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                visualFirstMode ? theme.topNavVisualActive : theme.topNavActionBtn
              }`}
            >
              {visualFirstMode ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>{t.accessibility.visualFirstOn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playSynthCue('click', true, visualFirstMode);
              }}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? t.accessibility.soundOn : t.accessibility.soundOff}
              title={soundEnabled ? t.accessibility.soundOn : t.accessibility.soundOff}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                soundEnabled ? theme.topNavActionBtn : theme.topNavMuteActive
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleLocaleToggle}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${theme.topNavActionBtn}`}
            >
              <Globe className="w-3.5 h-3.5" />
              {t.accessibility.language}
            </button>
          </div>
        </div>
      </div>

      {/* Layered Interactive Studio Surface */}
      <div className={`${theme.surfaceClass} p-4 space-y-4 flex-1 flex flex-col`}>
        {visualFirstMode && (
          <div
            role="status"
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#EDE9FE] border-2 border-[#7C3AED] text-[#4C1D95] text-xs font-bold shadow-xs"
          >
            <span className="inline-flex items-center gap-2">
              <span
                key={visualPulseCount}
                className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] animate-ping"
              />
              {t.accessibility.visualCueNotice}
            </span>
            <span className="font-code bg-white text-[#7C3AED] border border-[#C4B5FD] rounded-full px-2 py-0.5">
              #{visualPulseCount}
            </span>
          </div>
        )}

        {/* 2. Hardware Part Selector Panel with Dynamic Category Accent */}
        <section className={theme.sectionPanel}>
          <div className={theme.sectionHeader}>
            <span className="text-xs font-bold uppercase tracking-wider">
              {t.showcase.sectionPart}
            </span>
            <span
              className="text-xs font-bold px-3 py-0.5 rounded-full text-white shadow-2xs whitespace-nowrap"
              style={{ backgroundColor: activePartMeta.color }}
            >
              {t.categories[activePartMeta.category]}
            </span>
          </div>

          <div className="p-3.5 space-y-3">
            {/* Flexible Part Selector Tabs — zero text truncation */}
            <div className="flex flex-wrap gap-2">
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
                          }
                        : undefined
                    }
                    className={`flex-1 min-w-fit inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      isSelected ? theme.partTabActive : theme.partTabInactive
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

            {/* Crisp Floating Part Card dynamically colored by active category */}
            <div
              className={theme.partCard}
              style={{ borderColor: activePartMeta.color }}
            >
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: activePartMeta.color }}
              />
              <div className="p-3.5 flex flex-col sm:flex-row items-start gap-3.5">
                <div
                  className="p-2.5 rounded-xl border-2 shrink-0"
                  style={{
                    backgroundColor: activePastel.bg,
                    borderColor: activePastel.border,
                  }}
                >
                  <PartSchematic partId={selectedPart} color={activePartMeta.color} />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {activePartCopy.name}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 shrink-0 ${theme.mountedBadge}`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {t.showcase.installed}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600">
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
                        className={`inline-flex items-center gap-1.5 ${theme.specBadge}`}
                      >
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>{spec}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Python Command Blocks & Code Well */}
        <section className={theme.sectionPanel}>
          <div className={theme.sectionHeader}>
            <span className="text-xs font-bold uppercase tracking-wider">
              {t.showcase.sectionCode}
            </span>
            <div className="flex items-center gap-2">
              <div className={theme.modeSwitchWrap}>
                <button
                  type="button"
                  onClick={() => {
                    setEditorMode('blocks');
                    triggerCue('click');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                    editorMode === 'blocks' ? theme.modeTabActive : theme.modeTabInactive
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {t.nav.blocks}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorMode('python');
                    triggerCue('click');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                    editorMode === 'python' ? theme.modeTabActive : theme.modeTabInactive
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  {t.nav.python}
                </button>
              </div>

              {/* Compact Tactile Code Editor Light/Dark Toggle */}
              <button
                type="button"
                onClick={() => {
                  toggleCodeTheme();
                  triggerCue('click');
                }}
                aria-pressed={!isDarkCode}
                aria-label={isDarkCode ? t.showcase.codeThemeLight : t.showcase.codeThemeDark}
                title={isDarkCode ? t.showcase.codeThemeLight : t.showcase.codeThemeDark}
                className={`relative inline-flex items-center w-14 h-8 rounded-xl p-1 cursor-pointer border-2 border-b-[3px] transition-colors duration-200 tactile-push focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  isDarkCode
                    ? 'bg-[#163038] border-[#0D2127] text-amber-300'
                    : 'bg-[#FEF9C3] border-[#EAB308] text-amber-600'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-lg flex items-center justify-center shadow-xs transition-transform duration-200 ${
                    isDarkCode
                      ? 'translate-x-0 bg-[#0F766E] text-teal-100'
                      : 'translate-x-6 bg-white text-amber-500'
                  }`}
                >
                  {isDarkCode ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" />
                  )}
                </span>
              </button>
            </div>
          </div>

          <div className="p-3.5">
            <div
              className={`rounded-[16px] p-3 transition-colors duration-200 ${
                isDarkCode
                  ? 'bg-[#163038] border-2 border-[#0D2127]'
                  : 'bg-[#EDF4F6] border border-[#BFD6DC]'
              }`}
            >
              {editorMode === 'blocks' ? (
                <div className="space-y-1.5">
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
                          marginLeft: `${block.indent * 12}px`,
                          backgroundColor: blockColor,
                          width: `calc(100% - ${block.indent * 12}px)`,
                        }}
                        className={`relative text-left text-white px-3 py-2 ${theme.blockRadius} flex items-center justify-between gap-2 cursor-pointer border-b-[3px] border-black/30 tactile-push focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                          isActive
                            ? isDarkCode
                              ? 'ring-2 ring-[#FACC15] ring-offset-1 ring-offset-[#163038] shadow-md scale-[1.01]'
                              : 'ring-2 ring-slate-900 ring-offset-1 ring-offset-[#EDF4F6] shadow-md scale-[1.01]'
                            : 'opacity-95'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              isActive ? 'bg-[#FACC15]' : 'bg-white/80'
                            }`}
                          />
                          <code className="font-code text-xs font-semibold truncate">
                            {block.code}
                          </code>
                        </span>
                        <span className="text-[11px] font-bold bg-black/25 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                          {t.categories[block.category]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="font-code text-xs leading-relaxed overflow-x-auto space-y-0.5">
                  {SAMPLE_PYTHON_BLOCKS.map((block) => {
                    const isActive = block.line === activeLine;
                    const activeRowBg = isDarkCode
                      ? 'bg-white/15 ring-1 ring-[#FACC15]/70'
                      : 'bg-teal-100/90 ring-1 ring-[#0F766E]/45';
                    return (
                      <button
                        key={block.id}
                        type="button"
                        onClick={() => {
                          setTick(block.line - 1);
                          triggerCue('step');
                        }}
                        className={`w-full text-left flex items-center gap-2 px-2 py-1 rounded-md cursor-pointer transition-colors ${
                          isActive
                            ? activeRowBg
                            : isDarkCode
                              ? 'hover:bg-white/5'
                              : 'hover:bg-white/75'
                        }`}
                      >
                        <span
                          className={`w-4 text-right select-none shrink-0 ${
                            isDarkCode ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          {block.line}
                        </span>
                        <span
                          className="w-1.5 h-4 rounded-full shrink-0"
                          style={{ backgroundColor: CATEGORY_COLORS[block.category] }}
                        />
                        <span style={{ paddingLeft: `${block.indent * 14}px` }}>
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
        </section>

        {/* 4. Tactile 3D Simulation Controls */}
        <section className={`${theme.sectionPanel} mt-auto`}>
          <div className={theme.sectionHeader}>
            <span className="text-xs font-bold uppercase tracking-wider">
              {t.showcase.sectionSim}
            </span>
            <div className="flex items-center gap-1.5">
              <span className={theme.telemetryPill}>
                {t.showcase.tickLabel}: {tick}
              </span>
              <span className={theme.telemetryPill}>
                {t.showcase.lineLabel}: {activeLine}
              </span>
            </div>
          </div>

          <div className="p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !isRunning;
                  setIsRunning(next);
                  triggerCue(next ? 'run' : 'click');
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
                  isRunning ? theme.pauseButton : theme.runButton
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    {t.showcase.pause}
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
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
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${theme.secondaryButton}`}
              >
                <StepForward className="w-3.5 h-3.5" />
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
                className={`inline-flex items-center justify-center p-2 text-xs font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${theme.secondaryButton}`}
              >
                <RotateCcw className="w-4 h-4" />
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
                    className={`px-3 py-1.5 text-xs font-code font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                      selected ? theme.speedActive : theme.speedInactive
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
    </article>
  );
}
