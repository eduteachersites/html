import React, { useState, useRef, useEffect } from "react";
import { X, FileText } from "lucide-react";
import { BlockInstance, Page } from "@/types/builder";
import { getBlockDefinition } from "@/data/blocks";
import { RichTextarea } from "./RichTextarea";

interface ConfigDrawerProps {
  block: BlockInstance | null;
  onClose: () => void;
  onUpdate: (config: Record<string, unknown>) => void;
  pages?: Page[];
  allBlocks?: BlockInstance[];
  blockIndex?: number;
}

interface FieldProps {
  label: string;
  children: React.ReactNode;
  hint?: string;
}

const Field: React.FC<FieldProps> = ({ label, children, hint }) => (
  <div className="mb-4">
    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
      {label}
    </label>
    {children}
    {hint && (
      <p className="mt-1 text-[10px] text-slate-500 leading-relaxed">{hint}</p>
    )}
  </div>
);

const ImageHint = () => (
  <p className="mt-1 text-[10px] text-slate-500 leading-relaxed">
    💡 <span className="text-slate-400">Responsive tip:</span> Use <code className="text-[#00D4AA] bg-[#00D4AA]/10 px-1 rounded">?w=1200&q=80</code> for full-width images, <code className="text-[#00D4AA] bg-[#00D4AA]/10 px-1 rounded">?w=800&q=80</code> for medium, <code className="text-[#00D4AA] bg-[#00D4AA]/10 px-1 rounded">?w=400&q=80</code> for thumbnails. All blocks are 100% mobile-responsive.
  </p>
);

// Nav link editor with page picker
interface NavLinkEditorProps {
  links: { label: string; href: string }[];
  pages: Page[];
  onChange: (links: { label: string; href: string }[]) => void;
}

const NavLinkHrefField: React.FC<{
  value: string;
  pages: Page[];
  onChange: (href: string) => void;
}> = ({ value, pages, onChange }) => {
  const [showPicker, setShowPicker] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const matchedPage = pages.find((pg) => {
    const pageHref = pg.slug === "index" ? "index.html" : `${pg.slug}.html`;
    return value === pageHref;
  });

  return (
    <div ref={containerRef} className="relative">
      <div className="flex gap-1.5 items-center mb-1">
        <input
          className="flex-1 bg-[#1A1D24] border border-slate-700 rounded-md px-3 py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D4AA]"
          placeholder="URL or pick a page →"
          value={value}
          onFocus={() => pages.length > 0 && setShowPicker(true)}
          onChange={(e) => {
            onChange(e.target.value);
            if (pages.length > 0) setShowPicker(true);
          }}
        />
        {pages.length > 0 && (
          <button
            type="button"
            onClick={() => setShowPicker((v) => !v)}
            className={`flex-shrink-0 flex items-center gap-1 px-2 py-1.5 rounded-md border text-[10px] font-semibold transition-colors ${
              showPicker
                ? "bg-[#00D4AA]/20 border-[#00D4AA] text-[#00D4AA]"
                : "border-slate-600 text-slate-400 hover:border-[#00D4AA] hover:text-[#00D4AA]"
            }`}
            title="Pick a page"
          >
            <FileText size={10} />
            Pages
          </button>
        )}
      </div>
      {matchedPage && (
        <p className="text-[10px] text-[#00D4AA] mb-1 flex items-center gap-1">
          <FileText size={9} /> Linked to: <span className="font-semibold">{matchedPage.name}</span>
        </p>
      )}
      {showPicker && pages.length > 0 && (
        <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-[#21252E] border border-[#00D4AA]/40 rounded-lg shadow-xl overflow-hidden">
          <div className="px-2 py-1.5 border-b border-slate-700">
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Link to a page</p>
          </div>
          <div className="max-h-40 overflow-y-auto">
            {pages.map((pg) => {
              const pageHref = pg.slug === "index" ? "index.html" : `${pg.slug}.html`;
              const isSelected = value === pageHref;
              return (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => {
                    onChange(pageHref);
                    setShowPicker(false);
                  }}
                  className={`w-full text-left flex items-center gap-2 px-3 py-2 text-xs transition-colors ${
                    isSelected
                      ? "bg-[#00D4AA]/15 text-[#00D4AA]"
                      : "text-slate-300 hover:bg-slate-700 hover:text-white"
                  }`}
                >
                  <FileText size={11} className={isSelected ? "text-[#00D4AA]" : "text-slate-500"} />
                  <span className="font-medium">{pg.name}</span>
                  <span className="ml-auto text-[10px] text-slate-500 font-mono">{pageHref}</span>
                </button>
              );
            })}
          </div>
          <div className="px-3 py-1.5 border-t border-slate-700">
            <p className="text-[10px] text-slate-500">Or type any URL above (e.g. https://…)</p>
          </div>
        </div>
      )}
    </div>
  );
};

const NavLinkEditor: React.FC<NavLinkEditorProps> = ({ links, pages, onChange }) => {
  return (
    <div>
      {links.map((link, i) => (
        <div key={i} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500 font-medium">Link {i + 1}</span>
            <button
              className="text-red-400 hover:text-red-300 text-xs"
              onClick={() => { const l = [...links]; l.splice(i, 1); onChange(l); }}
            >✕ Remove</button>
          </div>
          <input
            className="w-full bg-[#1A1D24] border border-slate-700 rounded-md px-3 py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D4AA] mb-2"
            placeholder="Link Label"
            value={link.label}
            onChange={(e) => { const l = [...links]; l[i] = { ...l[i], label: e.target.value }; onChange(l); }}
          />
          {/* URL field with page picker */}
          <NavLinkHrefField
            value={link.href}
            pages={pages}
            onChange={(href) => { const l = [...links]; l[i] = { ...l[i], href }; onChange(l); }}
          />
        </div>
      ))}
      <button
        className="text-[#00D4AA] text-sm hover:underline"
        onClick={() => onChange([...links, { label: "New Link", href: "#" }])}
      >+ ADD LINK</button>
    </div>
  );
};

const inputCls =
  "w-full bg-[#111318] border border-slate-700 rounded-md px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D4AA] transition-colors";

const textareaCls =
  "w-full bg-[#111318] border border-slate-700 rounded-md px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D4AA] transition-colors resize-none";

export const ConfigDrawer: React.FC<ConfigDrawerProps> = ({
  block,
  onClose,
  onUpdate,
  pages = [],
  allBlocks = [],
  blockIndex = -1,
}) => {
  if (!block) return null;
  const def = getBlockDefinition(block.type);
  const c = block.config as Record<string, unknown>;

  // The up to 4 blocks that appear below the current block
  const blocksBelow = allBlocks.slice(blockIndex + 1, blockIndex + 5);

  // Reusable "Jump To Block" field for CTA-style blocks
  const JumpToField = ({ linkKey }: { linkKey: string }) => (
    <Field label="Jump To Block (on this page)" hint="Choose a block below to scroll to when the button is clicked. Or type any URL / anchor above.">
      <select
        className={`${inputCls} cursor-pointer`}
        value=""
        onChange={(e) => {
          if (e.target.value) update(linkKey, e.target.value);
        }}
      >
        <option value="">— pick a block to jump to —</option>
        {blocksBelow.map((b, i) => {
          const bDef = getBlockDefinition(b.type);
          const label = bDef?.name || b.type;
          const preview = (b.config.headline as string) || (b.config.buttonLabel as string) || (b.config.quoteText as string) || (b.config.calloutText as string) || (b.config.sectionTitle as string) || "";
          return (
            <option key={b.id} value={`#block-${b.id}`}>
              {i + 1} block{i > 0 ? "s" : ""} down — {label}{preview ? `: "${preview.slice(0, 30)}${preview.length > 30 ? "…" : ""}"` : ""}
            </option>
          );
        })}
      </select>
    </Field>
  );

  const update = (key: string, value: unknown) => {
    onUpdate({ ...c, [key]: value });
  };

  const updateListItem = (
    key: string,
    index: number,
    field: string,
    value: unknown
  ) => {
    const list = [...((c[key] as Record<string, unknown>[]) || [])];
    list[index] = { ...list[index], [field]: value };
    onUpdate({ ...c, [key]: list });
  };

  const renderFields = () => {
    switch (block.type) {
      case "nav-centered":
        return (
          <>
            <Field label="Logo / Brand Name">
              <input
                className={inputCls}
                value={(c.logo as string) || ""}
                onChange={(e) => update("logo", e.target.value)}
              />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={(c.bgColor as string) || "#ffffff"}
                  onChange={(e) => update("bgColor", e.target.value)}
                  className="w-10 h-8 rounded cursor-pointer border border-slate-700"
                />
                <input
                  className={inputCls}
                  value={(c.bgColor as string) || ""}
                  onChange={(e) => update("bgColor", e.target.value)}
                />
              </div>
            </Field>
            <Field label="Text Color">
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={(c.textColor as string) || "#111318"}
                  onChange={(e) => update("textColor", e.target.value)}
                  className="w-10 h-8 rounded cursor-pointer border border-slate-700"
                />
                <input
                  className={inputCls}
                  value={(c.textColor as string) || ""}
                  onChange={(e) => update("textColor", e.target.value)}
                />
              </div>
            </Field>
            <Field label="Nav Font">
              <select
                className={`${inputCls} cursor-pointer`}
                value={(c.navFontFamily as string) || "system-ui, -apple-system, sans-serif"}
                onChange={(e) => update("navFontFamily", e.target.value)}
              >
                <optgroup label="— System —">
                  <option value="system-ui, -apple-system, sans-serif">System Default (system-ui, -apple-system, sans-serif)</option>
                </optgroup>
                <optgroup label="— Popular Sans-Serif —">
                  <option value="'Inter', sans-serif">Inter — Clean & Modern</option>
                  <option value="'Roboto', sans-serif">Roboto — Google's Standard</option>
                  <option value="'Open Sans', sans-serif">Open Sans — Friendly & Readable</option>
                  <option value="'Lato', sans-serif">Lato — Humanist & Warm</option>
                  <option value="'Montserrat', sans-serif">Montserrat — Bold & Geometric</option>
                  <option value="'Poppins', sans-serif">Poppins — Rounded & Friendly</option>
                  <option value="'Raleway', sans-serif">Raleway — Elegant & Thin</option>
                  <option value="'Nunito Sans', sans-serif">Nunito Sans — Soft & Approachable</option>
                  <option value="'DM Sans', sans-serif">DM Sans — Contemporary & Neutral</option>
                  <option value="'Outfit', sans-serif">Outfit — Sharp & Premium</option>
                  <option value="'Plus Jakarta Sans', sans-serif">Plus Jakarta Sans — Polished & Modern</option>
                  <option value="'Bricolage Grotesque', sans-serif">Bricolage Grotesque — Distinctive & Bold</option>
                  <option value="'Figtree', sans-serif">Figtree — Clean Neutral Grotesque</option>
                  <option value="'Geist', sans-serif">Geist — Minimal & Dev-Forward</option>
                </optgroup>
              </select>
              <p className="mt-1.5 text-[10px] text-slate-500 leading-relaxed">
                💡 These fonts load via Google Fonts. The selected font will be embedded automatically on export.
              </p>
            </Field>
            <Field label="Navigation Links">
              <NavLinkEditor
                links={(c.links as { label: string; href: string }[]) || []}
                pages={pages}
                onChange={(links) => update("links", links)}
              />
            </Field>
          </>
        );

      case "hero-split":
        return (
          <>
            <Field label="Headline">
              <input
                className={inputCls}
                value={(c.headline as string) || ""}
                onChange={(e) => update("headline", e.target.value)}
              />
            </Field>
            <Field label="Sub-headline">
              <textarea
                className={textareaCls}
                rows={3}
                value={(c.subheadline as string) || ""}
                onChange={(e) => update("subheadline", e.target.value)}
              />
            </Field>
            <Field label="CTA Button Text">
              <input
                className={inputCls}
                value={(c.ctaText as string) || ""}
                onChange={(e) => update("ctaText", e.target.value)}
              />
            </Field>
            <Field label="CTA Button URL">
              <input
                className={inputCls}
                value={(c.ctaHref as string) || ""}
                onChange={(e) => update("ctaHref", e.target.value)}
              />
            </Field>
            <Field label="Image URL">
              <input
                className={inputCls}
                value={(c.imageUrl as string) || ""}
                onChange={(e) => update("imageUrl", e.target.value)}
              />
              <ImageHint />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "hero-centered":
        return (
          <>
            <Field label="Headline">
              <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} />
            </Field>
            <Field label="Sub-headline">
              <textarea className={textareaCls} rows={3} value={(c.subheadline as string) || ""} onChange={(e) => update("subheadline", e.target.value)} />
            </Field>
            <Field label="Primary CTA Text">
              <input className={inputCls} value={(c.ctaText as string) || ""} onChange={(e) => update("ctaText", e.target.value)} />
            </Field>
            <Field label="Primary CTA URL">
              <input className={inputCls} value={(c.ctaHref as string) || ""} onChange={(e) => update("ctaHref", e.target.value)} />
            </Field>
            <Field label="Secondary CTA Text">
              <input className={inputCls} value={(c.ctaSecondaryText as string) || ""} onChange={(e) => update("ctaSecondaryText", e.target.value)} />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#111318"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Accent Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.accentColor as string) || "#00D4AA"} onChange={(e) => update("accentColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.accentColor as string) || ""} onChange={(e) => update("accentColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "text-block":
        return (
          <>
            <Field label="Title">
              <input className={inputCls} value={(c.title as string) || ""} onChange={(e) => update("title", e.target.value)} />
            </Field>
            <Field label="Body Text">
              <RichTextarea
                rows={6}
                value={(c.body as string) || ""}
                onChange={(v) => update("body", v)}
              />
            </Field>
            <Field label="Alignment">
              <select className={inputCls} value={(c.alignment as string) || "left"} onChange={(e) => update("alignment", e.target.value)}>
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "two-column":
        return (
          <>
            <Field label="Left Column Title">
              <input className={inputCls} value={(c.leftTitle as string) || ""} onChange={(e) => update("leftTitle", e.target.value)} />
            </Field>
            <Field label="Left Column Body">
              <RichTextarea rows={3} value={(c.leftBody as string) || ""} onChange={(v) => update("leftBody", v)} />
            </Field>
            <Field label="Right Column Title">
              <input className={inputCls} value={(c.rightTitle as string) || ""} onChange={(e) => update("rightTitle", e.target.value)} />
            </Field>
            <Field label="Right Column Body">
              <RichTextarea rows={3} value={(c.rightBody as string) || ""} onChange={(v) => update("rightBody", v)} />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "cta-banner":
        return (
          <>
            <Field label="Headline">
              <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} />
            </Field>
            <Field label="Sub-headline">
              <textarea className={textareaCls} rows={2} value={(c.subheadline as string) || ""} onChange={(e) => update("subheadline", e.target.value)} />
            </Field>
            <Field label="CTA Button Text">
              <input className={inputCls} value={(c.ctaText as string) || ""} onChange={(e) => update("ctaText", e.target.value)} />
            </Field>
            <Field label="CTA Button Link">
              <input className={inputCls} value={(c.ctaHref as string) || ""} onChange={(e) => update("ctaHref", e.target.value)} placeholder="#" />
            </Field>
            {blocksBelow.length > 0 && <JumpToField linkKey="ctaHref" />}
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#00D4AA"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "newsletter":
        return (
          <>
            <Field label="Display Mode">
              <select className={inputCls} value={(c.newsletterMode as string) || "form"} onChange={(e) => update("newsletterMode", e.target.value)}>
                <option value="form">Simple Form (built-in)</option>
                <option value="embed">Embed Code (Mailchimp, Constant Contact, etc.)</option>
              </select>
            </Field>
            {(c.newsletterMode as string) !== "embed" ? (
              <>
                <Field label="Headline">
                  <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} />
                </Field>
                <Field label="Sub-headline">
                  <textarea className={textareaCls} rows={2} value={(c.subheadline as string) || ""} onChange={(e) => update("subheadline", e.target.value)} />
                </Field>
                <Field label="Input Placeholder">
                  <input className={inputCls} value={(c.placeholder as string) || ""} onChange={(e) => update("placeholder", e.target.value)} />
                </Field>
                <Field label="Button Text">
                  <input className={inputCls} value={(c.ctaText as string) || ""} onChange={(e) => update("ctaText", e.target.value)} />
                </Field>
              </>
            ) : (
              <Field label="Embed Code" hint="Paste the full embed code from Mailchimp, Constant Contact, ConvertKit, etc.">
                <textarea className={textareaCls} rows={10} value={(c.embedCode as string) || ""} onChange={(e) => update("embedCode", e.target.value)} placeholder={"<!-- Paste your newsletter embed code here -->\n<div id=\"mc_embed_signup\">...</div>"} style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
              </Field>
            )}
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#111318"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "image-full":
        return (
          <>
            <Field label="Image URL">
              <input className={inputCls} value={(c.imageUrl as string) || ""} onChange={(e) => update("imageUrl", e.target.value)} />
              <ImageHint />
            </Field>
            <Field label="Alt Text">
              <input className={inputCls} value={(c.altText as string) || ""} onChange={(e) => update("altText", e.target.value)} />
            </Field>
            <Field label="Height (e.g. 400px)">
              <input className={inputCls} value={(c.height as string) || ""} onChange={(e) => update("height", e.target.value)} />
            </Field>
            <Field label="Caption">
              <input className={inputCls} value={(c.caption as string) || ""} onChange={(e) => update("caption", e.target.value)} />
            </Field>
          </>
        );

      case "video-embed":
        return (
          <>
            <Field label="Section Headline">
              <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} />
            </Field>
            <Field label="YouTube Embed URL" hint="Paste a YouTube embed URL: youtube.com/embed/VIDEO_ID">
              <input className={inputCls} value={(c.videoUrl as string) || ""} onChange={(e) => update("videoUrl", e.target.value)} placeholder="https://www.youtube.com/embed/..." />
            </Field>
            <Field label="Or use Iframe Embed Code" hint="Paste a full <iframe> tag from YouTube, Vimeo, or any video provider">
              <textarea className={textareaCls} rows={4} value={(c.iframeCode as string) || ""} onChange={(e) => {
                const raw = e.target.value;
                // Extract src from iframe if pasted
                const srcMatch = raw.match(/src=["']([^"']+)["']/);
                if (srcMatch && raw.includes("<iframe")) {
                  update("videoUrl", srcMatch[1]);
                  update("iframeCode", "");
                } else {
                  update("iframeCode", raw);
                }
              }} placeholder='<iframe src="https://..." ...></iframe>' style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#111318"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Text Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.textColor as string) || "#ffffff"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "footer-simple":
        return (
          <>
            <Field label="Company Name">
              <input className={inputCls} value={(c.companyName as string) || ""} onChange={(e) => update("companyName", e.target.value)} />
            </Field>
            <Field label="Year">
              <input className={inputCls} value={(c.year as string) || ""} onChange={(e) => update("year", e.target.value)} />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#111318"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "footer-social":
        return (
          <>
            <Field label="Company Name">
              <input className={inputCls} value={(c.companyName as string) || ""} onChange={(e) => update("companyName", e.target.value)} />
            </Field>
            <Field label="Tagline">
              <input className={inputCls} value={(c.tagline as string) || ""} onChange={(e) => update("tagline", e.target.value)} />
            </Field>
            <Field label="Alignment">
              <div className="flex gap-1">
                {(["left", "center", "right"] as const).map((align) => (
                  <button
                    key={align}
                    onClick={() => update("alignment", align)}
                    className={`flex-1 py-1.5 rounded text-xs font-medium capitalize transition-colors ${
                      (c.alignment as string || "left") === align
                        ? "bg-[#00D4AA] text-[#111318]"
                        : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                    }`}
                  >
                    {align}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Social Icons (left side)">
              <p className="text-xs text-slate-400 mb-2">Platform name + URL. Icons auto-matched for: Facebook, Twitter, Instagram, Linkedin, YouTube, TikTok, GitHub, Pinterest.</p>
              {((c.socials as { platform: string; icon?: string; href: string }[]) || []).map((s, si) => (
                <div key={si} className="mb-2 p-2 bg-slate-800 rounded-lg">
                  <div className="flex gap-1 mb-1">
                    <input className={inputCls} placeholder="Platform (e.g. Facebook)" value={s.platform} onChange={(e) => { const socials = [...((c.socials as { platform: string; icon?: string; href: string }[]) || [])]; socials[si] = { ...s, platform: e.target.value, icon: e.target.value }; onUpdate({ ...c, socials }); }} />
                    <button className="text-red-400 text-xs px-2 hover:text-red-300" onClick={() => { const socials = [...((c.socials as { platform: string; icon?: string; href: string }[]) || [])]; socials.splice(si, 1); onUpdate({ ...c, socials }); }}>✕</button>
                  </div>
                  <input className={inputCls} placeholder="Link URL (https://...)" value={s.href} onChange={(e) => { const socials = [...((c.socials as { platform: string; icon?: string; href: string }[]) || [])]; socials[si] = { ...s, href: e.target.value }; onUpdate({ ...c, socials }); }} />
                </div>
              ))}
              <button className="text-[#00D4AA] text-sm hover:underline mt-1" onClick={() => { const socials = [...((c.socials as { platform: string; icon?: string; href: string }[]) || []), { platform: "Facebook", icon: "Facebook", href: "#" }]; onUpdate({ ...c, socials }); }}>+ ADD SOCIAL ICON</button>
            </Field>
            <Field label="Right-Side Links">
              <div className="flex flex-col gap-2">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Terms Label</label>
                  <input className={inputCls} value={(c.termsLabel as string) || "Terms"} onChange={(e) => update("termsLabel", e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Terms URL</label>
                  <input className={inputCls} value={(c.termsHref as string) || "#"} onChange={(e) => update("termsHref", e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Privacy Label</label>
                  <input className={inputCls} value={(c.privacyLabel as string) || "Privacy"} onChange={(e) => update("privacyLabel", e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Privacy URL</label>
                  <input className={inputCls} value={(c.privacyHref as string) || "#"} onChange={(e) => update("privacyHref", e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Contact Label</label>
                  <input className={inputCls} value={(c.contactLabel as string) || "Contact Us"} onChange={(e) => update("contactLabel", e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Contact URL</label>
                  <input className={inputCls} value={(c.contactHref as string) || "#"} onChange={(e) => update("contactHref", e.target.value)} />
                </div>
              </div>
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#111318"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Icon Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.iconColor as string) || "#ffffff"} onChange={(e) => update("iconColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.iconColor as string) || ""} onChange={(e) => update("iconColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Text Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.textColor as string) || "#9ca3af"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Link Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.accentColor as string) || "#00D4AA"} onChange={(e) => update("accentColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.accentColor as string) || ""} onChange={(e) => update("accentColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "footer-columns":
        return (
          <>
            <Field label="Logo / Brand Name">
              <input className={inputCls} value={(c.logo as string) || ""} onChange={(e) => update("logo", e.target.value)} />
            </Field>
            <Field label="Tagline">
              <input className={inputCls} value={(c.tagline as string) || ""} onChange={(e) => update("tagline", e.target.value)} />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#111318"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "buy-button":
        return (
          <>
            <Field label="Product Name">
              <input className={inputCls} value={(c.productName as string) || ""} onChange={(e) => update("productName", e.target.value)} />
            </Field>
            <Field label="Price">
              <input className={inputCls} value={(c.price as string) || ""} onChange={(e) => update("price", e.target.value)} />
            </Field>
            <Field label="Description">
              <textarea className={textareaCls} rows={3} value={(c.description as string) || ""} onChange={(e) => update("description", e.target.value)} />
            </Field>
            <Field label="Button Text">
              <input className={inputCls} value={(c.ctaText as string) || ""} onChange={(e) => update("ctaText", e.target.value)} />
            </Field>
            <Field label="Button URL">
              <input className={inputCls} value={(c.ctaHref as string) || ""} onChange={(e) => update("ctaHref", e.target.value)} />
            </Field>
            <Field label="Accent Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.accentColor as string) || "#00D4AA"} onChange={(e) => update("accentColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.accentColor as string) || ""} onChange={(e) => update("accentColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "divider":
        return (
          <>
            <Field label="Style">
              <select className={inputCls} value={(c.style as string) || "line"} onChange={(e) => update("style", e.target.value)}>
                <option value="line">Line</option>
                <option value="space">Space Only</option>
              </select>
            </Field>
            <Field label="Spacing">
              <select className={inputCls} value={(c.spacing as string) || "md"} onChange={(e) => update("spacing", e.target.value)}>
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
              </select>
            </Field>
            <Field label="Line Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.lineColor as string) || "#e5e7eb"} onChange={(e) => update("lineColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.lineColor as string) || ""} onChange={(e) => update("lineColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "logo-bar":
        return (
          <>
            <Field label="Section Label (e.g. Trusted By)">
              <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} placeholder="Trusted By" />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#f9fafb"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Text / Logo Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.textColor as string) || "#6b7280"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Logos Manager">
              <p className="text-xs text-slate-500 mb-2">Add image URLs for logo images, or text for text-based logos.</p>
              {((c.logos as { name: string; imageUrl?: string }[]) || []).map((logo, li) => (
                <div key={li} className="mb-2 p-2 bg-[#111318] rounded-lg border border-slate-700">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-slate-400">Logo {li + 1}</span>
                    <button className="text-red-400 text-xs" onClick={() => { const logos = [...((c.logos as { name: string; imageUrl?: string }[]) || [])]; logos.splice(li, 1); onUpdate({ ...c, logos }); }}>✕</button>
                  </div>
                  <input className={`${inputCls} mb-1`} placeholder="Company Name / Alt Text" value={logo.name} onChange={(e) => { const logos = [...((c.logos as { name: string; imageUrl?: string }[]) || [])]; logos[li] = { ...logo, name: e.target.value }; onUpdate({ ...c, logos }); }} />
                  <input className={inputCls} placeholder="Logo Image URL (leave blank for text)" value={logo.imageUrl || ""} onChange={(e) => { const logos = [...((c.logos as { name: string; imageUrl?: string }[]) || [])]; logos[li] = { ...logo, imageUrl: e.target.value }; onUpdate({ ...c, logos }); }} />
                </div>
              ))}
              <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const logos = [...((c.logos as { name: string; imageUrl?: string }[]) || []), { name: "Company Name", imageUrl: "" }]; onUpdate({ ...c, logos }); }}>+ ADD LOGO</button>
            </Field>
          </>
        );

      case "analytics-banner":
        return (
          <>
            <Field label="Provider">
              <select className={inputCls} value={(c.provider as string) || "Google Analytics"} onChange={(e) => update("provider", e.target.value)}>
                <option value="Google Analytics">Google Analytics</option>
                <option value="Plausible">Plausible</option>
                <option value="Fathom">Fathom</option>
                <option value="Custom">Custom</option>
              </select>
            </Field>
            <Field label="Tracking ID">
              <input className={inputCls} value={(c.trackingId as string) || ""} onChange={(e) => update("trackingId", e.target.value)} placeholder="GA-XXXXXXXX" />
            </Field>
            <Field label="Show Banner on Canvas">
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={(c.showBanner as boolean) || false} onChange={(e) => update("showBanner", e.target.checked)} className="w-4 h-4 accent-[#00D4AA]" />
                <span className="text-sm text-slate-300">Visible in preview</span>
              </div>
            </Field>
          </>
        );

      case "cookie-consent":
        return (
          <>
            <Field label="Message">
              <textarea className={textareaCls} rows={3} value={(c.message as string) || ""} onChange={(e) => update("message", e.target.value)} />
            </Field>
            <Field label="Accept Button Text">
              <input className={inputCls} value={(c.acceptText as string) || ""} onChange={(e) => update("acceptText", e.target.value)} />
            </Field>
            <Field label="Decline Button Text">
              <input className={inputCls} value={(c.declineText as string) || ""} onChange={(e) => update("declineText", e.target.value)} />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#21252E"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "countdown":
        return (
          <>
            <Field label="Headline">
              <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} />
            </Field>
            <Field label="Sub-headline">
              <input className={inputCls} value={(c.subheadline as string) || ""} onChange={(e) => update("subheadline", e.target.value)} />
            </Field>
            <Field label="Target Date">
              <input type="date" className={inputCls} value={(c.targetDate as string) || ""} onChange={(e) => update("targetDate", e.target.value)} />
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#111318"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "stats":
        return (
          <>
            <Field label="Stats">
              <div className="space-y-2">
                {((c.stats as { value: string; label: string }[]) || []).map((stat, i) => (
                  <div key={i} className="p-3 bg-[#111318] rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-slate-500 font-medium">Stat {i + 1}</span>
                      <button
                        className="text-red-400 text-xs hover:text-red-300"
                        onClick={() => { const s = [...((c.stats as { value: string; label: string }[]) || [])]; s.splice(i, 1); onUpdate({ ...c, stats: s }); }}
                      >✕</button>
                    </div>
                    <input
                      className={`${inputCls} mb-2`}
                      placeholder="Value (e.g. 10K+)"
                      value={stat.value}
                      onChange={(e) => updateListItem("stats", i, "value", e.target.value)}
                    />
                    <input
                      className={inputCls}
                      placeholder="Label (e.g. Happy Customers)"
                      value={stat.label}
                      onChange={(e) => updateListItem("stats", i, "label", e.target.value)}
                    />
                  </div>
                ))}
                <button
                  className="text-[#00D4AA] text-sm hover:underline"
                  onClick={() => { const s = [...((c.stats as { value: string; label: string }[]) || []), { value: "0", label: "New Stat" }]; onUpdate({ ...c, stats: s }); }}
                >+ ADD STAT</button>
              </div>
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#111318"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Text Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.textColor as string) || "#ffffff"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
              </div>
            </Field>
            <Field label="Accent Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.accentColor as string) || "#00D4AA"} onChange={(e) => update("accentColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.accentColor as string) || ""} onChange={(e) => update("accentColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "contact-form":
        return (
          <>
            <Field label="Headline">
              <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} />
            </Field>
            <Field label="Sub-headline">
              <textarea className={textareaCls} rows={2} value={(c.subheadline as string) || ""} onChange={(e) => update("subheadline", e.target.value)} />
            </Field>
            <Field label="Form Embed Code" hint="Paste your form's embed code (iframe) here. JotForm, Typeform, Google Forms, etc.">
              <textarea
                className={textareaCls}
                rows={6}
                placeholder='<iframe src="https://form.jotform.com/..." ...></iframe>'
                value={(c.embedCode as string) || ""}
                onChange={(e) => update("embedCode", e.target.value)}
                style={{ fontFamily: "monospace", fontSize: "0.78rem" }}
              />
            </Field>
            <div className="mt-1 mb-4 p-3 bg-[#00D4AA]/5 border border-[#00D4AA]/20 rounded-lg">
              <p className="text-[10px] text-slate-400 leading-relaxed">
                💡 <span className="text-[#00D4AA] font-semibold">Need a form service?</span> Since this is a local builder with no backend,
                we recommend <a href="https://www.jotform.com" target="_blank" rel="noopener noreferrer" className="text-[#00D4AA] underline">JotForm</a> (free plan available) —
                create your form, copy the embed code, paste it above. Also works with
                <span className="text-slate-300"> Typeform, Google Forms, Tally.so, and Formspree</span>.
              </p>
            </div>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      case "blog-grid":
        return (
          <>
            <Field label="Headline">
              <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} />
            </Field>
            <div className="mb-4 p-3 bg-[#00D4AA]/5 border border-[#00D4AA]/20 rounded-lg">
              <p className="text-[10px] text-slate-400 leading-relaxed">
                📰 <span className="text-[#00D4AA] font-semibold">Content Source</span> — Choose how your blog grid gets its content.
                You can add posts manually below, or paste an RSS feed URL to pull in live content.
              </p>
            </div>
            <Field label="RSS Feed URL (optional)" hint="Paste an RSS/Atom feed URL (e.g. from your WordPress, Ghost, or Medium blog). Posts will be fetched when the page loads.">
              <input
                className={inputCls}
                placeholder="https://yourblog.com/feed or https://medium.com/@user/feed"
                value={(c.rssFeedUrl as string) || ""}
                onChange={(e) => update("rssFeedUrl", e.target.value)}
              />
            </Field>
            <Field label="Manual Posts (shown when no RSS)">
              {((c.posts as { title: string; date: string; excerpt: string; imageUrl: string; href: string }[]) || []).map((post, i) => (
                <div key={i} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-slate-400">Post {i + 1}</span>
                    <button className="text-red-400 text-xs" onClick={() => { const posts = [...((c.posts as { title: string; date: string; excerpt: string; imageUrl: string; href: string }[]) || [])]; posts.splice(i, 1); onUpdate({ ...c, posts }); }}>✕</button>
                  </div>
                  <input className={`${inputCls} mb-1`} placeholder="Post Title" value={post.title} onChange={(e) => updateListItem("posts", i, "title", e.target.value)} />
                  <input className={`${inputCls} mb-1`} placeholder="Date (e.g. Jan 1, 2025)" value={post.date} onChange={(e) => updateListItem("posts", i, "date", e.target.value)} />
                  <input className={`${inputCls} mb-1`} placeholder="Excerpt / summary" value={post.excerpt} onChange={(e) => updateListItem("posts", i, "excerpt", e.target.value)} />
                  <input className={`${inputCls} mb-1`} placeholder="Image URL" value={post.imageUrl} onChange={(e) => updateListItem("posts", i, "imageUrl", e.target.value)} />
                  <input className={inputCls} placeholder="Link URL (e.g. post.html or https://…)" value={post.href} onChange={(e) => updateListItem("posts", i, "href", e.target.value)} />
                </div>
              ))}
              <button
                className="text-[#00D4AA] text-sm hover:underline"
                onClick={() => { const posts = [...((c.posts as { title: string; date: string; excerpt: string; imageUrl: string; href: string }[]) || []), { title: "New Post", date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), excerpt: "Post excerpt...", imageUrl: "", href: "#" }]; onUpdate({ ...c, posts }); }}
              >+ ADD POST</button>
            </Field>
            <Field label="Background Color">
              <div className="flex gap-2 items-center">
                <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
              </div>
            </Field>
          </>
        );

      default:
        return (
          <>
            {/* ── NEW 35 BLOCKS CONFIG PANELS ──────────────────────────── */}

            {block.type === "ad-300x250" && (
              <>
                <Field label="Side Content Mode">
                  <select className={inputCls} value={(c.sideMode as string) || "text"} onChange={(e) => update("sideMode", e.target.value)}>
                    <option value="text">Regular Text</option>
                    <option value="html">Custom HTML</option>
                  </select>
                </Field>
                {(c.sideMode as string) === "html" ? (
                  <Field label="Side Content (HTML)">
                    <textarea className={textareaCls} rows={5} value={(c.sideContent as string) || ""} onChange={(e) => update("sideContent", e.target.value)} placeholder="<h2>Heading</h2><p>Your text…</p>" style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
                  </Field>
                ) : (
                  <>
                    <Field label="Heading (H2)" hint="Optional large heading above the text">
                      <input className={inputCls} value={(c.sideHeading as string) || ""} onChange={(e) => update("sideHeading", e.target.value)} placeholder="e.g. Advertise Here" />
                    </Field>
                    <Field label="Body Text">
                      <RichTextarea rows={4} value={(c.sideText as string) || ""} onChange={(v) => update("sideText", v)} placeholder="Your message or description here…" />
                    </Field>
                    <Field label="Text Color">
                      <div className="flex gap-2 items-center">
                        <input type="color" value={(c.textColor as string) || "#111318"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                        <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                      </div>
                    </Field>
                  </>
                )}
                <Field label="Layout">
                  <select className={inputCls} value={(c.layout as string) || "text-left"} onChange={(e) => update("layout", e.target.value)}>
                    <option value="text-left">Text Left, Banner Right</option>
                    <option value="banner-left">Banner Left, Text Right</option>
                    <option value="stacked">Stacked (Text Above, Banner Below)</option>
                  </select>
                </Field>
                <Field label="Banner Image URL">
                  <input className={inputCls} value={(c.bannerImageUrl as string) || ""} onChange={(e) => update("bannerImageUrl", e.target.value)} placeholder="https://…" />
                </Field>
                <Field label="Destination Link">
                  <input className={inputCls} value={(c.destinationLink as string) || ""} onChange={(e) => update("destinationLink", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#f8fafc"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "ad-728x90" && (
              <>
                <Field label="Banner Image URL">
                  <input className={inputCls} value={(c.bannerImageUrl as string) || ""} onChange={(e) => update("bannerImageUrl", e.target.value)} placeholder="https://…" />
                </Field>
                <Field label="Destination Link">
                  <input className={inputCls} value={(c.destinationLink as string) || ""} onChange={(e) => update("destinationLink", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "app-store-links" && (
              <>
                <Field label="Section Title">
                  <input className={inputCls} value={(c.sectionTitle as string) || ""} onChange={(e) => update("sectionTitle", e.target.value)} />
                </Field>
                <Field label="Subtitle">
                  <input className={inputCls} value={(c.subtitle as string) || ""} onChange={(e) => update("subtitle", e.target.value)} />
                </Field>
                <Field label="App Store URL">
                  <input className={inputCls} value={(c.appStoreUrl as string) || ""} onChange={(e) => update("appStoreUrl", e.target.value)} />
                </Field>
                <Field label="Google Play URL">
                  <input className={inputCls} value={(c.googlePlayUrl as string) || ""} onChange={(e) => update("googlePlayUrl", e.target.value)} />
                </Field>
                <Field label="Alignment">
                  <select className={inputCls} value={(c.alignment as string) || "center"} onChange={(e) => update("alignment", e.target.value)}>
                    <option value="center">Center</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#f8fafc"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "big-numbered-list" && (
              <>
                <Field label="Font Size (px)">
                  <input className={inputCls} value={(c.fontSize as string) || "14px"} onChange={(e) => update("fontSize", e.target.value)} />
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#0f172a"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Number Circle BG">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.numberCircleBg as string) || "#22c55e"} onChange={(e) => update("numberCircleBg", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.numberCircleBg as string) || ""} onChange={(e) => update("numberCircleBg", e.target.value)} />
                  </div>
                </Field>
                <Field label="Number Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.numberTextColor as string) || "#ffffff"} onChange={(e) => update("numberTextColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.numberTextColor as string) || ""} onChange={(e) => update("numberTextColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Bold Text">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={(c.bold as boolean) || false} onChange={(e) => update("bold", e.target.checked)} className="w-4 h-4 accent-[#00D4AA]" />
                    <span className="text-sm text-slate-300">Bold</span>
                  </div>
                </Field>
                <Field label="List Items">
                  {((c.items as { text: string }[]) || []).map((item, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <input className={inputCls} value={item.text} onChange={(e) => updateListItem("items", i, "text", e.target.value)} placeholder={`Step ${i + 1}`} />
                      <button className="text-red-400 hover:text-red-300 px-2" onClick={() => { const items = [...((c.items as { text: string }[]) || [])]; items.splice(i, 1); onUpdate({ ...c, items }); }}>✕</button>
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm mt-1 hover:underline" onClick={() => { const items = [...((c.items as { text: string }[]) || []), { text: "" }]; onUpdate({ ...c, items }); }}>+ ADD STEP</button>
                </Field>
              </>
            )}

            {block.type === "block-quote" && (
              <>
                <Field label="Quote Text">
                  <RichTextarea rows={4} value={(c.quoteText as string) || ""} onChange={(v) => update("quoteText", v)} />
                </Field>
                <Field label="Author Name">
                  <input className={inputCls} value={(c.authorName as string) || ""} onChange={(e) => update("authorName", e.target.value)} />
                </Field>
                <Field label="Font Size">
                  <input className={inputCls} value={(c.fontSize as string) || "32px"} onChange={(e) => update("fontSize", e.target.value)} />
                </Field>
                <Field label="Font">
                  <select
                    className={`${inputCls} cursor-pointer`}
                    value={(c.fontFamily as string) || "Georgia, serif"}
                    onChange={(e) => update("fontFamily", e.target.value)}
                  >
                    <option value="Georgia, serif">Georgia (Serif)</option>
                    <option value="'Times New Roman', Times, serif">Times New Roman</option>
                    <option value="'Playfair Display', Georgia, serif">Playfair Display</option>
                    <option value="'Merriweather', Georgia, serif">Merriweather</option>
                    <option value="Arial, Helvetica, sans-serif">Arial (Sans-Serif)</option>
                    <option value="'Helvetica Neue', Helvetica, sans-serif">Helvetica Neue</option>
                    <option value="'Inter', system-ui, sans-serif">Inter</option>
                    <option value="'Space Grotesk', system-ui, sans-serif">Space Grotesk</option>
                    <option value="'Syne', system-ui, sans-serif">Syne</option>
                    <option value="'Courier New', Courier, monospace">Courier New (Mono)</option>
                  </select>
                </Field>
                <Field label="Italic Style">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={(c.italic as boolean) !== false} onChange={(e) => update("italic", e.target.checked)} className="w-4 h-4 accent-[#00D4AA]" />
                    <span className="text-sm text-slate-300">Italic</span>
                  </div>
                </Field>
                <Field label="Show Quote Icon">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={(c.showQuoteIcon as boolean) !== false} onChange={(e) => update("showQuoteIcon", e.target.checked)} className="w-4 h-4 accent-[#00D4AA]" />
                    <span className="text-sm text-slate-300">Enabled</span>
                  </div>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#0f172a"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#f8fafc"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Link URL (optional)">
                  <input className={inputCls} value={(c.linkUrl as string) || ""} onChange={(e) => update("linkUrl", e.target.value)} placeholder="Leave blank for no link" />
                </Field>
                {blocksBelow.length > 0 && <JumpToField linkKey="linkUrl" />}
              </>
            )}

            {block.type === "cta-button" && (
              <>
                <Field label="Button Label">
                  <input className={inputCls} value={(c.buttonLabel as string) || ""} onChange={(e) => update("buttonLabel", e.target.value)} />
                </Field>
                <Field label="Destination Link">
                  <input className={inputCls} value={(c.destinationLink as string) || ""} onChange={(e) => update("destinationLink", e.target.value)} />
                </Field>
                <Field label="Visual Style">
                  <select className={inputCls} value={(c.visualStyle as string) || "solid"} onChange={(e) => update("visualStyle", e.target.value)}>
                    <option value="solid">Solid Fill</option>
                    <option value="outline">Outline</option>
                  </select>
                </Field>
                <Field label="Alignment">
                  <select className={inputCls} value={(c.alignment as string) || "center"} onChange={(e) => update("alignment", e.target.value)}>
                    <option value="center">Center</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </Field>
                <Field label="Primary Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.primaryColor as string) || "#3b82f6"} onChange={(e) => update("primaryColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.primaryColor as string) || ""} onChange={(e) => update("primaryColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#ffffff"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                {blocksBelow.length > 0 && <JumpToField linkKey="destinationLink" />}
              </>
            )}

            {block.type === "card-icons" && (
              <>
                <Field label="Section Title">
                  <input className={inputCls} value={(c.sectionTitle as string) || ""} onChange={(e) => update("sectionTitle", e.target.value)} />
                </Field>
                <Field label="Columns (1–4)">
                  <select className={inputCls} value={String(c.columns || 3)} onChange={(e) => update("columns", Number(e.target.value))}>
                    {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </Field>
                <Field label="Icon Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.iconColor as string) || "#3b82f6"} onChange={(e) => update("iconColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.iconColor as string) || ""} onChange={(e) => update("iconColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Cards">
                  {((c.cards as { icon: string; title: string; description: string }[]) || []).map((card, i) => (
                    <div key={i} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-slate-400">Card {i + 1}</span>
                        <button className="text-red-400 text-xs hover:text-red-300" onClick={() => { const cards = [...((c.cards as { icon: string; title: string; description: string }[]) || [])]; cards.splice(i, 1); onUpdate({ ...c, cards }); }}>Remove</button>
                      </div>
                      <input className={`${inputCls} mb-1`} placeholder="Lucide icon name (e.g. Zap)" value={card.icon} onChange={(e) => updateListItem("cards", i, "icon", e.target.value)} />
                      <input className={`${inputCls} mb-1`} placeholder="Title" value={card.title} onChange={(e) => updateListItem("cards", i, "title", e.target.value)} />
                      <input className={inputCls} placeholder="Description" value={card.description} onChange={(e) => updateListItem("cards", i, "description", e.target.value)} />
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const cards = [...((c.cards as { icon: string; title: string; description: string }[]) || []), { icon: "Star", title: "", description: "" }]; onUpdate({ ...c, cards }); }}>+ ADD CARD</button>
                  <p className="text-xs text-slate-500 mt-2">Icon names from <a href="https://lucide.dev" target="_blank" rel="noopener noreferrer" className="text-[#00D4AA] underline">lucide.dev</a></p>
                </Field>
              </>
            )}

            {block.type === "custom-header-code" && (
              <Field label="Code Content">
                <p className="text-xs text-amber-400 mb-2">⚠ This code will be injected into the page &lt;head&gt;. Be careful with script tags.</p>
                <textarea className={textareaCls} rows={10} value={(c.code as string) || ""} onChange={(e) => update("code", e.target.value)} placeholder="<!-- e.g. meta tags, font links, scripts -->" style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
              </Field>
            )}

            {block.type === "custom-html" && (
              <Field label="Code Content">
                <p className="text-xs text-amber-400 mb-2">⚠ This code will be injected into the page. Be careful with script tags.</p>
                <textarea className={textareaCls} rows={12} value={(c.code as string) || ""} onChange={(e) => update("code", e.target.value)} placeholder="<div>Your HTML here</div>" style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
              </Field>
            )}

            {block.type === "form-embed" && (
              <>
                <Field label="Section Headline (optional)">
                  <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} placeholder="e.g. Contact Us" />
                </Field>
                <Field label="Form Embed Code">
                  <p className="text-xs text-[#00D4AA] mb-2">📋 Paste your Jotform, Typeform, Google Form, or any HTML embed code below.</p>
                  <textarea className={textareaCls} rows={14} value={(c.embedCode as string) || ""} onChange={(e) => update("embedCode", e.target.value)} placeholder={"<script src=\"https://form.jotform.com/jsform/...\"></script>\nor\n<iframe src=\"https://form.jotform.com/...\"></iframe>"} style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent" />
                    <input className={inputCls} value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} placeholder="#ffffff" />
                  </div>
                </Field>
              </>
            )}

            {block.type === "embed-video" && (
              <>
                <Field label="YouTube URL">
                  <input className={inputCls} value={(c.youtubeUrl as string) || ""} onChange={(e) => update("youtubeUrl", e.target.value)} placeholder="https://www.youtube.com/watch?v=…" />
                </Field>
                <Field label="Or Iframe / Embed Code">
                  <textarea className={textareaCls} rows={5} value={(c.iframeCode as string) || ""} onChange={(e) => update("iframeCode", e.target.value)} placeholder="<iframe …></iframe>" style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
                </Field>
              </>
            )}

            {block.type === "faq-accordion" && (
              <>
                <Field label="Section Title">
                  <input className={inputCls} value={(c.sectionTitle as string) || ""} onChange={(e) => update("sectionTitle", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Questions Manager">
                  {((c.faqs as { question: string; answer: string }[]) || []).map((faq, i) => (
                    <div key={i} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-slate-400">FAQ {i + 1}</span>
                        <button className="text-red-400 text-xs" onClick={() => { const faqs = [...((c.faqs as { question: string; answer: string }[]) || [])]; faqs.splice(i, 1); onUpdate({ ...c, faqs }); }}>Remove</button>
                      </div>
                      <input className={`${inputCls} mb-1`} placeholder="Question" value={faq.question} onChange={(e) => updateListItem("faqs", i, "question", e.target.value)} />
                      <textarea className={textareaCls} rows={2} placeholder="Answer" value={faq.answer} onChange={(e) => updateListItem("faqs", i, "answer", e.target.value)} />
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const faqs = [...((c.faqs as { question: string; answer: string }[]) || []), { question: "", answer: "" }]; onUpdate({ ...c, faqs }); }}>+ ADD FAQ</button>
                </Field>
              </>
            )}

            {block.type === "featured-text-grid" && (
              <>
                <Field label="Left Hero Text">
                  <input className={inputCls} value={(c.leftHeroText as string) || ""} onChange={(e) => update("leftHeroText", e.target.value)} />
                </Field>
                <Field label="Right Description">
                  <RichTextarea rows={4} value={(c.rightDescription as string) || ""} onChange={(v) => update("rightDescription", v)} />
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#0f172a"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#f8fafc"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "footer-plain" && (
              <>
                <Field label="Copyright Text">
                  <input className={inputCls} value={(c.copyrightText as string) || ""} onChange={(e) => update("copyrightText", e.target.value)} />
                </Field>
                <Field label="Alignment">
                  <select className={inputCls} value={(c.alignment as string) || "center"} onChange={(e) => update("alignment", e.target.value)}>
                    <option value="center">Center</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </Field>
                <Field label="Heart Decoration">
                  <div className="flex items-center gap-2 mb-2">
                    <input type="checkbox" checked={(c.showHeart as boolean) !== false} onChange={(e) => update("showHeart", e.target.checked)} className="w-4 h-4 accent-[#00D4AA]" />
                    <span className="text-sm text-slate-300">Show Heart Icon</span>
                  </div>
                  <input className={inputCls} placeholder="Made with love text" value={(c.heartText as string) || ""} onChange={(e) => update("heartText", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#64748b"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "footer-terms" && (
              <>
                <Field label="Made With Text">
                  <input className={inputCls} value={(c.madeWithText as string) || ""} onChange={(e) => update("madeWithText", e.target.value)} />
                </Field>
                <Field label="Terms Label">
                  <input className={inputCls} value={(c.termsLabel as string) || "Terms"} onChange={(e) => update("termsLabel", e.target.value)} />
                </Field>
                <Field label="Terms Link">
                  <input className={inputCls} value={(c.termsHref as string) || "#"} onChange={(e) => update("termsHref", e.target.value)} />
                </Field>
                <Field label="Privacy Label">
                  <input className={inputCls} value={(c.privacyLabel as string) || "Privacy"} onChange={(e) => update("privacyLabel", e.target.value)} />
                </Field>
                <Field label="Privacy Link">
                  <input className={inputCls} value={(c.privacyHref as string) || "#"} onChange={(e) => update("privacyHref", e.target.value)} />
                </Field>
                <Field label="Contact Label">
                  <input className={inputCls} value={(c.contactLabel as string) || "Contact Us"} onChange={(e) => update("contactLabel", e.target.value)} />
                </Field>
                <Field label="Contact Link">
                  <input className={inputCls} value={(c.contactHref as string) || "#"} onChange={(e) => update("contactHref", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#111318"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#9ca3af"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Link Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.accentColor as string) || "#00D4AA"} onChange={(e) => update("accentColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.accentColor as string) || ""} onChange={(e) => update("accentColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "footer-with-columns" && (
              <>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#0f172a"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#94a3b8"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Columns">
                  {((c.columns as { heading: string; links: { label: string; href: string }[] }[]) || []).map((col, ci) => (
                    <div key={ci} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex gap-2 mb-2">
                        <input className={`${inputCls} flex-1`} placeholder="Column Heading" value={col.heading} onChange={(e) => { const cols = [...((c.columns as { heading: string; links: { label: string; href: string }[] }[]) || [])]; cols[ci] = { ...cols[ci], heading: e.target.value }; onUpdate({ ...c, columns: cols }); }} />
                        <button className="text-red-400 text-xs" onClick={() => { const cols = [...((c.columns as { heading: string; links: { label: string; href: string }[] }[]) || [])]; cols.splice(ci, 1); onUpdate({ ...c, columns: cols }); }}>✕</button>
                      </div>
                      {col.links.map((l, li) => (
                        <div key={li} className="flex gap-1 mb-1">
                          <input className={inputCls} placeholder="Label" value={l.label} onChange={(e) => { const cols = [...((c.columns as { heading: string; links: { label: string; href: string }[] }[]) || [])]; cols[ci].links[li] = { ...l, label: e.target.value }; onUpdate({ ...c, columns: cols }); }} />
                          <input className={inputCls} placeholder="URL" value={l.href} onChange={(e) => { const cols = [...((c.columns as { heading: string; links: { label: string; href: string }[] }[]) || [])]; cols[ci].links[li] = { ...l, href: e.target.value }; onUpdate({ ...c, columns: cols }); }} />
                          <button className="text-red-400 text-xs" onClick={() => { const cols = [...((c.columns as { heading: string; links: { label: string; href: string }[] }[]) || [])]; cols[ci].links.splice(li, 1); onUpdate({ ...c, columns: cols }); }}>✕</button>
                        </div>
                      ))}
                      <button className="text-[#00D4AA] text-xs hover:underline mt-1" onClick={() => { const cols = [...((c.columns as { heading: string; links: { label: string; href: string }[] }[]) || [])]; cols[ci].links.push({ label: "", href: "#" }); onUpdate({ ...c, columns: cols }); }}>+ ADD LINK</button>
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline mb-3" onClick={() => { const cols = [...((c.columns as { heading: string; links: { label: string; href: string }[] }[]) || []), { heading: "Column", links: [{ label: "Link", href: "#" }] }]; onUpdate({ ...c, columns: cols }); }}>+ ADD COLUMN</button>
                </Field>
                <Field label="Social Icons">
                  {((c.socials as { platform: string; href: string }[]) || []).map((s, si) => (
                    <div key={si} className="flex gap-1 mb-1">
                      <input className={inputCls} placeholder="Platform" value={s.platform} onChange={(e) => { const socials = [...((c.socials as { platform: string; href: string }[]) || [])]; socials[si] = { ...s, platform: e.target.value }; onUpdate({ ...c, socials }); }} />
                      <input className={inputCls} placeholder="URL" value={s.href} onChange={(e) => { const socials = [...((c.socials as { platform: string; href: string }[]) || [])]; socials[si] = { ...s, href: e.target.value }; onUpdate({ ...c, socials }); }} />
                      <button className="text-red-400 text-xs" onClick={() => { const socials = [...((c.socials as { platform: string; href: string }[]) || [])]; socials.splice(si, 1); onUpdate({ ...c, socials }); }}>✕</button>
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const socials = [...((c.socials as { platform: string; href: string }[]) || []), { platform: "Twitter", href: "#" }]; onUpdate({ ...c, socials }); }}>+ ADD SOCIAL ICON</button>
                </Field>
              </>
            )}

            {block.type === "full-width-callout" && (
              <>
                <Field label="Callout Text">
                  <input className={inputCls} value={(c.calloutText as string) || ""} onChange={(e) => update("calloutText", e.target.value)} />
                </Field>
                <Field label="Button Text">
                  <input className={inputCls} value={(c.buttonText as string) || ""} onChange={(e) => update("buttonText", e.target.value)} />
                </Field>
                <Field label="Button Link">
                  <input className={inputCls} value={(c.buttonLink as string) || ""} onChange={(e) => update("buttonLink", e.target.value)} />
                </Field>
                {blocksBelow.length > 0 && <JumpToField linkKey="buttonLink" />}
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#ffffff"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#3b82f6"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Button BG">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.buttonBg as string) || "#22c55e"} onChange={(e) => update("buttonBg", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.buttonBg as string) || ""} onChange={(e) => update("buttonBg", e.target.value)} />
                  </div>
                </Field>
                <Field label="Button Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.buttonTextColor as string) || "#ffffff"} onChange={(e) => update("buttonTextColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.buttonTextColor as string) || ""} onChange={(e) => update("buttonTextColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "google-adsense" && (
              <Field label="AdSense Code">
                <p className="text-xs text-amber-400 mb-2">⚠ Injected into the page. Be careful with script tags.</p>
                <textarea className={textareaCls} rows={10} value={(c.code as string) || ""} onChange={(e) => update("code", e.target.value)} placeholder="<!-- Google AdSense code -->" style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
              </Field>
            )}

            {block.type === "google-analytics" && (
              <Field label="Google Analytics Code">
                <p className="text-xs text-amber-400 mb-2">⚠ Injected into the page. Be careful with script tags.</p>
                <textarea className={textareaCls} rows={10} value={(c.code as string) || ""} onChange={(e) => update("code", e.target.value)} placeholder="<!-- Google tag (gtag.js) -->" style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
              </Field>
            )}

            {block.type === "hero-image" && (
              <>
                <Field label="Hero Image URL">
                  <input className={inputCls} value={(c.heroImageUrl as string) || ""} onChange={(e) => update("heroImageUrl", e.target.value)} placeholder="https://…" />
                </Field>
                <Field label="Hero Title">
                  <input className={inputCls} value={(c.heroTitle as string) || ""} onChange={(e) => update("heroTitle", e.target.value)} />
                </Field>
                <Field label="Subtitle">
                  <input className={inputCls} value={(c.subtitle as string) || ""} onChange={(e) => update("subtitle", e.target.value)} />
                </Field>
                <Field label="Image Size">
                  <select
                    className={inputCls}
                    value={(c.imageSize as string) || "1920x1080"}
                    onChange={(e) => update("imageSize", e.target.value)}
                  >
                    <option value="1920x1080">1920 × 1080 (Full HD)</option>
                    <option value="1280x720">1280 × 720 (HD)</option>
                  </select>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    💡 For best results use a <strong className="text-slate-300">1920×1080 px</strong> image (Full HD) or <strong className="text-slate-300">1280×720 px</strong> (HD). The canvas will perfectly fit the entire image — no cropping.
                  </p>
                </Field>
                <Field label="Overlay Darken (0 to 1)">
                  <input type="range" min={0} max={1} step={0.05} value={Number(c.overlayDarken) || 0.5} onChange={(e) => update("overlayDarken", parseFloat(e.target.value))} className="w-full accent-[#00D4AA]" />
                  <span className="text-xs text-slate-400">{Number(c.overlayDarken) || 0.5}</span>
                </Field>
              </>
            )}

            {block.type === "hero-text" && (
              <>
                <Field label="Headline Text">
                  <input className={inputCls} value={(c.headlineText as string) || ""} onChange={(e) => update("headlineText", e.target.value)} />
                </Field>
                <Field label="Sub-headline">
                  <input className={inputCls} value={(c.subHeadline as string) || ""} onChange={(e) => update("subHeadline", e.target.value)} />
                </Field>
                <Field label="Text Alignment">
                  <select className={inputCls} value={(c.textAlignment as string) || "center"} onChange={(e) => update("textAlignment", e.target.value)}>
                    <option value="center">Center</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#0f172a"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "image-block" && (
              <>
                <Field label="Layout">
                  <select className={inputCls} value={(c.layout as string) || "full"} onChange={(e) => update("layout", e.target.value)}>
                    <option value="full">Full Width (1 Image)</option>
                    <option value="two-col">2 Columns (2 Images)</option>
                    <option value="three-col">3 Columns (3 Images)</option>
                  </select>
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Image 1 URL">
                  <input className={inputCls} value={(c.imageUrl as string) || ""} onChange={(e) => update("imageUrl", e.target.value)} placeholder="https://…" />
                </Field>
                <Field label="Image 1 Alt">
                  <input className={inputCls} value={(c.alt1 as string) || ""} onChange={(e) => update("alt1", e.target.value)} />
                </Field>
                {((c.layout as string) === "full" || !(c.layout as string)) && (
                  <Field label="Alignment">
                    <select className={inputCls} value={(c.alignment as string) || "center"} onChange={(e) => update("alignment", e.target.value)}>
                      <option value="center">Center</option>
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                    </select>
                  </Field>
                )}
                {((c.layout as string) === "two-col" || (c.layout as string) === "three-col") && (
                  <>
                    <Field label="Image 2 URL">
                      <input className={inputCls} value={(c.imageUrl2 as string) || ""} onChange={(e) => update("imageUrl2", e.target.value)} placeholder="https://…" />
                    </Field>
                    <Field label="Image 2 Alt">
                      <input className={inputCls} value={(c.alt2 as string) || ""} onChange={(e) => update("alt2", e.target.value)} />
                    </Field>
                  </>
                )}
                {(c.layout as string) === "three-col" && (
                  <>
                    <Field label="Image 3 URL">
                      <input className={inputCls} value={(c.imageUrl3 as string) || ""} onChange={(e) => update("imageUrl3", e.target.value)} placeholder="https://…" />
                    </Field>
                    <Field label="Image 3 Alt">
                      <input className={inputCls} value={(c.alt3 as string) || ""} onChange={(e) => update("alt3", e.target.value)} />
                    </Field>
                  </>
                )}
              </>
            )}

            {block.type === "image-text" && (
              <>
                <Field label="Image Side">
                  <select className={inputCls} value={(c.imageSide as string) || "left"} onChange={(e) => update("imageSide", e.target.value)}>
                    <option value="left">Image Left, Text Right</option>
                    <option value="right">Text Left, Image Right</option>
                  </select>
                </Field>
                <Field label="Image URL">
                  <input className={inputCls} value={(c.imageUrl as string) || ""} onChange={(e) => update("imageUrl", e.target.value)} placeholder="https://…" />
                </Field>
                <Field label="Image Alt">
                  <input className={inputCls} value={(c.imageAlt as string) || ""} onChange={(e) => update("imageAlt", e.target.value)} />
                </Field>
                <Field label="Headline">
                  <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} />
                </Field>
                <Field label="Body Text">
                  <RichTextarea rows={4} value={(c.body as string) || ""} onChange={(v) => update("body", v)} />
                </Field>
                <Field label="Button Text">
                  <input className={inputCls} value={(c.ctaText as string) || ""} onChange={(e) => update("ctaText", e.target.value)} placeholder="Learn More" />
                </Field>
                <Field label="Button Link">
                  <input className={inputCls} value={(c.ctaHref as string) || ""} onChange={(e) => update("ctaHref", e.target.value)} placeholder="https://…" />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#111318"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Button Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.accentColor as string) || "#00D4AA"} onChange={(e) => update("accentColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.accentColor as string) || ""} onChange={(e) => update("accentColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "my-feed" && (
              <>
                <Field label="Feed Title">
                  <input className={inputCls} value={(c.feedTitle as string) || ""} onChange={(e) => update("feedTitle", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Feed Channels">
                  {((c.channels as { type: string; name: string; embedCode: string }[]) || []).map((ch, ci) => (
                    <div key={ci} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex gap-2 mb-1">
                        <select className={`${inputCls} flex-1`} value={ch.type} onChange={(e) => { const channels = [...((c.channels as { type: string; name: string; embedCode: string }[]) || [])]; channels[ci] = { ...ch, type: e.target.value }; onUpdate({ ...c, channels }); }}>
                          <option value="RSS / Blog Feed">RSS / Blog Feed</option>
                          <option value="Facebook">Facebook</option>
                          <option value="Twitter">Twitter</option>
                          <option value="LinkedIn">LinkedIn</option>
                          <option value="Pinterest">Pinterest</option>
                          <option value="Instagram">Instagram</option>
                        </select>
                        <button className="text-red-400 text-xs" onClick={() => { const channels = [...((c.channels as { type: string; name: string; embedCode: string }[]) || [])]; channels.splice(ci, 1); onUpdate({ ...c, channels }); }}>✕</button>
                      </div>
                      <input className={`${inputCls} mb-1`} placeholder="Channel Name" value={ch.name} onChange={(e) => { const channels = [...((c.channels as { type: string; name: string; embedCode: string }[]) || [])]; channels[ci] = { ...ch, name: e.target.value }; onUpdate({ ...c, channels }); }} />
                      <textarea className={textareaCls} rows={3} placeholder="Embed Iframe Code" value={ch.embedCode} onChange={(e) => { const channels = [...((c.channels as { type: string; name: string; embedCode: string }[]) || [])]; channels[ci] = { ...ch, embedCode: e.target.value }; onUpdate({ ...c, channels }); }} style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const channels = [...((c.channels as { type: string; name: string; embedCode: string }[]) || []), { type: "RSS / Blog Feed", name: "", embedCode: "" }]; onUpdate({ ...c, channels }); }}>+ ADD CHANNEL</button>
                </Field>
              </>
            )}

            {block.type === "my-stream" && (
              <>
                <Field label="Station Name">
                  <input className={inputCls} value={(c.stationName as string) || ""} onChange={(e) => update("stationName", e.target.value)} />
                </Field>
                <Field label="RadioJar Stream ID">
                  <input
                    className={inputCls}
                    value={(c.radiojarStreamName as string) || ""}
                    onChange={(e) => update("radiojarStreamName", e.target.value)}
                    placeholder="e.g. 98mxa4t2c0nwv"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    The stream ID from your RadioJar URL — e.g. <code className="text-slate-400">stream.radiojar.com/<strong>98mxa4t2c0nwv</strong></code>
                  </p>
                </Field>
                <Field label="Player Accent Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.playerAccentColor as string) || "#3b82f6"} onChange={(e) => update("playerAccentColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.playerAccentColor as string) || ""} onChange={(e) => update("playerAccentColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Player Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.playerBgColor as string) || "#1e293b"} onChange={(e) => update("playerBgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.playerBgColor as string) || ""} onChange={(e) => update("playerBgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Station Name Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.stationNameColor as string) || "#ffffff"} onChange={(e) => update("stationNameColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.stationNameColor as string) || ""} onChange={(e) => update("stationNameColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Section BG Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.sectionBgColor as string) || "#f8fafc"} onChange={(e) => update("sectionBgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.sectionBgColor as string) || ""} onChange={(e) => update("sectionBgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Player Alignment">
                  <select className={inputCls} value={(c.playerAlign as string) || "center"} onChange={(e) => update("playerAlign", e.target.value)}>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </Field>
              </>
            )}

            {(block.type === "radiojar-player" || block.type === "aiir-player" || block.type === "live365-player" || block.type === "radiokingo-player" || block.type === "zenofm-player" || block.type === "other-radio-player") && (() => {
              const serviceLabel: Record<string, string> = {
                "radiojar-player": "RadioJar",
                "aiir-player": "Aiir.com",
                "live365-player": "Live365",
                "radiokingo-player": "Radio Kingo",
                "zenofm-player": "Zeno.fm",
                "other-radio-player": "your radio service",
              };
              const label = serviceLabel[block.type] || "your radio service";
              return (
                <>
                  <Field label="Iframe Embed Code">
                    <textarea
                      className={textareaCls}
                      rows={8}
                      value={(c.iframeCode as string) || ""}
                      onChange={(e) => update("iframeCode", e.target.value)}
                      placeholder={`Paste the <iframe> embed code from ${label} here`}
                      style={{ fontFamily: "monospace", fontSize: "0.8rem" }}
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Get this code from your {label} dashboard. Paste the full <code className="text-slate-400">&lt;iframe&gt;</code> tag as-is.
                    </p>
                  </Field>
                  <Field label="Section Background Color">
                    <div className="flex gap-2 items-center">
                      <input type="color" value={(c.sectionBgColor as string) || "#ffffff"} onChange={(e) => update("sectionBgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                      <input className={inputCls} value={(c.sectionBgColor as string) || ""} onChange={(e) => update("sectionBgColor", e.target.value)} />
                    </div>
                  </Field>
                  <Field label="Player Alignment">
                    <select className={inputCls} value={(c.playerAlign as string) || "center"} onChange={(e) => update("playerAlign", e.target.value)}>
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </Field>
                </>
              );
            })()}

            {block.type === "other-analytics" && (
              <Field label="Code Content">
                <p className="text-xs text-amber-400 mb-2">⚠ Injected into the page. Be careful with script tags.</p>
                <textarea className={textareaCls} rows={10} value={(c.code as string) || ""} onChange={(e) => update("code", e.target.value)} placeholder="<!-- Analytics / tracking code -->" style={{ fontFamily: "monospace", fontSize: "0.8rem" }} />
              </Field>
            )}

            {block.type === "picture-gallery" && (
              <>
                <Field label="Gallery Heading">
                  <input className={inputCls} value={(c.galleryHeading as string) || ""} onChange={(e) => update("galleryHeading", e.target.value)} />
                </Field>
                <Field label="Layout Columns">
                  <select className={inputCls} value={String(c.columns || 3)} onChange={(e) => update("columns", Number(e.target.value))}>
                    {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Photos Manager">
                  {((c.photos as { url: string; caption: string }[]) || []).map((photo, pi) => (
                    <div key={pi} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-slate-400">Photo {pi + 1}</span>
                        <button className="text-red-400 text-xs" onClick={() => { const photos = [...((c.photos as { url: string; caption: string }[]) || [])]; photos.splice(pi, 1); onUpdate({ ...c, photos }); }}>✕</button>
                      </div>
                      <input className={`${inputCls} mb-1`} placeholder="Image URL" value={photo.url} onChange={(e) => updateListItem("photos", pi, "url", e.target.value)} />
                      <div className="relative">
                        <input className={inputCls} placeholder="Caption (optional, max 50 chars)" value={photo.caption} maxLength={50} onChange={(e) => updateListItem("photos", pi, "caption", e.target.value.slice(0, 50))} />
                        <span className={`absolute right-2 top-1/2 -translate-y-1/2 text-[10px] ${(photo.caption || "").length >= 50 ? "text-amber-400" : "text-slate-600"}`}>{(photo.caption || "").length}/50</span>
                      </div>
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const photos = [...((c.photos as { url: string; caption: string }[]) || []), { url: "", caption: "" }]; onUpdate({ ...c, photos }); }}>+ ADD PHOTO</button>
                </Field>
              </>
            )}

            {block.type === "pricing-table" && (
              <>
                <Field label="Section Title">
                  <input className={inputCls} value={(c.sectionTitle as string) || ""} onChange={(e) => update("sectionTitle", e.target.value)} />
                </Field>
                <Field label="Subtitle">
                  <input className={inputCls} value={(c.subtitle as string) || ""} onChange={(e) => update("subtitle", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#f8fafc"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Plans Manager">
                  {((c.plans as { name: string; price: string; features: string[]; isPopular: boolean }[]) || []).map((plan, pi) => (
                    <div key={pi} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex justify-between mb-2">
                        <span className="text-xs text-slate-400">Plan {pi + 1}</span>
                        <button className="text-red-400 text-xs" onClick={() => { const plans = [...((c.plans as { name: string; price: string; features: string[]; isPopular: boolean }[]) || [])]; plans.splice(pi, 1); onUpdate({ ...c, plans }); }}>✕</button>
                      </div>
                      <input className={`${inputCls} mb-1`} placeholder="Plan name" value={plan.name} onChange={(e) => updateListItem("plans", pi, "name", e.target.value)} />
                      <input className={`${inputCls} mb-1`} placeholder="Price (e.g. 99)" value={plan.price} onChange={(e) => updateListItem("plans", pi, "price", e.target.value)} />
                      <div className="mb-1">
                        <label className="text-xs text-slate-500 block mb-1">Features (one per line)</label>
                        <textarea className={textareaCls} rows={3} value={(plan.features || []).join("\n")} onChange={(e) => { const plans = [...((c.plans as { name: string; price: string; features: string[]; isPopular: boolean }[]) || [])]; plans[pi] = { ...plan, features: e.target.value.split("\n").filter(Boolean) }; onUpdate({ ...c, plans }); }} />
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" checked={plan.isPopular || false} onChange={(e) => { const plans = [...((c.plans as { name: string; price: string; features: string[]; isPopular: boolean }[]) || [])]; plans[pi] = { ...plan, isPopular: e.target.checked }; onUpdate({ ...c, plans }); }} className="w-4 h-4 accent-[#00D4AA]" />
                        <span className="text-xs text-slate-300">Highlight as Popular</span>
                      </div>
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const plans = [...((c.plans as { name: string; price: string; features: string[]; isPopular: boolean }[]) || []), { name: "", price: "", features: [], isPopular: false }]; onUpdate({ ...c, plans }); }}>+ ADD PRICING PLAN</button>
                </Field>
              </>
            )}

            {block.type === "regular-text" && (
              <>
                <Field label="Headline (H2)">
                  <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} placeholder="Optional heading" />
                </Field>
                <Field label="Body Content">
                  <RichTextarea
                    rows={8}
                    value={(c.bodyContent as string) || ""}
                    onChange={(v) => update("bodyContent", v)}
                    placeholder="Type your text here. Press Enter to start a new paragraph."
                  />
                </Field>
                <Field label="Alignment">
                  <select className={inputCls} value={(c.alignment as string) || "left"} onChange={(e) => update("alignment", e.target.value)}>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </Field>
                <Field label="List Style">
                  <select className={inputCls} value={(c.listStyle as string) || "none"} onChange={(e) => update("listStyle", e.target.value)}>
                    <option value="none">None</option>
                    <option value="bullet">Bullet</option>
                    <option value="ordered">Ordered</option>
                  </select>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#475569"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "share-this-page" && (
              <>
                <Field label="Widget Title">
                  <input className={inputCls} value={(c.widgetTitle as string) || ""} onChange={(e) => update("widgetTitle", e.target.value)} />
                </Field>
                <Field label="Alignment">
                  <select className={inputCls} value={(c.alignment as string) || "center"} onChange={(e) => update("alignment", e.target.value)}>
                    <option value="center">Center</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </Field>
                <Field label="Active Channels">
                  {[
                    { key: "twitter", label: "Twitter" },
                    { key: "facebook", label: "Facebook" },
                    { key: "whatsapp", label: "WhatsApp" },
                    { key: "email", label: "Email" },
                    { key: "linkedin", label: "LinkedIn" },
                    { key: "copylink", label: "Copy Link" },
                  ].map(ch => {
                    const channels = (c.channels as string[]) || [];
                    return (
                      <div key={ch.key} className="flex items-center gap-2 mb-1">
                        <input
                          type="checkbox"
                          checked={channels.includes(ch.key)}
                          onChange={(e) => {
                            const updated = e.target.checked
                              ? [...channels, ch.key]
                              : channels.filter(x => x !== ch.key);
                            update("channels", updated);
                          }}
                          className="w-4 h-4 accent-[#00D4AA]"
                        />
                        <span className="text-sm text-slate-300">{ch.label}</span>
                      </div>
                    );
                  })}
                </Field>
                <Field label="Widget BG">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.widgetBg as string) || "#f8fafc"} onChange={(e) => update("widgetBg", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.widgetBg as string) || ""} onChange={(e) => update("widgetBg", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "site-nav-menu" && (
              <>
                <Field label="Sticky Positioning">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={(c.sticky as boolean) !== false} onChange={(e) => update("sticky", e.target.checked)} className="w-4 h-4 accent-[#00D4AA]" />
                    <span className="text-sm text-slate-300">Enabled</span>
                  </div>
                </Field>
                <Field label="Logo Type">
                  <select className={inputCls} value={(c.logoType as string) || "text"} onChange={(e) => update("logoType", e.target.value)}>
                    <option value="text">Text Logo</option>
                    <option value="image">Image Logo</option>
                  </select>
                </Field>
                <Field label="Logo Text / Image URL">
                  <input className={inputCls} value={(c.logoText as string) || ""} onChange={(e) => update("logoText", e.target.value)} />
                  {((c.logoType as string) || "text") === "image" && (
                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                      💡 Optimal logo size: <span className="text-slate-400">160 × 40 px</span> (4:1 ratio). PNG or SVG with a transparent background works best. Max 80px tall recommended to keep the nav bar compact.
                    </p>
                  )}
                </Field>
                <Field label="Logo Link URL">
                  <input className={inputCls} value={(c.logoLinkUrl as string) || ""} onChange={(e) => update("logoLinkUrl", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#0f172a"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Nav Font">
                  <select
                    className={`${inputCls} cursor-pointer`}
                    value={(c.navFontFamily as string) || "system-ui, -apple-system, sans-serif"}
                    onChange={(e) => update("navFontFamily", e.target.value)}
                  >
                    <optgroup label="— System —">
                      <option value="system-ui, -apple-system, sans-serif">System Default (system-ui, -apple-system, sans-serif)</option>
                    </optgroup>
                    <optgroup label="— Popular Sans-Serif —">
                      <option value="'Inter', sans-serif">Inter — Clean & Modern</option>
                      <option value="'Roboto', sans-serif">Roboto — Google's Standard</option>
                      <option value="'Open Sans', sans-serif">Open Sans — Friendly & Readable</option>
                      <option value="'Lato', sans-serif">Lato — Humanist & Warm</option>
                      <option value="'Montserrat', sans-serif">Montserrat — Bold & Geometric</option>
                      <option value="'Poppins', sans-serif">Poppins — Rounded & Friendly</option>
                      <option value="'Raleway', sans-serif">Raleway — Elegant & Thin</option>
                      <option value="'Nunito Sans', sans-serif">Nunito Sans — Soft & Approachable</option>
                      <option value="'DM Sans', sans-serif">DM Sans — Contemporary & Neutral</option>
                      <option value="'Outfit', sans-serif">Outfit — Sharp & Premium</option>
                      <option value="'Plus Jakarta Sans', sans-serif">Plus Jakarta Sans — Polished & Modern</option>
                      <option value="'Bricolage Grotesque', sans-serif">Bricolage Grotesque — Distinctive & Bold</option>
                      <option value="'Figtree', sans-serif">Figtree — Clean Neutral Grotesque</option>
                      <option value="'Geist', sans-serif">Geist — Minimal & Dev-Forward</option>
                    </optgroup>
                  </select>
                  <p className="mt-1.5 text-[10px] text-slate-500 leading-relaxed">
                    💡 These fonts load via Google Fonts. The selected font will be embedded automatically on export.
                  </p>
                </Field>
                <Field label="Navigation Links">
                  <NavLinkEditor
                    links={(c.links as { label: string; href: string }[]) || []}
                    pages={pages}
                    onChange={(links) => update("links", links)}
                  />
                </Field>
              </>
            )}

            {block.type === "social-links" && (
              <>
                <Field label="Twitter URL"><input className={inputCls} value={(c.twitterUrl as string) || ""} onChange={(e) => update("twitterUrl", e.target.value)} /></Field>
                <Field label="Facebook URL"><input className={inputCls} value={(c.facebookUrl as string) || ""} onChange={(e) => update("facebookUrl", e.target.value)} /></Field>
                <Field label="Instagram URL"><input className={inputCls} value={(c.instagramUrl as string) || ""} onChange={(e) => update("instagramUrl", e.target.value)} /></Field>
                <Field label="LinkedIn URL"><input className={inputCls} value={(c.linkedinUrl as string) || ""} onChange={(e) => update("linkedinUrl", e.target.value)} /></Field>
                <Field label="TikTok URL"><input className={inputCls} value={(c.tiktokUrl as string) || ""} onChange={(e) => update("tiktokUrl", e.target.value)} /></Field>
                <Field label="Alignment">
                  <select className={inputCls} value={(c.alignment as string) || "center"} onChange={(e) => update("alignment", e.target.value)}>
                    <option value="center">Center</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </Field>
              </>
            )}

            {block.type === "team-members" && (
              <>
                <Field label="Section Title">
                  <input className={inputCls} value={(c.sectionTitle as string) || ""} onChange={(e) => update("sectionTitle", e.target.value)} />
                </Field>
                <Field label="Section BG">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.sectionBg as string) || "#ffffff"} onChange={(e) => update("sectionBg", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.sectionBg as string) || ""} onChange={(e) => update("sectionBg", e.target.value)} />
                  </div>
                </Field>
                <Field label="Staff Manager">
                  {((c.members as { name: string; imageUrl: string; bio: string }[]) || []).map((m, mi) => (
                    <div key={mi} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-slate-400">Member {mi + 1}</span>
                        <button className="text-red-400 text-xs" onClick={() => { const members = [...((c.members as { name: string; imageUrl: string; bio: string }[]) || [])]; members.splice(mi, 1); onUpdate({ ...c, members }); }}>✕</button>
                      </div>
                      <input className={`${inputCls} mb-1`} placeholder="Name" value={m.name} onChange={(e) => updateListItem("members", mi, "name", e.target.value)} />
                      <input className={`${inputCls} mb-1`} placeholder="Image URL" value={m.imageUrl} onChange={(e) => updateListItem("members", mi, "imageUrl", e.target.value)} />
                      <input className={inputCls} placeholder="Bio" value={m.bio} onChange={(e) => updateListItem("members", mi, "bio", e.target.value)} />
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const members = [...((c.members as { name: string; imageUrl: string; bio: string }[]) || []), { name: "", imageUrl: "", bio: "" }]; onUpdate({ ...c, members }); }}>+ ADD TEAM MEMBER</button>
                </Field>
              </>
            )}

            {block.type === "testimonials-block" && (
              <>
                <Field label="Section Title">
                  <input className={inputCls} value={(c.sectionTitle as string) || ""} onChange={(e) => update("sectionTitle", e.target.value)} />
                </Field>
                <Field label="Testimonials">
                  {((c.testimonials as { quote: string; author: string; avatarUrl: string }[]) || []).map((t, ti) => (
                    <div key={ti} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-slate-400">#{ti + 1}</span>
                        <button className="text-red-400 text-xs" onClick={() => { const testimonials = [...((c.testimonials as { quote: string; author: string; avatarUrl: string }[]) || [])]; testimonials.splice(ti, 1); onUpdate({ ...c, testimonials }); }}>✕</button>
                      </div>
                      <textarea className={`${textareaCls} mb-1`} rows={2} placeholder="Quote text" value={t.quote} onChange={(e) => updateListItem("testimonials", ti, "quote", e.target.value)} />
                      <input className={`${inputCls} mb-1`} placeholder="Author name" value={t.author} onChange={(e) => updateListItem("testimonials", ti, "author", e.target.value)} />
                      <input className={inputCls} placeholder="Avatar Image URL (optional)" value={t.avatarUrl} onChange={(e) => updateListItem("testimonials", ti, "avatarUrl", e.target.value)} />
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const testimonials = [...((c.testimonials as { quote: string; author: string; avatarUrl: string }[]) || []), { quote: "", author: "", avatarUrl: "" }]; onUpdate({ ...c, testimonials }); }}>+ ADD TESTIMONIAL</button>
                </Field>
              </>
            )}

            {block.type === "text-columns" && (
              <>
                <Field label="Column Layout">
                  <select className={inputCls} value={String(c.columnLayout || "2")} onChange={(e) => {
                    const n = Number(e.target.value);
                    const existing = (c.columns as { content: string }[]) || [];
                    const updated = Array.from({ length: n }, (_, i) => existing[i] || { content: "" });
                    onUpdate({ ...c, columnLayout: e.target.value, columns: updated });
                  }}>
                    <option value="1">1 Column (Full Width)</option>
                    <option value="2">2 Columns</option>
                    <option value="3">3 Columns</option>
                    <option value="4">4 Columns</option>
                  </select>
                </Field>
                {((c.columns as { content: string }[]) || []).map((col, ci) => (
                  <Field key={ci} label={`Content Column ${ci + 1}`}>
                    <RichTextarea rows={5} value={col.content} onChange={(v) => { const cols = [...((c.columns as { content: string }[]) || [])]; cols[ci] = { content: v }; onUpdate({ ...c, columns: cols }); }} />
                  </Field>
                ))}
              </>
            )}

            {block.type === "video-gallery-rows" && (
              <>
                <Field label="Section Heading">
                  <input className={inputCls} value={(c.sectionHeading as string) || ""} onChange={(e) => update("sectionHeading", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#0f172a"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Rows Manager">
                  {((c.rows as { category: string; videos: { embedCode: string; description: string }[] }[]) || []).map((row, ri) => (
                    <div key={ri} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex gap-2 mb-2">
                        <input className={`${inputCls} flex-1`} placeholder="Category / Row Name" value={row.category} onChange={(e) => { const rows = [...((c.rows as { category: string; videos: { embedCode: string; description: string }[] }[]) || [])]; rows[ri] = { ...row, category: e.target.value }; onUpdate({ ...c, rows }); }} />
                        <button className="text-red-400 text-xs" onClick={() => { const rows = [...((c.rows as { category: string; videos: { embedCode: string; description: string }[] }[]) || [])]; rows.splice(ri, 1); onUpdate({ ...c, rows }); }}>✕</button>
                      </div>
                      {row.videos.map((v, vi) => (
                        <div key={vi} className="mb-2 pl-2 border-l-2 border-slate-700">
                          <div className="flex justify-between mb-1">
                            <span className="text-xs text-slate-500">Video {vi + 1}</span>
                            <button className="text-red-400 text-xs" onClick={() => { const rows = [...((c.rows as { category: string; videos: { embedCode: string; description: string }[] }[]) || [])]; rows[ri].videos.splice(vi, 1); onUpdate({ ...c, rows }); }}>✕</button>
                          </div>
                          <textarea className={`${textareaCls} mb-1`} rows={2} placeholder="YouTube/Vimeo Iframe Code" value={v.embedCode} onChange={(e) => { const rows = [...((c.rows as { category: string; videos: { embedCode: string; description: string }[] }[]) || [])]; rows[ri].videos[vi] = { ...v, embedCode: e.target.value }; onUpdate({ ...c, rows }); }} style={{ fontFamily: "monospace", fontSize: "0.75rem" }} />
                          <input className={inputCls} placeholder="Short Description" value={v.description} onChange={(e) => { const rows = [...((c.rows as { category: string; videos: { embedCode: string; description: string }[] }[]) || [])]; rows[ri].videos[vi] = { ...v, description: e.target.value }; onUpdate({ ...c, rows }); }} />
                        </div>
                      ))}
                      <button className="text-[#00D4AA] text-xs hover:underline mt-1" onClick={() => { const rows = [...((c.rows as { category: string; videos: { embedCode: string; description: string }[] }[]) || [])]; rows[ri].videos.push({ embedCode: "", description: "" }); onUpdate({ ...c, rows }); }}>+ ADD VIDEO TO ROW</button>
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const rows = [...((c.rows as { category: string; videos: { embedCode: string; description: string }[] }[]) || []), { category: "New Category", videos: [] }]; onUpdate({ ...c, rows }); }}>+ ADD NEW CATEGORY ROW</button>
                </Field>
              </>
            )}

            {block.type === "web-feature-cards" && (
              <>
                <Field label="Section Title">
                  <input className={inputCls} value={(c.sectionTitle as string) || ""} onChange={(e) => update("sectionTitle", e.target.value)} />
                </Field>
                <Field label="Layout Columns">
                  <select className={inputCls} value={String(c.columns || 2)} onChange={(e) => update("columns", Number(e.target.value))}>
                    {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#f8fafc"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Cards Manager">
                  {((c.cards as { imageUrl: string; title: string; description: string }[]) || []).map((card, ci) => (
                    <div key={ci} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-slate-400">Card {ci + 1}</span>
                        <button className="text-red-400 text-xs" onClick={() => { const cards = [...((c.cards as { imageUrl: string; title: string; description: string }[]) || [])]; cards.splice(ci, 1); onUpdate({ ...c, cards }); }}>✕</button>
                      </div>
                      <input className={`${inputCls} mb-1`} placeholder="Image URL" value={card.imageUrl} onChange={(e) => updateListItem("cards", ci, "imageUrl", e.target.value)} />
                      <input className={`${inputCls} mb-1`} placeholder="Title" value={card.title} onChange={(e) => updateListItem("cards", ci, "title", e.target.value)} />
                      <input className={inputCls} placeholder="Description" value={card.description} onChange={(e) => updateListItem("cards", ci, "description", e.target.value)} />
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => { const cards = [...((c.cards as { imageUrl: string; title: string; description: string }[]) || []), { imageUrl: "", title: "", description: "" }]; onUpdate({ ...c, cards }); }}>+ ADD CARD</button>
                </Field>
              </>
            )}

            {block.type === "website-seo" && (
              <>
                <Field label="Internal Name">
                  <input className={inputCls} value={(c.internalName as string) || ""} onChange={(e) => update("internalName", e.target.value)} />
                </Field>
                <Field label="URL Slug">
                  <input className={inputCls} value={(c.urlSlug as string) || ""} onChange={(e) => update("urlSlug", e.target.value)} placeholder="e.g. index or about" />
                </Field>
                <Field label="SEO Title">
                  <input className={inputCls} value={(c.seoTitle as string) || ""} onChange={(e) => update("seoTitle", e.target.value)} />
                </Field>
                <Field label="SEO Description">
                  <textarea className={textareaCls} rows={3} value={(c.seoDescription as string) || ""} onChange={(e) => update("seoDescription", e.target.value)} />
                </Field>
              </>
            )}

            {block.type === "map-embed" && (
              <>
                <Field label="Section Heading">
                  <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} placeholder="e.g. Find Us" />
                </Field>
                <Field label="Address or ZIP Code" hint="Enter a street address, city, or ZIP to preview the location. This generates a Google Maps embed URL.">
                  <div className="flex gap-2">
                    <input className={inputCls} value={(c.addressSearch as string) || ""} onChange={(e) => update("addressSearch", e.target.value)} placeholder="e.g. 123 Main St, New York, NY" />
                    <button
                      className="px-3 py-1.5 bg-[#00D4AA] text-[#111318] text-xs font-bold rounded shrink-0"
                      onClick={() => {
                        const addr = encodeURIComponent((c.addressSearch as string) || "");
                        if (addr) update("mapUrl", `https://www.google.com/maps/embed/v1/place?key=AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY&q=${addr}`);
                      }}
                    >Search</button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Or paste a Google Maps embed URL directly below.</p>
                </Field>
                <Field label="Map Embed URL or Iframe Code" hint="Paste a Google Maps embed URL (from Share → Embed) or paste the full iframe code">
                  <textarea className={textareaCls} rows={4} value={(c.mapUrl as string) || ""} onChange={(e) => {
                    const val = e.target.value;
                    // Extract src from iframe if user pastes a full iframe tag
                    const srcMatch = val.match(/src=["']([^"']+)["']/);
                    if (srcMatch && val.includes("<iframe")) {
                      update("mapUrl", srcMatch[1]);
                    } else {
                      update("mapUrl", val);
                    }
                  }} placeholder="https://www.google.com/maps/embed?pb=…" />
                </Field>
                <Field label="Map Height (px)">
                  <input className={inputCls} type="number" value={(c.height as string) || "400"} onChange={(e) => update("height", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#ffffff"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-700" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
              </>
            )}

            {block.type === "features-grid" && (
              <>
                <Field label="Section Headline">
                  <input className={inputCls} value={(c.headline as string) || ""} onChange={(e) => update("headline", e.target.value)} />
                </Field>
                <Field label="Background Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.bgColor as string) || "#f9fafb"} onChange={(e) => update("bgColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-600" />
                    <input className={inputCls} value={(c.bgColor as string) || ""} onChange={(e) => update("bgColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Text Color">
                  <div className="flex gap-2 items-center">
                    <input type="color" value={(c.textColor as string) || "#111318"} onChange={(e) => update("textColor", e.target.value)} className="w-10 h-8 rounded cursor-pointer border border-slate-600" />
                    <input className={inputCls} value={(c.textColor as string) || ""} onChange={(e) => update("textColor", e.target.value)} />
                  </div>
                </Field>
                <Field label="Feature Cards">
                  {((c.features as { icon: string; title: string; description: string }[]) || []).map((feat, fi) => (
                    <div key={fi} className="mb-3 p-3 bg-[#111318] rounded-lg border border-slate-700">
                      <div className="flex justify-between mb-2">
                        <span className="text-xs text-slate-400">Feature {fi + 1}</span>
                        <button className="text-red-400 text-xs hover:text-red-300" onClick={() => {
                          const features = [...((c.features as { icon: string; title: string; description: string }[]) || [])];
                          features.splice(fi, 1);
                          onUpdate({ ...c, features });
                        }}>✕ Remove</button>
                      </div>
                      <input className={`${inputCls} mb-1`} placeholder="Icon emoji (e.g. ⚡)" value={feat.icon || ""} onChange={(e) => updateListItem("features", fi, "icon", e.target.value)} />
                      <input className={`${inputCls} mb-1`} placeholder="Feature title" value={feat.title || ""} onChange={(e) => updateListItem("features", fi, "title", e.target.value)} />
                      <textarea className={textareaCls} rows={2} placeholder="Feature description" value={feat.description || ""} onChange={(e) => updateListItem("features", fi, "description", e.target.value)} />
                    </div>
                  ))}
                  <button className="text-[#00D4AA] text-sm hover:underline" onClick={() => {
                    const features = [...((c.features as { icon: string; title: string; description: string }[]) || []), { icon: "⭐", title: "New Feature", description: "Describe this feature here." }];
                    onUpdate({ ...c, features });
                  }}>+ ADD FEATURE</button>
                </Field>
              </>
            )}

            {/* Fallback generic fields */}
            {!["ad-300x250","ad-728x90","app-store-links","big-numbered-list","block-quote","cta-button","card-icons","custom-header-code","custom-html","form-embed","embed-video","faq-accordion","featured-text-grid","features-grid","footer-plain","footer-social","footer-terms","footer-with-columns","full-width-callout","google-adsense","google-analytics","hero-image","hero-text","image-block","image-text","logo-bar","map-embed","my-feed","my-stream","radiojar-player","aiir-player","live365-player","radiokingo-player","zenofm-player","other-radio-player","newsletter","other-analytics","picture-gallery","pricing-table","regular-text","share-this-page","site-nav-menu","social-links","team-members","testimonials-block","text-columns","video-gallery-rows","web-feature-cards","website-seo"].includes(block.type) && (
              <>
                {Object.entries(c).map(([key, value]) => {
                  if (typeof value === "string" && !key.toLowerCase().includes("url")) {
                    return (
                      <Field key={key} label={key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}>
                        <input className={inputCls} value={value} onChange={(e) => update(key, e.target.value)} />
                      </Field>
                    );
                  }
                  return null;
                })}
              </>
            )}
          </>
        );
    }
  };

  return (
    <div className="fixed right-0 top-[56px] bottom-0 w-[340px] bg-[#1A1D24] border-l border-slate-800 z-40 flex flex-col shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
        <div>
          <div className="text-xs font-semibold text-[#00D4AA] uppercase tracking-wider mb-0.5">
            {def?.category}
          </div>
          <h3 className="text-sm font-bold text-white">{def?.name || block.type}</h3>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Fields */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {renderFields()}
      </div>
      {/* Responsive footer notice */}
      <div className="px-5 py-3 border-t border-slate-800 bg-[#111318]/50">
        <p className="text-[10px] text-slate-500 leading-relaxed">
          <span className="text-green-400 font-semibold">✓ 100% Responsive</span> — Every block automatically adapts to mobile, tablet, and desktop screens. No extra work needed.
        </p>
      </div>
    </div>
  );
};
