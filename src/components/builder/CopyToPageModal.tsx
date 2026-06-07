import React from "react";
import { X, FileText, CheckCircle2 } from "lucide-react";

interface PageOption {
  id: string;
  name: string;
}

interface CopyToPageModalProps {
  pages: PageOption[];
  currentPageId: string;
  onClose: () => void;
  onSelectPage: (pageId: string) => void;
}

export const CopyToPageModal: React.FC<CopyToPageModalProps> = ({
  pages,
  currentPageId,
  onClose,
  onSelectPage,
}) => {
  const otherPages = pages.filter((p) => p.id !== currentPageId);

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal panel */}
      <div
        className="relative z-10 w-80 rounded-xl border border-[#2D3240] bg-[#1A1D24] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2D3240]">
          <div>
            <h2 className="text-white font-semibold text-sm" style={{ fontFamily: "Syne, sans-serif" }}>
              Copy block to page
            </h2>
            <p className="text-slate-400 text-xs mt-0.5">
              Choose a destination page
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Page list */}
        <div className="p-3 max-h-72 overflow-y-auto">
          {otherPages.length === 0 ? (
            <div className="py-8 text-center">
              <FileText size={28} className="text-slate-600 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">No other pages available.</p>
              <p className="text-slate-500 text-xs mt-1">
                Add more pages in the Pages tab first.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {otherPages.map((page) => (
                <li key={page.id}>
                  <button
                    onClick={() => onSelectPage(page.id)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-[#00D4AA]/10 hover:border-[#00D4AA]/40 border border-transparent transition-all group"
                  >
                    <div className="w-7 h-7 rounded-md bg-[#21252E] flex items-center justify-center flex-shrink-0 group-hover:bg-[#00D4AA]/20 transition-colors">
                      <FileText size={13} className="text-slate-400 group-hover:text-[#00D4AA]" />
                    </div>
                    <span className="text-slate-200 text-sm font-medium group-hover:text-white transition-colors truncate">
                      {page.name}
                    </span>
                    <CheckCircle2
                      size={15}
                      className="ml-auto text-[#00D4AA] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#2D3240] bg-[#111318]/50">
          <p className="text-slate-500 text-xs">
            The block will be pasted at the end of the selected page.
          </p>
        </div>
      </div>
    </div>
  );
};
