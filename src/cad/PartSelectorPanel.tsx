import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';
import { PART_SLOTS, partsInSlot, type PartId, type PartSlot } from '../engine';
import { getTranslations } from '../i18n';
import {
  SLOT_BEVELS,
  SLOT_COLORS,
  SLOT_PASTELS,
  useRobotStore,
} from '../store/robotStore';
import { useStudioStore } from '../store/studioStore';
import { playSynthCue } from '../utils/audioCue';
import { PartPreview3D } from './PartPreview3D';

interface PopoverState {
  readonly partId: PartId;
  readonly left: number;
  readonly top: number;
}

export function PartSelectorPanel() {
  const { locale, soundEnabled, visualFirstMode } = useStudioStore();
  const { config, setPart } = useRobotStore();
  const [activeSlot, setActiveSlot] = useState<PartSlot>('drivetrain');
  const [hoveredPartId, setHoveredPartId] = useState<PartId | null>(null);
  const [openPopover, setOpenPopover] = useState<PopoverState | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const t = getTranslations(locale);
  const activeColor = SLOT_COLORS[activeSlot];
  const activePastel = SLOT_PASTELS[activeSlot];
  const slotParts = partsInSlot(activeSlot);
  const selectedId = config[activeSlot];
  const isOptionalSlot = activeSlot === 'manipulator' || activeSlot === 'sensor';

  useEffect(() => {
    if (!openPopover) return;

    const handlePointerDown = (e: globalThis.MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (popoverRef.current?.contains(target)) return;
      if (target?.closest('[data-part-info-btn]')) return;
      setOpenPopover(null);
    };

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenPopover(null);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openPopover]);

  const handleSelectTab = (slot: PartSlot) => {
    setActiveSlot(slot);
    setHoveredPartId(null);
    setOpenPopover(null);
    playSynthCue('click', soundEnabled, visualFirstMode);
  };

  const handleTogglePopover = (
    e: MouseEvent<HTMLButtonElement>,
    partId: PartId
  ) => {
    e.stopPropagation();
    if (openPopover?.partId === partId) {
      setOpenPopover(null);
      return;
    }

    const cardEl = e.currentTarget.closest('[data-part-card]') as HTMLElement | null;
    const anchorRect = (cardEl ?? e.currentTarget).getBoundingClientRect();
    const popoverWidth = 248;
    const gap = 10;
    const left = Math.max(12, anchorRect.left - popoverWidth - gap);
    const top = Math.min(
      Math.max(72, anchorRect.top + 8),
      window.innerHeight - 104
    );

    setOpenPopover({ partId, left, top });
    playSynthCue('click', soundEnabled, visualFirstMode);
  };

  const handleCardKeyDown = (
    e: KeyboardEvent<HTMLDivElement>,
    slot: PartSlot,
    partId: PartId | null
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setPart(slot, partId);
    }
  };

  const openPopoverCopy = openPopover ? t.cad.partCards[openPopover.partId] : null;
  const openPopoverTitle = openPopover ? t.engine.parts[openPopover.partId] : null;

  return (
    <aside
      aria-label={t.cad.selectorTitle}
      className="bg-[#DDEBE7] border-[1.5px] border-[#A6C9C1] rounded-2xl shadow-[0_2px_4px_rgba(15,118,110,0.06),0_10px_24px_-10px_rgba(19,42,39,0.12)] flex flex-col lg:h-full overflow-hidden"
    >
      {/* Sticky Sage Header + Category Tabs (z-20 masks scrolled 3D previews cleanly) */}
      <div className="relative z-20 bg-[#CFE0DB] border-b border-[#A6C9C1]">
        <div className="px-4 sm:px-5 pt-3.5 pb-2.5 flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-extrabold tracking-tight text-[#132A27]">
            {t.cad.selectorTitle}
          </h2>
          <span
            className="text-xs font-bold px-2.5 py-1 rounded-lg text-white shadow-2xs whitespace-nowrap"
            style={{ backgroundColor: activeColor }}
          >
            {t.cad.slots[activeSlot]}
          </span>
        </div>

        {/* 4 Category Tabs with Mounted Part Sub-Label */}
        <div
          role="tablist"
          aria-label={t.cad.selectorTitle}
          className="px-4 sm:px-5 pb-3.5 grid grid-cols-2 gap-2"
        >
          {PART_SLOTS.map((slot) => {
            const isSelected = slot === activeSlot;
            const color = SLOT_COLORS[slot];
            const bevel = SLOT_BEVELS[slot];
            const mountedPartId = config[slot];
            const mountedLabel = mountedPartId
              ? t.engine.parts[mountedPartId]
              : t.cad.noneMounted;

            return (
              <button
                key={slot}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectTab(slot)}
                style={
                  isSelected
                    ? {
                        backgroundColor: color,
                        borderColor: bevel,
                        boxShadow: `0 6px 14px -6px ${color}80`,
                      }
                    : undefined
                }
                className={`hw-keycap text-left px-3 py-2 rounded-xl border border-b-[3px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  isSelected
                    ? 'text-white'
                    : 'bg-[#E8F1EE] hover:bg-[#F6FAF8] text-[#132A27] border-[#B4D0C9] border-b-[#97BCB3]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: isSelected ? '#FFFFFF' : color }}
                    aria-hidden="true"
                  />
                  <span className="font-heading text-[13px] font-extrabold leading-tight truncate">
                    {t.cad.slots[slot]}
                  </span>
                </div>
                <span
                  className={`block text-[11px] font-semibold truncate mt-0.5 pl-3.5 ${
                    isSelected ? 'text-white/90' : 'text-[#3F5B56]'
                  }`}
                >
                  {mountedLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Roomy Scrollable Part Cards */}
      <div
        onScroll={() => {
          if (openPopover) setOpenPopover(null);
        }}
        className="flex-1 overflow-y-auto hw-scrollbar p-4 space-y-3 bg-[#DDEBE7]"
      >
        {slotParts.map((part) => {
          const isMounted = selectedId === part.id;
          const isInfoOpen = openPopover?.partId === part.id;
          const cardCopy = t.cad.partCards[part.id];
          const partName = t.engine.parts[part.id];

          return (
            <div
              key={part.id}
              data-part-card
              role="button"
              tabIndex={0}
              aria-pressed={isMounted}
              onClick={() => setPart(activeSlot, part.id as PartId)}
              onKeyDown={(e) => handleCardKeyDown(e, activeSlot, part.id as PartId)}
              onMouseEnter={() => setHoveredPartId(part.id)}
              onMouseLeave={() => setHoveredPartId((cur) => (cur === part.id ? null : cur))}
              style={
                isMounted
                  ? {
                      borderColor: activeColor,
                      boxShadow: `0 8px 20px -10px ${activeColor}66`,
                    }
                  : undefined
              }
              className={`relative w-full text-left rounded-2xl overflow-hidden cursor-pointer transition-[transform,box-shadow,border-color,background-color] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                isMounted
                  ? 'bg-[#F6FAF8] border-2 border-b-[4px] hover:shadow-[0_12px_24px_-10px_rgba(19,42,39,0.20)]'
                  : 'bg-[#F6FAF8] hover:bg-white border border-[#C4DCD6] border-b-[3px] border-b-[#A6C9C1] hover:border-[#0F766E]/55 hover:shadow-[0_8px_18px_-8px_rgba(15,118,110,0.16)]'
              }`}
            >
              {/* Category Left Indicator Bar when Selected */}
              {isMounted && (
                <span
                  className="absolute inset-y-0 left-0 w-[3.5px]"
                  style={{ backgroundColor: activeColor }}
                  aria-hidden="true"
                />
              )}

              <div
                className="p-3.5 pl-4 flex items-center gap-3.5"
                style={
                  isMounted
                    ? {
                        background: `linear-gradient(180deg, ${activePastel.bg} 0%, #F6FAF8 65%)`,
                      }
                    : undefined
                }
              >
                {/* Live 72x72 Rotating 3D Preview Stage */}
                <PartPreview3D
                  partId={part.id}
                  hovered={hoveredPartId === part.id}
                  accentColor={activeColor}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    {/* Part Name + Crisp Brand-Teal (!) Info Button */}
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h3 className="font-heading text-[15px] sm:text-base font-extrabold text-[#132A27] leading-snug truncate">
                        {partName}
                      </h3>
                      <button
                        type="button"
                        data-part-info-btn
                        aria-label={`${t.cad.partInfoLabel}: ${partName}`}
                        aria-expanded={isInfoOpen}
                        onClick={(e) => handleTogglePopover(e, part.id)}
                        className={`w-5 h-5 shrink-0 rounded-full border font-code text-[11px] font-extrabold inline-flex items-center justify-center cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                          isInfoOpen
                            ? 'bg-[#0F766E] text-white border-[#0F766E] ring-2 ring-[#0F766E]/25'
                            : 'bg-[#E3F3F0] border-[#8FC7BE] text-[#0F766E] hover:bg-[#0F766E] hover:text-white hover:border-[#0F766E]'
                        }`}
                      >
                        !
                      </button>
                    </div>

                    {/* Show ONLY Verified Emerald Mounted Pill on Active Card */}
                    {isMounted && (
                      <span className="inline-flex items-center gap-1 bg-[#16A34A] text-white rounded-full px-2.5 py-0.5 text-xs font-bold shrink-0 shadow-2xs">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        {t.cad.mounted}
                      </span>
                    )}
                  </div>

                  <p className="text-[13px] font-medium text-[#3F5B56] leading-snug mt-1">
                    {cardCopy.subtitle}
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        {/* Optional Unmount Card for Manipulator & Sensor */}
        {isOptionalSlot && (
          <div
            role="button"
            tabIndex={0}
            aria-pressed={selectedId === null}
            onClick={() => setPart(activeSlot, null)}
            onKeyDown={(e) => handleCardKeyDown(e, activeSlot, null)}
            style={
              selectedId === null
                ? {
                    borderColor: activeColor,
                    boxShadow: `0 8px 20px -10px ${activeColor}55`,
                  }
                : undefined
            }
            className={`relative w-full text-left rounded-2xl overflow-hidden cursor-pointer transition-[transform,box-shadow,border-color,background-color] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
              selectedId === null
                ? 'bg-[#F6FAF8] border-2 border-dashed border-b-[4px] hover:shadow-[0_12px_24px_-10px_rgba(19,42,39,0.18)]'
                : 'bg-[#E8F1EE] hover:bg-[#F6FAF8] border border-dashed border-[#B4D0C9] border-b-[3px] hover:border-[#0F766E]/55 hover:shadow-[0_8px_18px_-8px_rgba(15,118,110,0.14)]'
            }`}
          >
            {selectedId === null && (
              <span
                className="absolute inset-y-0 left-0 w-[3.5px]"
                style={{ backgroundColor: activeColor }}
                aria-hidden="true"
              />
            )}

            <div className="p-3.5 pl-4 flex items-center gap-3.5">
              <PartPreview3D
                partId="none"
                hovered={false}
                accentColor={activeColor}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-[15px] font-extrabold text-[#132A27]">
                    {activeSlot === 'manipulator'
                      ? t.cad.noneManipulator
                      : t.cad.noneSensor}
                  </span>
                  {selectedId === null && (
                    <span className="inline-flex items-center gap-1 bg-[#16A34A] text-white rounded-full px-2.5 py-0.5 text-xs font-bold shrink-0">
                      <Check className="w-3 h-3" aria-hidden="true" />
                      {t.cad.mounted}
                    </span>
                  )}
                </div>
                <p className="text-[13px] font-medium text-[#3F5B56] leading-snug mt-0.5">
                  {activeSlot === 'manipulator'
                    ? t.cad.noneManipulatorSub
                    : t.cad.noneSensorSub}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Slim Bottom Mask Lip (z-20 clips scrolled 3D previews cleanly) */}
      <div className="h-3 shrink-0 relative z-20 bg-[#DDEBE7] border-t border-[#B4D0C9]" />

      {/* Pros & Cons Floating Info Popover (Portal anchored to left of card) */}
      {openPopover &&
        openPopoverCopy &&
        openPopoverTitle &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={openPopoverTitle}
            style={{
              position: 'fixed',
              left: openPopover.left,
              top: openPopover.top,
              width: 248,
              zIndex: 50,
            }}
            className="rounded-xl overflow-hidden bg-[#F6FAF8] border-[1.5px] border-[#A6C9C1] shadow-[0_14px_32px_-8px_rgba(15,118,110,0.22),inset_0_1px_0_rgba(255,255,255,0.85)] text-left"
          >
            <div className="h-[2px] w-full bg-[#0F766E]" aria-hidden="true" />
            <div className="p-3">
              <div className="font-heading text-xs font-extrabold text-[#132A27] pb-1.5 mb-1.5 border-b border-[#C4DCD6]">
                {openPopoverTitle}
              </div>
              <ul className="space-y-1 text-xs leading-snug">
                <li className="flex items-start gap-1.5 text-[#132A27]">
                  <span className="font-bold text-[#16A34A]" aria-hidden="true">
                    •
                  </span>
                  <span>
                    <strong className="font-bold text-[#16A34A]">
                      {t.cad.proLabel}:
                    </strong>{' '}
                    {openPopoverCopy.pro}
                  </span>
                </li>
                <li className="flex items-start gap-1.5 text-[#132A27]">
                  <span className="font-bold text-[#EA580C]" aria-hidden="true">
                    •
                  </span>
                  <span>
                    <strong className="font-bold text-[#EA580C]">
                      {t.cad.conLabel}:
                    </strong>{' '}
                    {openPopoverCopy.con}
                  </span>
                </li>
              </ul>
            </div>
          </div>,
          document.body
        )}
    </aside>
  );
}
