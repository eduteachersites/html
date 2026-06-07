import React, { useState, useRef } from "react";
import {
  Layout,
  FileText,
  FolderOpen,
  Search,
  Plus,
  Trash2,
  Copy,
  Edit2,
  Check,
  GripVertical,
  Menu,
  AlignCenter,
  Grid,
  Type,
  Columns,
  Quote,
  Megaphone,
  HelpCircle,
  Users,
  BarChart2,
  Mail,
  DollarSign,
  Star,
  Clock,
  Minus,
  Image,
  Play,
  Building,
  ShoppingCart,
  Link,
  Send,
  Heart,
  Activity,
  Cookie,
  Share2,
  MapPin,
  Sliders,
  FileText as BlogIcon,
  Settings,
} from "lucide-react";
import { BLOCK_DEFINITIONS, BLOCK_CATEGORIES } from "@/data/blocks";
import { BlockDefinition, Page, Project } from "@/types/builder";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ICON_MAP: Record<string, any> = {
  Menu, AlignCenter, Layout, Grid, Type, Columns, Quote, Megaphone, HelpCircle,
  Users, BarChart2, Mail, DollarSign, Star, Clock, Minus, Image, Play, Building,
  ShoppingCart, Link, Send, Heart, Activity, Cookie, Share2, MapPin, Sliders,
  FileText, Images: Image,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getIcon(name: string): any {
  return ICON_MAP[name] || FileText;
}

interface LeftSidebarProps {
  activeTab: "blocks" | "pages" | "projects";
  onTabChange: (tab: "blocks" | "pages" | "projects") => void;
  onDragStart: (blockDef: BlockDefinition) => void;
  pages: Page[];
  activePageId: string;
  onAddPage: () => void;
  onRenamePage: (pageId: string, name: string) => void;
  onDeletePage: (pageId: string) => void;
  onSwitchPage: (pageId: string) => void;
  onReorderPages: (pages: Page[]) => void;
  onUpdatePageSettings: (pageId: string, updates: { showInNav?: boolean }) => void;
  projects: Project[];
  activeProjectId: string;
  onAddProject: () => void;
  onRenameProject: (projectId: string, name: string) => void;
  onDeleteProject: (projectId: string) => void;
  onDuplicateProject: (projectId: string) => void;
  onSwitchProject: (projectId: string) => void;
  pendingInsertIndex?: number | null;
  onInsertBlock?: (blockDef: BlockDefinition, index: number) => void;
  currentPageBlockCount?: number;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTab,
  onTabChange,
  onDragStart,
  pages,
  activePageId,
  onAddPage,
  onRenamePage,
  onDeletePage,
  onSwitchPage,
  onReorderPages,
  onUpdatePageSettings,
  projects,
  activeProjectId,
  onAddProject,
  onRenameProject,
  onDeleteProject,
  onDuplicateProject,
  onSwitchProject,
  pendingInsertIndex,
  onInsertBlock,
  currentPageBlockCount = 0,
}) => {
  const [blockSearch, setBlockSearch] = useState("");
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editingPageName, setEditingPageName] = useState("");
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [pageSettingsOpenId, setPageSettingsOpenId] = useState<string | null>(null);
  const pageDragIndex = useRef<number | null>(null);
  const [pageDragOverIndex, setPageDragOverIndex] = useState<number | null>(null);
  const [editingProjectName, setEditingProjectName] = useState("");

  const filteredBlocks = BLOCK_DEFINITIONS.filter(
    (b) =>
      !blockSearch ||
      b.name.toLowerCase().includes(blockSearch.toLowerCase()) ||
      b.category.toLowerCase().includes(blockSearch.toLowerCase())
  ).sort((a, b) => a.name.localeCompare(b.name));

  const tabs = [
    { id: "blocks" as const, label: "Blocks", icon: Layout },
    { id: "pages" as const, label: "Pages", icon: FileText },
    { id: "projects" as const, label: "Projects", icon: FolderOpen },
  ];

  return (
    <div className="w-[280px] flex-shrink-0 bg-[#1A1D24] border-r border-slate-800 flex flex-col h-full">
      {/* Tab Bar */}
      <div className="flex border-b border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-all relative ${
                isActive ? "text-[#00D4AA]" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Icon size={14} />
              {tab.label}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00D4AA]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* BLOCKS TAB */}
        {activeTab === "blocks" && (
          <>
            <div className="px-3 py-2.5 border-b border-slate-800">
              {pendingInsertIndex != null && (
                <div className="mb-2 px-2 py-1.5 bg-[#00D4AA]/10 border border-[#00D4AA]/30 rounded-md text-xs text-[#00D4AA] font-semibold text-center">
                  Click a block to insert it
                </div>
              )}
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search blocks..."
                  value={blockSearch}
                  onChange={(e) => setBlockSearch(e.target.value)}
                  className="w-full bg-[#111318] border border-slate-700 rounded-md pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00D4AA]"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto py-2">
              {BLOCK_CATEGORIES.map((cat) => {
                const catBlocks = filteredBlocks.filter((b) => b.category === cat);
                if (catBlocks.length === 0) return null;
                return (
                  <div key={cat} className="mb-1">
                    <div className="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      {cat}
                    </div>
                    {catBlocks.map((block) => {
                      const Icon = getIcon(block.icon);
                      return (
                        <div
                          key={block.type}
                          draggable
                          onDragStart={() => onDragStart(block)}
                          onClick={() => {
                            if (pendingInsertIndex != null && onInsertBlock) {
                              onInsertBlock(block, pendingInsertIndex);
                            }
                          }}
                          className={`flex items-center gap-2.5 px-3 py-2 mx-2 rounded-md cursor-grab active:cursor-grabbing hover:bg-[#21252E] group transition-colors border ${
                            pendingInsertIndex != null
                              ? "border-[#00D4AA]/30 hover:border-[#00D4AA] cursor-pointer"
                              : "border-transparent hover:border-slate-700"
                          }`}
                        >
                          <GripVertical size={12} className="text-slate-600 group-hover:text-slate-400 flex-shrink-0" />
                          <div className="w-6 h-6 rounded flex items-center justify-center bg-[#111318] flex-shrink-0">
                            <Icon size={12} className="text-[#00D4AA]" />
                          </div>
                          <span className="text-xs text-slate-300 group-hover:text-white font-medium truncate flex-1">
                            {block.name}
                          </span>
                          {pendingInsertIndex != null ? (
                            <Plus size={10} className="text-[#00D4AA] flex-shrink-0" />
                          ) : (
                            <button
                              title={`Add ${block.name} to page`}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onInsertBlock) {
                                  onInsertBlock(block, currentPageBlockCount);
                                }
                              }}
                              className="w-5 h-5 rounded flex items-center justify-center bg-[#00D4AA]/0 hover:bg-[#00D4AA] text-slate-600 hover:text-[#111318] transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
                            >
                              <Plus size={11} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* PAGES TAB */}
        {activeTab === "pages" && (
          <div className="flex-1 overflow-y-auto">
            <div className="p-3">
              <button
                onClick={onAddPage}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-dashed border-slate-600 text-slate-400 hover:text-[#00D4AA] hover:border-[#00D4AA] transition-colors text-xs font-semibold"
              >
                <Plus size={14} />
                Add Page
              </button>
            </div>
            <div className="px-2">
              {pages.map((page, pageIndex) => {
                const isActive = page.id === activePageId;
                const isEditing = editingPageId === page.id;
                const isDragOver = pageDragOverIndex === pageIndex;
                return (
                  <React.Fragment key={page.id}>
                  <div
                    draggable={!isEditing}
                    onDragStart={(e) => {
                      pageDragIndex.current = pageIndex;
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      setPageDragOverIndex(pageIndex);
                    }}
                    onDragLeave={() => setPageDragOverIndex(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setPageDragOverIndex(null);
                      const from = pageDragIndex.current;
                      if (from === null || from === pageIndex) return;
                      const reordered = [...pages];
                      const [moved] = reordered.splice(from, 1);
                      reordered.splice(pageIndex, 0, moved);
                      onReorderPages(reordered);
                      pageDragIndex.current = null;
                    }}
                    onDragEnd={() => {
                      setPageDragOverIndex(null);
                      pageDragIndex.current = null;
                    }}
                    onClick={() => !isEditing && onSwitchPage(page.id)}
                    className={`group flex items-center gap-2 px-3 py-2.5 rounded-md mb-1 cursor-pointer transition-colors ${
                      isDragOver
                        ? "border-t-2 border-[#00D4AA]"
                        : isActive
                        ? "bg-[#00D4AA]/10 border border-[#00D4AA]/30"
                        : "hover:bg-[#21252E] border border-transparent"
                    }`}
                  >
                    <GripVertical size={12} className="text-slate-600 group-hover:text-slate-400 flex-shrink-0 cursor-grab active:cursor-grabbing" />
                    <div className={`w-8 h-6 rounded flex-shrink-0 flex items-center justify-center text-[8px] font-bold ${isActive ? "bg-[#00D4AA] text-[#111318]" : "bg-slate-700 text-slate-400"}`}>
                      P
                    </div>
                    {isEditing ? (
                      <input
                        autoFocus
                        value={editingPageName}
                        onChange={(e) => setEditingPageName(e.target.value)}
                        onBlur={() => {
                          if (editingPageName.trim()) {
                            onRenamePage(page.id, editingPageName.trim());
                          }
                          setEditingPageId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            if (editingPageName.trim()) {
                              onRenamePage(page.id, editingPageName.trim());
                            }
                            setEditingPageId(null);
                          }
                          if (e.key === "Escape") setEditingPageId(null);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 bg-[#111318] border border-[#00D4AA] rounded px-2 py-0.5 text-xs text-white focus:outline-none"
                      />
                    ) : (
                      <div className="flex-1 min-w-0">
                        <span className={`block text-xs font-medium truncate ${isActive ? "text-[#00D4AA]" : "text-slate-300"}`}>
                          {page.name}
                        </span>
                        {isActive && (
                          <span className="text-[9px] text-[#00D4AA]/60 font-semibold uppercase tracking-wider">Editing</span>
                        )}
                        {page.showInNav === false && (
                          <span className="text-[9px] text-amber-500/80 font-medium">Hidden from nav</span>
                        )}
                      </div>
                    )}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPageId(page.id);
                          setEditingPageName(page.name);
                        }}
                        className="w-6 h-6 flex items-center justify-center rounded text-slate-500 hover:text-white hover:bg-slate-700"
                      >
                        <Edit2 size={10} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setPageSettingsOpenId(pageSettingsOpenId === page.id ? null : page.id);
                        }}
                        title="Page settings"
                        className={`w-6 h-6 flex items-center justify-center rounded hover:bg-slate-700 transition-colors ${pageSettingsOpenId === page.id ? "text-[#00D4AA]" : "text-slate-500 hover:text-white"}`}
                      >
                        <Settings size={10} />
                      </button>
                      {pages.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeletePage(page.id);
                          }}
                          className="w-6 h-6 flex items-center justify-center rounded text-slate-500 hover:text-red-400 hover:bg-slate-700"
                        >
                          <Trash2 size={10} />
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Inline Page Settings Panel */}
                  {pageSettingsOpenId === page.id && (
                    <div
                      className="mx-1 mb-2 bg-[#111318] border border-slate-700 rounded-lg p-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Page Settings</p>
                      {/* Show in nav toggle */}
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs text-white font-medium">Show in nav menu</p>
                          <p className="text-[10px] text-slate-500 leading-tight">Include a link in site navigation</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onUpdatePageSettings(page.id, { showInNav: page.showInNav === false ? true : false })}
                          className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors ${page.showInNav !== false ? "bg-[#00D4AA]" : "bg-slate-600"}`}
                        >
                          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${page.showInNav !== false ? "translate-x-4" : "translate-x-0.5"}`} />
                        </button>
                      </div>
                      {/* Page slug info */}
                      <div className="mt-2.5 pt-2.5 border-t border-slate-700/60">
                        <p className="text-[10px] text-slate-500">
                          <span className="text-slate-400">File:</span>{" "}
                          <span className="font-mono text-slate-300">{page.slug === "index" ? "index.html" : `${page.slug}.html`}</span>
                        </p>
                      </div>
                    </div>
                  )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {/* PROJECTS TAB */}
        {activeTab === "projects" && (
          <div className="flex-1 overflow-y-auto">
            <div className="p-3">
              <button
                onClick={onAddProject}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-dashed border-slate-600 text-slate-400 hover:text-[#00D4AA] hover:border-[#00D4AA] transition-colors text-xs font-semibold"
              >
                <Plus size={14} />
                New Project
              </button>
            </div>
            <div className="px-2">
              {projects.map((project) => {
                const isActive = project.id === activeProjectId;
                const isEditing = editingProjectId === project.id;
                return (
                  <div
                    key={project.id}
                    onClick={() => !isEditing && onSwitchProject(project.id)}
                    className={`group px-3 py-3 rounded-md mb-1.5 cursor-pointer transition-colors ${
                      isActive
                        ? "bg-[#00D4AA]/10 border border-[#00D4AA]/30"
                        : "hover:bg-[#21252E] border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isActive ? "bg-[#00D4AA]" : "bg-slate-600"}`} />
                      {isEditing ? (
                        <input
                          autoFocus
                          value={editingProjectName}
                          onChange={(e) => setEditingProjectName(e.target.value)}
                          onBlur={() => {
                            if (editingProjectName.trim()) {
                              onRenameProject(project.id, editingProjectName.trim());
                            }
                            setEditingProjectId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              if (editingProjectName.trim()) {
                                onRenameProject(project.id, editingProjectName.trim());
                              }
                              setEditingProjectId(null);
                            }
                            if (e.key === "Escape") setEditingProjectId(null);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 bg-[#111318] border border-[#00D4AA] rounded px-2 py-0.5 text-xs text-white focus:outline-none"
                        />
                      ) : (
                        <span className={`flex-1 text-xs font-semibold truncate ${isActive ? "text-[#00D4AA]" : "text-white"}`}>
                          {project.name}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 pl-4">
                        {project.pages.length} page{project.pages.length !== 1 ? "s" : ""} · {new Date(project.updatedAt).toLocaleDateString()}
                      </span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingProjectId(project.id);
                            setEditingProjectName(project.name);
                          }}
                          className="w-5 h-5 flex items-center justify-center rounded text-slate-500 hover:text-white hover:bg-slate-700"
                          title="Rename"
                        >
                          <Edit2 size={9} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicateProject(project.id);
                          }}
                          className="w-5 h-5 flex items-center justify-center rounded text-slate-500 hover:text-[#00D4AA] hover:bg-slate-700"
                          title="Duplicate"
                        >
                          <Copy size={9} />
                        </button>
                        {projects.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm(`Delete "${project.name}"? This cannot be undone.`)) {
                                onDeleteProject(project.id);
                              }
                            }}
                            className="w-5 h-5 flex items-center justify-center rounded text-slate-400 hover:text-red-400 hover:bg-red-400/10"
                            title="Delete project"
                          >
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
