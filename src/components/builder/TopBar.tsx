import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Loader2, Check, Sun, Moon, Monitor, Tablet, Smartphone, FileText, RotateCcw, Undo2 } from "lucide-react";

interface TopBarProps {
  projectName: string;
  currentPageName?: string;
  onRenameProject: (name: string) => void;
  onExport: () => Promise<void>;
  savedIndicator: boolean;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  viewMode: "desktop" | "tablet" | "tablet-landscape" | "phone" | "phone-landscape";
  onViewModeChange: (mode: "desktop" | "tablet" | "tablet-landscape" | "phone" | "phone-landscape") => void;
  theme: "dark" | "light";
  onThemeChange: (theme: "dark" | "light") => void;
  canUndo: boolean;
  onUndo: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  projectName,
  currentPageName,
  onRenameProject,
  onExport,
  savedIndicator,
  zoom,
  onZoomChange,
  viewMode,
  onViewModeChange,
  theme,
  onThemeChange,
  canUndo,
  onUndo,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(projectName);
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNameValue(projectName);
  }, [projectName]);

  useEffect(() => {
    if (editingName && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingName]);

  const navigate = useNavigate();

  const commitName = () => {
    setEditingName(false);
    if (nameValue.trim() && nameValue.trim() !== projectName) {
      onRenameProject(nameValue.trim());
    }
  };

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    setExportDone(false);
    try {
      await onExport();
      setExportDone(true);
      setTimeout(() => setExportDone(false), 2500);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="h-[56px] bg-[#1A1D24] border-b border-slate-800 flex items-center px-4 gap-4 flex-shrink-0 z-50 relative">
      {/* Logo */}
      <button
        onClick={() => navigate("/")}
        className="flex items-center flex-shrink-0 hover:opacity-80 transition-opacity"
        title="Back to Home"
      >
        <span className="text-sm font-bold text-white tracking-tight" style={{ fontFamily: "'Open Sans', sans-serif", fontWeight: 800 }}>
          Good Old <span className="text-[#00D4AA]">HTML</span>
        </span>
      </button>

      <div className="w-px h-6 bg-slate-700 mx-1" />

      {/* Project Name + Current Page */}
      <div className="flex-1 flex items-center justify-center gap-2">
        {editingName ? (
          <input
            ref={inputRef}
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitName();
              if (e.key === "Escape") {
                setNameValue(projectName);
                setEditingName(false);
              }
            }}
            className="bg-[#111318] border border-[#00D4AA] rounded-md px-3 py-1 text-sm text-white text-center w-64 focus:outline-none"
          />
        ) : (
          <button
            onClick={() => setEditingName(true)}
            className="text-sm font-semibold text-slate-200 hover:text-white px-3 py-1 rounded-md hover:bg-slate-700 transition-colors"
            title="Click to rename project"
          >
            {projectName}
          </button>
        )}
        {currentPageName && (
          <>
            <span className="text-slate-600 text-sm">/</span>
            <div className="flex items-center gap-1.5 bg-[#00D4AA]/10 border border-[#00D4AA]/40 rounded-md px-2.5 py-1">
              <FileText size={11} className="text-[#00D4AA]" />
              <span className="text-[10px] text-[#00D4AA]/70 font-medium uppercase tracking-wider">Editing</span>
              <span className="text-xs font-bold text-[#00D4AA]">{currentPageName}</span>
            </div>
          </>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* View mode: Phone / Tablet / Desktop */}
        <div className="flex items-center gap-0.5 bg-[#111318] border border-slate-700 rounded-md px-1 py-0.5">
          {([
            { id: "phone" as const, icon: Smartphone, label: "Phone Portrait (375px)", rotate: false },
            { id: "phone-landscape" as const, icon: RotateCcw, label: "Phone Landscape (667px)", rotate: true },
            { id: "tablet" as const, icon: Tablet, label: "Tablet Portrait (768px)", rotate: false },
            { id: "tablet-landscape" as const, icon: Tablet, label: "Tablet Landscape (1024px)", rotate: true },
            { id: "desktop" as const, icon: Monitor, label: "Desktop (1100px)", rotate: false },
          ] as const).map(({ id, icon: Icon, label, rotate }) => (
            <button
              key={id}
              onClick={() => onViewModeChange(id)}
              title={label}
              className={`flex items-center justify-center w-7 h-6 rounded transition-colors ${
                viewMode === id
                  ? "bg-[#00D4AA] text-[#111318]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <span style={rotate ? { display: "inline-flex", transform: "rotate(90deg)" } : undefined}>
                <Icon size={13} />
              </span>
            </button>
          ))}
        </div>

        {/* Zoom */}
        <div className="flex items-center gap-0.5 bg-[#111318] border border-slate-700 rounded-md px-1 py-0.5">
          {[50, 75, 100].map((z) => (
            <button
              key={z}
              onClick={() => onZoomChange(z)}
              className={`text-xs px-2 py-0.5 rounded transition-colors ${
                zoom === z
                  ? "bg-[#00D4AA] text-[#111318] font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {z}%
            </button>
          ))}
        </div>

        {/* Theme toggle */}
        <button
          onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
          title={theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme"}
          className={`w-8 h-8 flex items-center justify-center rounded-md border transition-colors ${
            theme === "light"
              ? "bg-amber-400 border-amber-500 text-amber-900"
              : "bg-[#111318] border-slate-700 text-slate-400 hover:text-white"
          }`}
        >
          {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
        </button>

        {/* Undo button */}
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className={`w-8 h-8 flex items-center justify-center rounded-md border transition-colors ${
            canUndo
              ? "bg-[#111318] border-slate-700 text-slate-300 hover:text-white hover:border-slate-500"
              : "bg-[#111318] border-slate-800 text-slate-600 cursor-not-allowed"
          }`}
        >
          <Undo2 size={14} />
        </button>

        {/* Saved indicator */}
        <div
          className={`flex items-center gap-1.5 text-xs transition-all duration-300 ${
            savedIndicator ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-[#00D4AA] animate-pulse" />
          <span className="text-[#00D4AA] font-medium">Saved</span>
        </div>

        {/* Export button */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all active:scale-95 ${
            exportDone
              ? "bg-green-500 text-white"
              : "bg-[#00D4AA] text-[#111318] hover:bg-[#00bfa0] shadow-lg shadow-[#00D4AA]/20"
          }`}
        >
          {exporting ? (
            <Loader2 size={14} className="animate-spin" />
          ) : exportDone ? (
            <Check size={14} />
          ) : (
            <Download size={14} />
          )}
          {exportDone ? "Exported!" : "Export Site"}
        </button>
      </div>
    </div>
  );
};
