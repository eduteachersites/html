import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  ChevronUp,
  ChevronDown,
  Copy,
  Trash2,
  Settings,
  GripVertical,
  Plus,
  Bold,
  Italic,
  Link,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Palette,
  ClipboardCopy,
} from "lucide-react";
import { BlockInstance } from "@/types/builder";
import { BlockRenderer } from "./BlockRenderer";
import { getBlockDefinition } from "@/data/blocks";

const FONTS = [
  "Arial",
  "Calibri",
  "Verdana",
  "Raleway",
  "Inter",
  "Roboto",
  "sans-serif",
  "Montserrat",
  "Georgia",
  "Times New Roman",
];

const FONT_LABELS: Record<string, string> = {
  "Arial": "Arial",
  "Calibri": "Calibri",
  "Verdana": "Verdana",
  "Raleway": "Raleway",
  "Inter": "Inter",
  "Roboto": "Roboto",
  "sans-serif": "Sans",
  "Montserrat": "Montserrat",
  "Georgia": "Georgia",
  "Times New Roman": "Times",
};

// Rich text floating toolbar
const RichTextToolbar: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showFontPicker, setShowFontPicker] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const toolbarRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const checkSelection = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.toString().trim() === "") {
      // Don't hide if the link input is open (user is typing in it)
      if (!showLinkInput) {
        setVisible(false);
        setShowColorPicker(false);
        setShowFontPicker(false);
      }
      return;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0) { setVisible(false); return; }
    setPos({
      top: rect.top + window.scrollY - 48,
      left: rect.left + window.scrollX + rect.width / 2,
    });
    setVisible(true);
  }, [showLinkInput]);

  useEffect(() => {
    document.addEventListener("selectionchange", checkSelection);
    document.addEventListener("mouseup", checkSelection);
    return () => {
      document.removeEventListener("selectionchange", checkSelection);
      document.removeEventListener("mouseup", checkSelection);
    };
  }, [checkSelection]);

  const exec = (cmd: string, value?: string) => {
    restoreSelection();
    document.execCommand(cmd, false, value);
    setShowColorPicker(false);
    setShowFontPicker(false);
    setShowLinkInput(false);
  };

  const applyLink = () => {
    restoreSelection();
    document.execCommand("createLink", false, linkUrl);
    setShowLinkInput(false);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      ref={toolbarRef}
      style={{ position: "fixed", top: pos.top, left: pos.left, transform: "translateX(-50%)", zIndex: 9999 }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="flex items-center gap-0.5 bg-[#111318] border border-slate-700 rounded-lg px-1.5 py-1 shadow-2xl">
        {/* Font picker */}
        <div className="relative">
          <button
            className="px-2 py-1 text-xs text-slate-300 hover:text-white hover:bg-slate-700 rounded transition-colors"
            title="Font"
            onMouseDown={(e) => { e.preventDefault(); setShowFontPicker(!showFontPicker); setShowColorPicker(false); setShowLinkInput(false); }}
          >
            Font ▾
          </button>
          {showFontPicker && (
            <div className="absolute top-full left-0 mt-1 bg-[#1A1D24] border border-slate-700 rounded-lg shadow-2xl py-1 w-36 z-50">
              {FONTS.map((font) => (
                <button
                  key={font}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                  style={{ fontFamily: font }}
                  onMouseDown={(e) => { e.preventDefault(); exec("fontName", font); setShowFontPicker(false); }}
                >
                  {FONT_LABELS[font] || font}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-px h-4 bg-slate-700 mx-0.5" />

        <RichBtn icon={<Bold size={12} />} label="Bold" onMouseDown={(e) => { e.preventDefault(); exec("bold"); }} />
        <RichBtn icon={<Italic size={12} />} label="Italic" onMouseDown={(e) => { e.preventDefault(); exec("italic"); }} />

        <div className="w-px h-4 bg-slate-700 mx-0.5" />

        <RichBtn icon={<AlignLeft size={12} />} label="Align Left" onMouseDown={(e) => { e.preventDefault(); exec("justifyLeft"); }} />
        <RichBtn icon={<AlignCenter size={12} />} label="Align Center" onMouseDown={(e) => { e.preventDefault(); exec("justifyCenter"); }} />
        <RichBtn icon={<AlignRight size={12} />} label="Align Right" onMouseDown={(e) => { e.preventDefault(); exec("justifyRight"); }} />

        <div className="w-px h-4 bg-slate-700 mx-0.5" />

        {/* Link */}
        <div className="relative">
          <RichBtn icon={<Link size={12} />} label="Link" onMouseDown={(e) => { e.preventDefault(); saveSelection(); setShowLinkInput(!showLinkInput); setShowColorPicker(false); setShowFontPicker(false); }} />
          {showLinkInput && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 bg-[#1A1D24] border border-slate-700 rounded-lg shadow-2xl p-2 flex gap-1 z-50 w-56">
              <input
                autoFocus
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") applyLink(); if (e.key === "Escape") setShowLinkInput(false); }}
                className="flex-1 bg-[#111318] border border-slate-600 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#00D4AA]"
                placeholder="https://"
              />
              <button onMouseDown={(e) => { e.preventDefault(); applyLink(); }} className="px-2 py-1 bg-[#00D4AA] text-[#111318] rounded text-xs font-bold">OK</button>
            </div>
          )}
        </div>

        {/* Color */}
        <div className="relative">
          <RichBtn icon={<Palette size={12} />} label="Text Color" onMouseDown={(e) => { e.preventDefault(); setShowColorPicker(!showColorPicker); setShowFontPicker(false); setShowLinkInput(false); }} />
          {showColorPicker && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 bg-[#1A1D24] border border-slate-700 rounded-lg shadow-2xl p-2 z-50">
              <div className="grid grid-cols-6 gap-1 mb-2">
                {["#000000","#ffffff","#ef4444","#f97316","#eab308","#22c55e","#3b82f6","#8b5cf6","#ec4899","#00D4AA","#F5A623","#6b7280"].map((color) => (
                  <button
                    key={color}
                    onMouseDown={(e) => { e.preventDefault(); exec("foreColor", color); setShowColorPicker(false); }}
                    style={{ background: color, width: 20, height: 20, borderRadius: 4, border: "1px solid rgba(255,255,255,0.2)" }}
                  />
                ))}
              </div>
              <input
                type="color"
                defaultValue="#ffffff"
                onChange={(e) => exec("foreColor", e.target.value)}
                className="w-full h-6 rounded cursor-pointer border-0"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface RichBtnProps {
  icon: React.ReactNode;
  label: string;
  onMouseDown: (e: React.MouseEvent) => void;
}
const RichBtn: React.FC<RichBtnProps> = ({ icon, label, onMouseDown }) => (
  <button
    title={label}
    onMouseDown={onMouseDown}
    className="w-6 h-6 flex items-center justify-center rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
  >
    {icon}
  </button>
);

interface SideBtnProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  color?: "red" | "teal" | "default";
}

const SideBtn: React.FC<SideBtnProps> = ({ icon, label, onClick, disabled, color = "default" }) => {
  const colorCls =
    color === "red"
      ? "text-white hover:text-white hover:bg-red-500 bg-red-600 border-red-700"
      : color === "teal"
      ? "text-[#111318] hover:text-white hover:bg-[#00D4AA] bg-[#00D4AA] border-[#00B894]"
      : "text-white hover:text-[#111318] hover:bg-white bg-[#00B894] border-[#00D4AA]";
  return (
    <button
      title={label}
      disabled={disabled}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className={`w-8 h-8 flex items-center justify-center rounded border-2 transition-colors shadow-lg disabled:opacity-30 disabled:cursor-not-allowed ${colorCls}`}
    >
      {icon}
    </button>
  );
};

interface BlockControlsProps {
  blockRef: React.RefObject<HTMLDivElement>;
  isSelected: boolean;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onCopyToPage: () => void;
}

// Threshold: 5 buttons × 32px + 4 gaps × 4px = 176px. Add breathing room → 200px.
const VERTICAL_THRESHOLD = 200;

const BlockControls: React.FC<BlockControlsProps> = ({
  blockRef,
  isSelected,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  onCopyToPage,
}) => {
  const [isShort, setIsShort] = useState(false);

  useEffect(() => {
    const el = blockRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setIsShort(entry.contentRect.height < VERTICAL_THRESHOLD);
    });
    ro.observe(el);
    setIsShort(el.getBoundingClientRect().height < VERTICAL_THRESHOLD);
    return () => ro.disconnect();
  }, [blockRef]);

  const positionCls = isShort
    ? "top-2 left-2 flex-row"
    : "top-1/2 -translate-y-1/2 left-2 flex-col";

  return (
    <div
      className={`absolute z-50 flex gap-1 transition-opacity ${positionCls} ${
        isSelected ? "opacity-100" : "opacity-40 group-hover:opacity-100"
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      <SideBtn icon={<ChevronUp size={15} />} label="Move Up" onClick={onMoveUp} disabled={isFirst} />
      <SideBtn icon={<ChevronDown size={15} />} label="Move Down" onClick={onMoveDown} disabled={isLast} />
      <SideBtn icon={<Copy size={15} />} label="Duplicate" onClick={onDuplicate} />
      <SideBtn icon={<ClipboardCopy size={15} />} label="Copy to another page" onClick={onCopyToPage} color="teal" />
      <SideBtn icon={<Trash2 size={15} />} label="Delete" onClick={onDelete} color="red" />
    </div>
  );
};

interface BlockRowProps {
  block: BlockInstance;
  index: number;
  totalBlocks: number;
  selectedBlockId: string | null;
  draggingBlockId: string | null;
  pages: { id: string; name: string; slug: string }[];
  onSelectBlock: (id: string) => void;
  onMoveBlock: (id: string, direction: "up" | "down") => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onEditBlock: (id: string) => void;
  onCopyToPage: (id: string) => void;
  onNavigateToPage?: (pageId: string) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
  onAddBlockAt: (index: number) => void;
  draggingOverIndex: number | null;
  dropTargetIndex: number | null;
  onDropZoneDragOver: (e: React.DragEvent, index: number) => void;
  onDropZoneDragLeave: (e: React.DragEvent) => void;
  onDropZoneDrop: (e: React.DragEvent, index: number) => void;
}

const BlockRow: React.FC<BlockRowProps> = ({
  block,
  index,
  totalBlocks,
  selectedBlockId,
  draggingBlockId,
  pages,
  onSelectBlock,
  onMoveBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onEditBlock,
  onCopyToPage,
  onNavigateToPage,
  onDragStart,
  onDragEnd,
  onAddBlockAt,
  draggingOverIndex,
  dropTargetIndex,
  onDropZoneDragOver,
  onDropZoneDragLeave,
  onDropZoneDrop,
}) => {
  const def = getBlockDefinition(block.type);
  const isSelected = selectedBlockId === block.id;
  const blockRef = useRef<HTMLDivElement>(null);

  return (
    <React.Fragment>
      <div
        id={`block-${block.id}`}
        ref={blockRef}
        className={`relative group transition-all border-b-2 border-[#22c55e]/60 ${
          isSelected
            ? "ring-2 ring-[#00D4AA] ring-inset"
            : "hover:ring-1 hover:ring-[#00D4AA]/50 hover:ring-inset"
        } ${draggingBlockId === block.id ? "opacity-40" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          onSelectBlock(block.id);
        }}
        draggable
        onDragStart={(e) => onDragStart(e, block.id)}
        onDragEnd={onDragEnd}
      >
        {/* LEFT side block controls — auto-switches vertical↔horizontal for short blocks */}
        <BlockControls
          blockRef={blockRef}
          isSelected={isSelected}
          isFirst={index === 0}
          isLast={index === totalBlocks - 1}
          onMoveUp={() => onMoveBlock(block.id, "up")}
          onMoveDown={() => onMoveBlock(block.id, "down")}
          onDuplicate={() => onDuplicateBlock(block.id)}
          onDelete={() => onDeleteBlock(block.id)}
          onCopyToPage={() => onCopyToPage(block.id)}
        />

        {/* Block type label + edit button (top right) */}
        <div
          className={`absolute top-0 right-0 z-50 flex items-center gap-1 transition-opacity ${
            isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={`text-[10px] font-bold px-2 py-0.5 ${
            isSelected ? "bg-[#00D4AA] text-[#111318]" : "bg-slate-800 text-slate-300"
          }`}>
            {def?.name || block.type}
          </div>
          <button
            title="Edit block"
            onClick={() => onEditBlock(block.id)}
            className="w-6 h-6 flex items-center justify-center bg-[#111318] text-[#00D4AA] hover:bg-[#00D4AA] hover:text-[#111318] transition-colors"
          >
            <Settings size={11} />
          </button>
        </div>

        {/* Block content */}
        <div
          className="select-text"
          onClick={(e) => {
            const target = e.target as HTMLElement;
            const anchor = target.closest("a");
            if (anchor && onNavigateToPage && pages.length > 0) {
              const href = anchor.getAttribute("href") || "";
              const matchedPage = pages.find((pg) => {
                const pageHref = pg.slug === "index" ? "index.html" : `${pg.slug}.html`;
                return href === pageHref || href === pg.slug || href === `/${pg.slug}`;
              });
              if (matchedPage) {
                e.preventDefault();
                e.stopPropagation();
                onNavigateToPage(matchedPage.id);
                return;
              }
            }
          }}
        >
          <BlockRenderer block={block} />
        </div>
      </div>

      {/* Drop zone + Add button after each block */}
      <div className="relative group/addzone">
        <DropZone
          index={index + 1}
          isActive={
            draggingOverIndex === index + 1 ||
            dropTargetIndex === index + 1
          }
          onDragOver={(e) => onDropZoneDragOver(e, index + 1)}
          onDragLeave={onDropZoneDragLeave}
          onDrop={(e) => onDropZoneDrop(e, index + 1)}
        />
        <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 top-1/2 z-10 opacity-0 group-hover/addzone:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onAddBlockAt(index + 1); }}
            className="w-7 h-7 rounded-full bg-[#00D4AA] text-[#111318] flex items-center justify-center hover:scale-110 transition-transform shadow-lg border-2 border-white"
            title="Add block here"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>
    </React.Fragment>
  );
};

interface CanvasProps {
  blocks: BlockInstance[];
  selectedBlockId: string | null;
  draggingOverIndex: number | null;
  zoom: number;
  viewMode?: "desktop" | "tablet" | "tablet-landscape" | "phone" | "phone-landscape";
  theme?: "dark" | "light";
  pages?: { id: string; name: string; slug: string }[];
  onSelectBlock: (id: string) => void;
  onMoveBlock: (id: string, direction: "up" | "down") => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onEditBlock: (id: string) => void;
  onCopyToPage: (id: string) => void;
  onDragOver: (index: number) => void;
  onDragLeave: () => void;
  onDrop: (index: number) => void;
  onCanvasClick: () => void;
  onBlockDragStart: (blockId: string) => void;
  onBlockDrop: (toIndex: number) => void;
  onAddBlockAt: (index: number) => void;
  onNavigateToPage?: (pageId: string) => void;
}

export const Canvas: React.FC<CanvasProps> = ({
  blocks,
  selectedBlockId,
  draggingOverIndex,
  zoom,
  viewMode = "desktop",
  theme = "dark",
  pages = [],
  onSelectBlock,
  onMoveBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onEditBlock,
  onCopyToPage,
  onDragOver,
  onDragLeave,
  onDrop,
  onCanvasClick,
  onBlockDragStart,
  onBlockDrop,
  onAddBlockAt,
  onNavigateToPage,
}) => {
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  const handleBlockDragStart = (e: React.DragEvent, blockId: string) => {
    e.stopPropagation();
    setDraggingBlockId(blockId);
    onBlockDragStart(blockId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDropZoneDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggingBlockId) {
      setDropTargetIndex(index);
    } else {
      onDragOver(index);
    }
  };

  const handleDropZoneDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggingBlockId) {
      setDraggingBlockId(null);
      setDropTargetIndex(null);
      onBlockDrop(index);
    } else {
      onDrop(index);
    }
  };

  const handleDropZoneDragLeave = (e: React.DragEvent) => {
    e.stopPropagation();
    if (draggingBlockId) {
      setDropTargetIndex(null);
    } else {
      onDragLeave();
    }
  };

  const isEmpty = blocks.length === 0;

  const viewWidth = viewMode === "phone" ? 375 : viewMode === "phone-landscape" ? 667 : viewMode === "tablet" ? 768 : viewMode === "tablet-landscape" ? 1024 : 1100;
  const viewLabel = viewMode === "phone" ? "📱 Phone" : viewMode === "phone-landscape" ? "📱 Phone Landscape" : viewMode === "tablet" ? "📲 Tablet" : viewMode === "tablet-landscape" ? "📲 Tablet Landscape" : "🖥️ Desktop";

  return (
    <div
      className="flex-1 overflow-auto relative"
      style={{
        background: theme === "light" ? "#e8eaf0" : "#111318",
        backgroundImage: theme === "light"
          ? "radial-gradient(circle, #c8cbd5 1px, transparent 1px)"
          : "radial-gradient(circle, #2a2f3d 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
      onClick={onCanvasClick}
    >
      {/* Rich Text Toolbar — floats globally */}
      <RichTextToolbar />

      <div
        style={{
          transform: `scale(${zoom / 100})`,
          transformOrigin: "top center",
          transition: "transform 0.2s ease",
          minHeight: "100%",
        }}
      >
        {/* View mode label */}
        <div className="flex justify-center pt-3 pb-0">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 text-xs text-slate-400 font-medium">
            <span>{viewMode === "phone" ? "📱" : viewMode === "phone-landscape" ? "📱" : viewMode === "tablet" ? "📲" : viewMode === "tablet-landscape" ? "📲" : "🖥️"}</span>
            <span className="capitalize">{viewMode.replace("-", " ")}</span>
            <span className="text-slate-600">·</span>
            <span>{viewWidth}px</span>
            <span className="text-slate-600">·</span>
            <span className="text-green-400">100% Responsive</span>
          </div>
        </div>
        {/* Page frame */}
        <div
          className="mx-auto my-4 bg-white shadow-2xl rounded-sm relative"
          style={{ width: viewWidth, maxWidth: "100%", minHeight: 600, overflow: viewMode === "desktop" ? "visible" : "hidden" }}
          onClick={(e) => e.stopPropagation()}
        >
          {isEmpty ? (
            <div
              className="flex flex-col items-center justify-center min-h-[600px] border-2 border-dashed border-slate-200"
              onDragOver={(e) => { e.preventDefault(); onDragOver(0); }}
              onDragLeave={onDragLeave}
              onDrop={(e) => { e.preventDefault(); onDrop(0); }}
            >
              <div
                className={`text-center p-12 rounded-xl transition-all ${
                  draggingOverIndex === 0
                    ? "bg-[#00D4AA]/10 border-2 border-[#00D4AA] border-dashed"
                    : ""
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-[#00D4AA]/10 flex items-center justify-center mx-auto mb-4">
                  <GripVertical size={24} className="text-[#00D4AA]" />
                </div>
                <h3 className="text-lg font-bold text-slate-400 mb-2">
                  Drop blocks here to start building
                </h3>
                <p className="text-sm text-slate-300">
                  Drag blocks from the left panel onto the canvas
                </p>
                {/* Empty page + button */}
                <button
                  onClick={(e) => { e.stopPropagation(); onAddBlockAt(0); }}
                  className="mt-6 w-8 h-8 rounded-full bg-[#00D4AA] text-[#111318] flex items-center justify-center mx-auto hover:scale-110 transition-transform shadow-lg"
                  title="Add block"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-visible">
              {/* Drop zone before first block */}
              <DropZone
                index={0}
                isActive={draggingOverIndex === 0 || dropTargetIndex === 0}
                onDragOver={(e) => handleDropZoneDragOver(e, 0)}
                onDragLeave={handleDropZoneDragLeave}
                onDrop={(e) => handleDropZoneDrop(e, 0)}
              />

              {blocks.map((block, index) => (
                <BlockRow
                  key={block.id}
                  block={block}
                  index={index}
                  totalBlocks={blocks.length}
                  selectedBlockId={selectedBlockId}
                  draggingBlockId={draggingBlockId}
                  pages={pages}
                  onSelectBlock={onSelectBlock}
                  onMoveBlock={onMoveBlock}
                  onDuplicateBlock={onDuplicateBlock}
                  onDeleteBlock={onDeleteBlock}
                  onEditBlock={onEditBlock}
                  onCopyToPage={onCopyToPage}
                  onNavigateToPage={onNavigateToPage}
                  onDragStart={handleBlockDragStart}
                  onDragEnd={() => {
                    setDraggingBlockId(null);
                    setDropTargetIndex(null);
                  }}
                  onAddBlockAt={onAddBlockAt}
                  draggingOverIndex={draggingOverIndex}
                  dropTargetIndex={dropTargetIndex}
                  onDropZoneDragOver={handleDropZoneDragOver}
                  onDropZoneDragLeave={handleDropZoneDragLeave}
                  onDropZoneDrop={handleDropZoneDrop}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* View mode info bottom right */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1 bg-[#1A1D24]/80 border border-slate-700 rounded-lg px-2 py-1 shadow-lg">
        <span className="text-xs text-slate-400">{viewLabel}</span>
        <span className="text-slate-600 text-xs mx-1">·</span>
        <span className="text-xs text-slate-500">{zoom}%</span>
      </div>
    </div>
  );
};

interface DropZoneProps {
  index: number;
  isActive: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}

const DropZone: React.FC<DropZoneProps> = ({
  isActive,
  onDragOver,
  onDragLeave,
  onDrop,
}) => (
  <div
    onDragOver={onDragOver}
    onDragLeave={onDragLeave}
    onDrop={onDrop}
    className={`transition-all overflow-hidden ${
      isActive ? "h-12 bg-[#00D4AA]/10 border-y-2 border-[#00D4AA] border-dashed" : "h-2"
    }`}
  >
    {isActive && (
      <div className="h-full flex items-center justify-center">
        <span className="text-xs text-[#00D4AA] font-semibold">
          Drop block here
        </span>
      </div>
    )}
  </div>
);



