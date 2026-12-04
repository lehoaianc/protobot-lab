import {
  Box,
  Code2,
  Cpu,
  Eye,
  EyeOff,
  Globe,
  Grid2x2,
  Layers,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATEGORY_COLORS, ENGINE_MANIFEST, type CommandCategory } from './engine';
import { getTranslations } from './i18n';
import { useStudioStore } from './store/studioStore';

const CATEGORY_ORDER: readonly CommandCategory[] = [
  'movement',
  'manipulator',
  'sensor',
  'logic',
  'teleop',
];

export function App() {
  const {
    locale,
    soundEnabled,
    visualFirstMode,
    activeWorkspace,
    editorMode,
    toggleLocale,
    toggleSound,
    toggleVisualFirstMode,
    setActiveWorkspace,
    setEditorMode,
  } = useStudioStore();

  const t = getTranslations(locale);

  return (
    <div className="min-h-screen blueprint-grid text-slate-900 flex flex-col">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b-2 border-slate-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shadow-sm border-b-2 border-blue-800">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  {t.app.name}
                </h1>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200">
                  {t.app.phaseBadge}
                </span>
              </div>
              <p className="text-xs text-slate-600">{t.app.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setActiveWorkspace('cad')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  activeWorkspace === 'cad'
                    ? 'bg-white text-[#2563EB] shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                {t.nav.cad}
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkspace('arena')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  activeWorkspace === 'arena'
                    ? 'bg-white text-[#16A34A] shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Grid2x2 className="w-3.5 h-3.5" />
                {t.nav.arena}
              </button>
            </div>

            <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setEditorMode('blocks')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  editorMode === 'blocks'
                    ? 'bg-white text-[#D97706] shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {t.nav.blocks}
              </button>
              <button
                type="button"
                onClick={() => setEditorMode('python')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  editorMode === 'python'
                    ? 'bg-white text-[#7C3AED] shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                {t.nav.python}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleVisualFirstMode}
              aria-pressed={visualFirstMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                visualFirstMode
                  ? 'bg-purple-50 text-[#7C3AED] border-purple-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {visualFirstMode ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              {visualFirstMode
                ? t.accessibility.visualFirstOn
                : t.accessibility.visualFirstOff}
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  : 'bg-orange-50 text-[#F97316] border-orange-300'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              {soundEnabled ? t.accessibility.soundOn : t.accessibility.soundOff}
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
              {t.accessibility.language}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        {visualFirstMode && (
          <div
            role="status"
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-purple-50 border-2 border-[#7C3AED] text-purple-950 text-sm font-medium"
          >
            <Eye className="w-4 h-4 text-[#7C3AED] shrink-0" />
            <span>{t.accessibility.visualCueNotice}</span>
          </div>
        )}

        <section className="bg-white rounded-2xl border-2 border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">
              {t.modules.heading}
            </h2>
            <span className="text-xs font-mono text-slate-500">
              engine: {ENGINE_MANIFEST.subsystems.length} subsystems (pure TS)
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORY_ORDER.map((category) => (
              <span
                key={category}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-xs"
                style={{ backgroundColor: CATEGORY_COLORS[category] }}
              >
                <span className="w-2 h-2 rounded-full bg-white/80" />
                {t.categories[category]} ({CATEGORY_COLORS[category]})
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {[
              { path: 'src/engine/', label: t.modules.engine, color: CATEGORY_COLORS.logic },
              { path: 'src/cad/', label: t.modules.cad, color: CATEGORY_COLORS.movement },
              { path: 'src/arena/', label: t.modules.arena, color: CATEGORY_COLORS.teleop },
              { path: 'src/editor/', label: t.modules.editor, color: CATEGORY_COLORS.manipulator },
              { path: 'src/i18n/', label: t.modules.i18n, color: CATEGORY_COLORS.sensor },
              { path: 'src/utils/', label: t.modules.utils, color: CATEGORY_COLORS.movement },
            ].map((mod) => (
              <div
                key={mod.path}
                className="rounded-xl border border-slate-200 bg-[#F6F8FC] p-4 flex flex-col gap-1.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: mod.color }}
                  />
                  <code className="text-xs font-bold text-slate-900">
                    {mod.path}
                  </code>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {mod.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
