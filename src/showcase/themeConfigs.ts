import { CATEGORY_COLORS, type CommandCategory } from '../engine';

export type DesignOptionId = 'blueprint' | 'toybox' | 'cleanlab';
export type SamplePartId = 'mecanum' | 'claw' | 'lidar';
export type SimSpeed = 0.5 | 1 | 2;

export const APPROVED_DESIGN_ID: DesignOptionId = 'toybox';

export interface MagneticBlockItem {
  readonly id: string;
  readonly line: number;
  readonly indent: number;
  readonly category: CommandCategory;
  readonly code: string;
}

export const SAMPLE_PYTHON_BLOCKS: readonly MagneticBlockItem[] = [
  {
    id: 'b-teleop',
    line: 1,
    indent: 0,
    category: 'teleop',
    code: 'def on_teleop_tick():',
  },
  {
    id: 'b-sensor',
    line: 2,
    indent: 1,
    category: 'sensor',
    code: 'dist = lidar.distance_cm()',
  },
  {
    id: 'b-logic',
    line: 3,
    indent: 1,
    category: 'logic',
    code: 'if dist > 25:',
  },
  {
    id: 'b-move',
    line: 4,
    indent: 2,
    category: 'movement',
    code: 'drive.strafe(vx=0.8, vy=0.0)',
  },
  {
    id: 'b-manip',
    line: 5,
    indent: 2,
    category: 'manipulator',
    code: 'claw.set_angle(45)',
  },
] as const;

export interface SamplePartMeta {
  readonly id: SamplePartId;
  readonly category: CommandCategory;
  readonly color: string;
  readonly port: string;
}

export const SAMPLE_PARTS: readonly SamplePartMeta[] = [
  {
    id: 'mecanum',
    category: 'movement',
    color: CATEGORY_COLORS.movement,
    port: 'M1–M4',
  },
  {
    id: 'claw',
    category: 'manipulator',
    color: CATEGORY_COLORS.manipulator,
    port: 'S1',
  },
  {
    id: 'lidar',
    category: 'sensor',
    color: CATEGORY_COLORS.sensor,
    port: 'I2C-0',
  },
] as const;

export const SIM_SPEEDS: readonly SimSpeed[] = [0.5, 1, 2] as const;

export const CATEGORY_PASTELS: Record<
  CommandCategory,
  { readonly bg: string; readonly border: string; readonly text: string }
> = {
  movement: { bg: '#DBEAFE', border: '#93C5FD', text: '#1E40AF' },
  manipulator: { bg: '#FFEDD5', border: '#FDBA74', text: '#9A3412' },
  sensor: { bg: '#EDE9FE', border: '#C4B5FD', text: '#5B21B6' },
  logic: { bg: '#FEF3C7', border: '#FCD34D', text: '#92400E' },
  teleop: { bg: '#DCFCE7', border: '#86EFAC', text: '#166534' },
} as const;

export const CATEGORY_BEVELS: Record<CommandCategory, string> = {
  movement: '#1D4ED8',
  manipulator: '#C2410C',
  sensor: '#5B21B6',
  logic: '#B45309',
  teleop: '#15803D',
} as const;

export interface DesignThemeSpec {
  readonly id: DesignOptionId;
  readonly paletteSwatches: readonly string[];
  readonly fontLabel: string;
  readonly isDarkCodeWell: boolean;
  readonly useSemanticPartBorder: boolean;
  readonly cardShell: string;
  readonly metaBanner: string;
  readonly badgeStyle: string;
  readonly subtitlePill: string;
  readonly topNavBar: string;
  readonly topNavLogoBox: string;
  readonly topNavSwitcherWrap: string;
  readonly topNavTabActive: string;
  readonly topNavTabInactive: string;
  readonly topNavActionBtn: string;
  readonly topNavVisualActive: string;
  readonly topNavMuteActive: string;
  readonly surfaceClass: string;
  readonly sectionPanel: string;
  readonly sectionHeader: string;
  readonly partCard: string;
  readonly partTabActive: string;
  readonly partTabInactive: string;
  readonly specBadge: string;
  readonly mountedBadge: string;
  readonly codeWell: string;
  readonly modeSwitchWrap: string;
  readonly modeTabActive: string;
  readonly modeTabInactive: string;
  readonly blockRadius: string;
  readonly telemetryPill: string;
  readonly runButton: string;
  readonly pauseButton: string;
  readonly secondaryButton: string;
  readonly speedActive: string;
  readonly speedInactive: string;
}

export const DESIGN_THEMES: Record<DesignOptionId, DesignThemeSpec> = {
  blueprint: {
    id: 'blueprint',
    paletteSwatches: ['#1D4ED8', '#E6F0FD', '#F0F6FF', '#10B981', '#1E293B'],
    fontLabel: 'Plus Jakarta Sans + JetBrains Mono',
    isDarkCodeWell: true,
    useSemanticPartBorder: true,
    cardShell:
      'font-blueprint bg-[#F0F6FF] border-2 border-[#93C5FD] rounded-2xl shadow-[0_8px_0_0_rgba(29,78,216,0.18)] overflow-hidden flex flex-col',
    metaBanner: 'bg-[#DBEAFE] border-b border-[#93C5FD] px-4 py-3.5 space-y-2',
    badgeStyle:
      'bg-[#1D4ED8] text-white rounded-md px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider shadow-2xs',
    subtitlePill:
      'bg-white/90 text-[#1D4ED8] border border-[#93C5FD] rounded-full px-2 py-0.5 text-[10px] font-bold',
    topNavBar: 'bg-[#1D4ED8] text-white border-b-4 border-[#1E3A8A] px-3.5 py-2.5',
    topNavLogoBox:
      'w-7 h-7 rounded-lg bg-white text-[#1D4ED8] flex items-center justify-center border-b-2 border-blue-200 shadow-2xs',
    topNavSwitcherWrap:
      'inline-flex rounded-lg bg-[#1E3A8A]/65 p-0.5 border border-white/25',
    topNavTabActive: 'bg-white text-[#1D4ED8] shadow-xs',
    topNavTabInactive: 'text-blue-100 hover:text-white hover:bg-white/10',
    topNavActionBtn:
      'bg-white/15 hover:bg-white/25 text-white border border-white/30 border-b-2 rounded-lg tactile-push',
    topNavVisualActive:
      'bg-[#FACC15] text-slate-950 border border-[#EAB308] border-b-2 rounded-lg tactile-push',
    topNavMuteActive:
      'bg-[#F97316] text-white border border-[#C2410C] border-b-2 rounded-lg tactile-push',
    surfaceClass: 'surface-spike-cobalt',
    sectionPanel:
      'bg-[#F0F6FF] border-2 border-[#BFDBFE] rounded-xl overflow-hidden shadow-[0_3px_0_0_rgba(37,99,235,0.14)]',
    sectionHeader:
      'bg-[#DBEAFE] border-b border-[#BFDBFE] px-3.5 py-2 flex items-center justify-between gap-2 text-[#1E3A8A]',
    partCard:
      'bg-white border-2 rounded-xl overflow-hidden shadow-[0_3px_0_0_rgba(37,99,235,0.1)] transition-colors',
    partTabActive:
      'text-white border-2 border-b-4 rounded-xl tactile-push',
    partTabInactive:
      'bg-white text-[#1E3A8A] border-2 border-[#BFDBFE] border-b-4 hover:bg-[#EFF6FF] rounded-xl tactile-push',
    specBadge:
      'rounded-md px-2.5 py-1 text-xs font-semibold border',
    mountedBadge:
      'bg-[#D1FAE5] text-[#065F46] border border-[#6EE7B7] rounded-full px-2 py-0.5 text-[10px] font-bold',
    codeWell: 'bg-[#1E293B] border-2 border-[#0F172A] rounded-xl p-2.5',
    modeSwitchWrap:
      'inline-flex rounded-lg bg-[#BFDBFE]/70 p-0.5 border border-[#93C5FD]',
    modeTabActive: 'bg-[#1D4ED8] text-white shadow-2xs',
    modeTabInactive: 'text-[#1E3A8A] hover:bg-white/70',
    blockRadius: 'rounded-lg',
    telemetryPill:
      'bg-white text-[#1E3A8A] border border-[#93C5FD] rounded-md px-2 py-0.5 text-[11px] font-code font-bold',
    runButton:
      'bg-[#10B981] hover:bg-[#059669] text-white border-2 border-[#047857] border-b-4 rounded-xl tactile-push',
    pauseButton:
      'bg-[#F59E0B] hover:bg-[#D97706] text-slate-950 border-2 border-[#B45309] border-b-4 rounded-xl tactile-push',
    secondaryButton:
      'bg-white hover:bg-[#EFF6FF] text-[#1E3A8A] border-2 border-[#93C5FD] border-b-4 rounded-xl tactile-push',
    speedActive:
      'bg-[#1D4ED8] text-white border-2 border-[#1E3A8A] border-b-4 rounded-xl tactile-push',
    speedInactive:
      'bg-white text-[#1E3A8A] border-2 border-[#BFDBFE] border-b-4 hover:bg-[#EFF6FF] rounded-xl tactile-push',
  },
  toybox: {
    id: 'toybox',
    paletteSwatches: ['#0F766E', '#F4EFE6', '#E3F4F0', '#F97316', '#163038'],
    fontLabel: 'Baloo 2 + Quicksand + JetBrains Mono',
    isDarkCodeWell: true,
    useSemanticPartBorder: true,
    cardShell:
      'font-toybox bg-[#F4EFE6] border-2 border-[#0F766E]/35 rounded-[16px] shadow-[0_8px_0_0_rgba(15,118,110,0.2)] overflow-hidden flex flex-col',
    metaBanner: 'bg-[#E3F4F0] border-b-2 border-[#99F6E4] px-4 py-3.5 space-y-2',
    badgeStyle:
      'bg-[#16A34A] text-white rounded-full px-3 py-0.5 text-[11px] font-bold tracking-wide shadow-2xs',
    subtitlePill:
      'bg-[#FEF08A] text-[#854D0E] border border-[#FACC15] rounded-full px-2.5 py-0.5 text-[10px] font-bold',
    topNavBar: 'bg-[#0F766E] text-white border-b-4 border-[#115E59] px-4 py-3',
    topNavLogoBox:
      'w-8 h-8 rounded-xl bg-[#FACC15] text-[#115E59] flex items-center justify-center border-b-2 border-[#CA8A04] shadow-2xs',
    topNavSwitcherWrap:
      'inline-flex rounded-xl bg-[#115E59]/75 p-0.5 border border-white/25',
    topNavTabActive: 'bg-[#FEF08A] text-[#115E59] shadow-xs',
    topNavTabInactive: 'text-teal-100 hover:text-white hover:bg-white/10',
    topNavActionBtn:
      'bg-white/15 hover:bg-white/25 text-white border border-white/30 border-b-2 rounded-xl tactile-push',
    topNavVisualActive:
      'bg-[#FACC15] text-[#115E59] border border-[#CA8A04] border-b-2 rounded-xl tactile-push',
    topNavMuteActive:
      'bg-[#FB7185] text-white border border-[#BE123C] border-b-2 rounded-xl tactile-push',
    surfaceClass: 'surface-makecode-arcade',
    sectionPanel:
      'bg-[#E3F4F0] border-2 border-[#5EEAD4]/85 rounded-[16px] overflow-hidden shadow-[0_4px_0_0_rgba(15,118,110,0.14)]',
    sectionHeader:
      'bg-[#CCFBF1] border-b-2 border-[#99F6E4] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[#115E59]',
    partCard:
      'bg-white border-2 rounded-[16px] overflow-hidden shadow-[0_4px_0_0_rgba(15,23,42,0.08)] transition-colors',
    partTabActive:
      'text-white border-2 border-b-4 rounded-[14px] tactile-push',
    partTabInactive:
      'bg-white text-slate-800 border-2 border-slate-300 border-b-4 hover:bg-slate-50 rounded-[14px] tactile-push',
    specBadge:
      'rounded-full px-3 py-1 text-xs font-bold border',
    mountedBadge:
      'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC] rounded-full px-2.5 py-0.5 text-[11px] font-bold',
    codeWell: 'bg-[#163038] border-2 border-[#0D2127] rounded-[16px] p-3',
    modeSwitchWrap:
      'inline-flex rounded-xl bg-[#99F6E4]/65 p-0.5 border border-[#5EEAD4]',
    modeTabActive: 'bg-[#0F766E] text-white shadow-2xs',
    modeTabInactive: 'text-[#115E59] hover:bg-white/70',
    blockRadius: 'rounded-[12px]',
    telemetryPill:
      'bg-[#FEF08A] text-[#854D0E] border border-[#FACC15] rounded-full px-2.5 py-0.5 text-[11px] font-code font-bold',
    runButton:
      'bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#166534] border-b-4 rounded-[14px] tactile-push',
    pauseButton:
      'bg-[#F97316] hover:bg-[#EA580C] text-white border-2 border-[#C2410C] border-b-4 rounded-[14px] tactile-push',
    secondaryButton:
      'bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#134E4A] border-2 border-[#F59E0B] border-b-4 rounded-[14px] tactile-push',
    speedActive:
      'bg-[#0F766E] text-white border-2 border-[#115E59] border-b-4 rounded-xl tactile-push',
    speedInactive:
      'bg-white text-[#115E59] border-2 border-[#5EEAD4] border-b-4 hover:bg-[#F0FDFA] rounded-xl tactile-push',
  },
  cleanlab: {
    id: 'cleanlab',
    paletteSwatches: ['#253B80', '#DCEBFF', '#E9EFF7', '#2563EB', '#EEF2F9'],
    fontLabel: 'Be Vietnam Pro + JetBrains Mono',
    isDarkCodeWell: false,
    useSemanticPartBorder: true,
    cardShell:
      'font-lab bg-[#E9EFF7] border-2 border-[#94A3B8]/60 rounded-2xl shadow-[0_8px_24px_-4px_rgba(37,59,128,0.18)] overflow-hidden flex flex-col',
    metaBanner: 'bg-[#E9EFF7] border-b border-[#CBD5E1] px-4 py-3.5 space-y-2',
    badgeStyle:
      'bg-[#253B80] text-white rounded-md px-2.5 py-0.5 text-[11px] font-bold tracking-tight shadow-2xs',
    subtitlePill:
      'bg-white text-[#253B80] border border-[#BFD0E6] rounded-md px-2 py-0.5 text-[10px] font-semibold',
    topNavBar: 'bg-[#253B80] text-white border-b-4 border-[#182757] px-3.5 py-2.5',
    topNavLogoBox:
      'w-7 h-7 rounded-lg bg-[#38BDF8] text-[#0F172A] flex items-center justify-center border-b-2 border-[#0284C7] shadow-2xs',
    topNavSwitcherWrap:
      'inline-flex rounded-lg bg-[#182757]/80 p-0.5 border border-white/20',
    topNavTabActive: 'bg-white text-[#253B80] shadow-xs',
    topNavTabInactive: 'text-sky-100 hover:text-white hover:bg-white/10',
    topNavActionBtn:
      'bg-white/15 hover:bg-white/25 text-white border border-white/25 border-b-2 rounded-lg tactile-push',
    topNavVisualActive:
      'bg-[#38BDF8] text-[#0F172A] border border-[#0284C7] border-b-2 rounded-lg tactile-push',
    topNavMuteActive:
      'bg-[#F97316] text-white border border-[#C2410C] border-b-2 rounded-lg tactile-push',
    surfaceClass: 'surface-tinkercad-sky',
    sectionPanel:
      'bg-[#E9EFF7] border border-[#BFD0E6] rounded-xl overflow-hidden shadow-[0_2px_6px_rgba(37,59,128,0.08)]',
    sectionHeader:
      'bg-[#DCE7F7] border-b border-[#BFD0E6] px-3.5 py-2 flex items-center justify-between gap-2 text-[#1E3A8A]',
    partCard:
      'bg-white border-2 rounded-xl overflow-hidden shadow-[0_3px_10px_rgba(37,59,128,0.08)] transition-colors',
    partTabActive:
      'text-white border-2 border-b-4 rounded-lg tactile-push',
    partTabInactive:
      'bg-white text-[#253B80] border-2 border-[#BFD0E6] border-b-4 hover:bg-[#F8FAFC] rounded-lg tactile-push',
    specBadge:
      'rounded-md px-2.5 py-1 text-xs font-semibold border',
    mountedBadge:
      'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC] rounded-md px-2 py-0.5 text-[10px] font-bold',
    codeWell: 'bg-[#EEF2F9] border-2 border-[#CBD5E1] rounded-xl p-2.5',
    modeSwitchWrap:
      'inline-flex rounded-lg bg-[#CBD5E1]/70 p-0.5 border border-[#94A3B8]/60',
    modeTabActive: 'bg-[#253B80] text-white shadow-2xs',
    modeTabInactive: 'text-[#1E293B] hover:bg-white/70',
    blockRadius: 'rounded-lg',
    telemetryPill:
      'bg-white text-[#253B80] border border-[#BFD0E6] rounded-md px-2 py-0.5 text-[11px] font-code font-bold',
    runButton:
      'bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#166534] border-b-4 rounded-lg tactile-push',
    pauseButton:
      'bg-[#D97706] hover:bg-[#B45309] text-white border-2 border-[#92400E] border-b-4 rounded-lg tactile-push',
    secondaryButton:
      'bg-white hover:bg-[#F8FAFC] text-[#1E293B] border-2 border-[#94A3B8] border-b-4 rounded-lg tactile-push',
    speedActive:
      'bg-[#253B80] text-white border-2 border-[#182757] border-b-4 rounded-lg tactile-push',
    speedInactive:
      'bg-white text-[#253B80] border-2 border-[#BFD0E6] border-b-4 hover:bg-[#F8FAFC] rounded-lg tactile-push',
  },
};

export const DESIGN_OPTION_ORDER: readonly DesignOptionId[] = [
  'blueprint',
  'toybox',
  'cleanlab',
] as const;
