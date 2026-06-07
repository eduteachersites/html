import React, { useRef, useState } from "react";
import { Bold, Italic, Link2, Link2Off } from "lucide-react";

interface RichTextareaProps {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  className?: string;
}

/**
 * A textarea with a mini formatting toolbar (Bold, Italic, Link).
 * Works by wrapping selected text with HTML tags.
 *
 * Key: toolbar buttons use onMouseDown + e.preventDefault() so the textarea
 * NEVER loses focus — selectionStart/End remain valid when we read them.
 */
export const RichTextarea: React.FC<RichTextareaProps> = ({
  value,
  onChange,
  rows = 6,
  placeholder,
  className,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  // Fallback saved selection (used for Link modal where focus must leave)
  const savedSel = useRef<{ start: number; end: number }>({ start: 0, end: 0 });

  /** Read live selection — works because preventDefault keeps focus on textarea */
  const getSelection = () => {
    const ta = textareaRef.current;
    if (!ta) return savedSel.current;
    const sel = { start: ta.selectionStart, end: ta.selectionEnd };
    savedSel.current = sel; // also keep a copy
    return sel;
  };

  const wrapSelection = (openTag: string, closeTag: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { start, end } = getSelection();
    const selected = value.slice(start, end);
    const before = value.slice(0, start);
    const after = value.slice(end);
    const newValue = `${before}${openTag}${selected}${closeTag}${after}`;
    onChange(newValue);
    // Restore cursor/selection after React re-render
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start + openTag.length, end + openTag.length);
    });
  };

  const handleBold = () => wrapSelection("<b>", "</b>");
  const handleItalic = () => wrapSelection("<i>", "</i>");

  const handleLinkClick = () => {
    const { start, end } = getSelection();
    const selected = value.slice(start, end);
    if (!selected) return;
    setLinkUrl("https://");
    setLinkModalOpen(true);
  };

  const handleLinkApply = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { start, end } = savedSel.current;
    const selected = value.slice(start, end);
    const openTag = `<a href="${linkUrl}" target="_blank" rel="noopener noreferrer">`;
    const closeTag = "</a>";
    const before = value.slice(0, start);
    const after = value.slice(end);
    onChange(`${before}${openTag}${selected}${closeTag}${after}`);
    setLinkModalOpen(false);
    setTimeout(() => ta.focus(), 0);
  };

  const handleStripTags = () => {
    const { start, end } = getSelection();
    if (start === end) {
      onChange(value.replace(/<[^>]+>/g, ""));
    } else {
      const selected = value.slice(start, end);
      const stripped = selected.replace(/<[^>]+>/g, "");
      onChange(value.slice(0, start) + stripped + value.slice(end));
    }
  };

  /** Wrap onMouseDown with preventDefault so clicking toolbar never blurs the textarea */
  const tbBtn = (action: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    action();
  };

  const btnCls =
    "flex items-center justify-center w-7 h-7 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer";

  return (
    <div className="relative">
      {/* Toolbar */}
      <div className="flex items-center gap-0.5 px-1.5 py-1 bg-[#111318] border border-slate-700 border-b-0 rounded-t-lg">
        <button
          type="button"
          title="Bold — select text first"
          className={btnCls}
          onMouseDown={tbBtn(handleBold)}
        >
          <Bold size={13} />
        </button>
        <button
          type="button"
          title="Italic — select text first"
          className={btnCls}
          onMouseDown={tbBtn(handleItalic)}
        >
          <Italic size={13} />
        </button>
        <button
          type="button"
          title="Link — select text first"
          className={btnCls}
          onMouseDown={tbBtn(handleLinkClick)}
        >
          <Link2 size={13} />
        </button>
        <button
          type="button"
          title="Strip all HTML tags from selection (or all)"
          className={btnCls}
          onMouseDown={tbBtn(handleStripTags)}
        >
          <Link2Off size={13} />
        </button>
        <span className="ml-auto text-[10px] text-slate-600 pr-1 select-none">
          select text → B / I / 🔗
        </span>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={
          className ||
          "w-full bg-[#111318] border border-slate-700 focus:border-[#00D4AA] rounded-b-lg rounded-t-none px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none resize-y transition-colors"
        }
        style={{ fontFamily: "monospace", fontSize: "0.8rem" }}
      />

      {/* Link URL modal */}
      {linkModalOpen && (
        <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-[#21252E] border border-[#00D4AA]/40 rounded-xl shadow-2xl p-4">
          <p className="text-xs text-slate-400 mb-2 font-semibold uppercase tracking-wider">
            Link URL
          </p>
          <input
            autoFocus
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleLinkApply();
              if (e.key === "Escape") setLinkModalOpen(false);
            }}
            className="w-full bg-[#111318] border border-slate-600 focus:border-[#00D4AA] rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none mb-3"
            placeholder="https://example.com"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setLinkModalOpen(false)}
              className="flex-1 py-1.5 rounded-lg border border-slate-600 text-slate-400 hover:text-white text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleLinkApply}
              className="flex-1 py-1.5 rounded-lg bg-[#00D4AA] text-[#111318] font-semibold text-xs hover:bg-[#00bfa0] transition-colors"
            >
              Apply Link
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
