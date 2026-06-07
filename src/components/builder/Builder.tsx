import React, { useState, useCallback, useEffect, useRef } from "react";
import { TopBar } from "./TopBar";
import { LeftSidebar } from "./LeftSidebar";
import { Canvas } from "./Canvas";
import { ConfigDrawer } from "./ConfigDrawer";
import { CopyToPageModal } from "./CopyToPageModal";
import { DonationPopup } from "@/components/public/DonationPopup";
import { BlockDefinition, BlockInstance } from "@/types/builder";
import {
  loadState,
  saveState,
  getActiveProject,
  getActivePage,
  createProject,
  renameProject,
  deleteProject,
  duplicateProject,
  switchProject,
  addPage,
  renamePage,
  updatePage,
  deletePage,
  switchPage,
  reorderPages,
  addBlock,
  removeBlock,
  updateBlock,
  moveBlock,
  duplicateBlock,
  reorderBlocks,
  generateBlockId,
} from "@/lib/storage";
import { exportSiteAsZip } from "@/lib/export";
import { getBlockDefinition } from "@/data/blocks";

const MAX_HISTORY = 50;

export const Builder: React.FC = () => {
  const [state, setState] = useState(() => loadState());
  const [history, setHistory] = useState<ReturnType<typeof loadState>[]>([]);
  const [activeTab, setActiveTab] = useState<"blocks" | "pages" | "projects">("blocks");
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [draggingBlockDef, setDraggingBlockDef] = useState<BlockDefinition | null>(null);
  const [draggingOverIndex, setDraggingOverIndex] = useState<number | null>(null);
  const [draggingCanvasBlockId, setDraggingCanvasBlockId] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [savedIndicator, setSavedIndicator] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [viewMode, setViewMode] = useState<"desktop" | "tablet" | "tablet-landscape" | "phone" | "phone-landscape">("desktop");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [pendingInsertIndex, setPendingInsertIndex] = useState<number | null>(null);
  const [copyModalBlockId, setCopyModalBlockId] = useState<string | null>(null);
  // Add Page dialog
  const [addPageDialogOpen, setAddPageDialogOpen] = useState(false);
  const [newPageName, setNewPageName] = useState("");
  const [newPageShowInNav, setNewPageShowInNav] = useState(true);

  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Lock body scroll for the builder, restore on unmount
  useEffect(() => {
    document.body.classList.add("builder-active");
    return () => {
      document.body.classList.remove("builder-active");
    };
  }, []);

  // Safety save on page unload/refresh so no data is ever lost
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveState(state);
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [state]);

  const project = getActiveProject(state);
  const page = getActivePage(project);

  const triggerSave = useCallback((newState: typeof state) => {
    saveState(newState);
    setSavedIndicator(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSavedIndicator(false), 2000);
  }, []);

  const mutate = useCallback(
    (newState: typeof state) => {
      setState((prev) => {
        setHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), prev]);
        return newState;
      });
      triggerSave(newState);
    },
    [triggerSave]
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      const next = h.slice(0, -1);
      setState(prev);
      triggerSave(prev);
      return next;
    });
  }, [triggerSave]);

  // Keyboard shortcut: Ctrl+Z / Cmd+Z to undo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        const active = document.activeElement;
        const isTyping =
          active instanceof HTMLInputElement ||
          active instanceof HTMLTextAreaElement ||
          (active instanceof HTMLElement && active.isContentEditable);
        if (!isTyping) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo]);

  // Drag from sidebar
  const handleSidebarDragStart = useCallback((blockDef: BlockDefinition) => {
    setDraggingBlockDef(blockDef);
    setDraggingCanvasBlockId(null);
    setPendingInsertIndex(null);
  }, []);

  const handleDragOver = useCallback((index: number) => {
    setDraggingOverIndex(index);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDraggingOverIndex(null);
  }, []);

  const handleDrop = useCallback(
    (index: number) => {
      if (!draggingBlockDef) return;
      const def = getBlockDefinition(draggingBlockDef.type);
      if (!def) return;
      const NAV_TYPES = ["nav-simple", "nav-centered", "site-nav-menu"];
      let blockConfig = { ...def.defaultConfig };
      // When dropping a nav block, pre-populate links with all existing pages
      if (NAV_TYPES.includes(def.type) && project.pages.length > 0) {
        const pageLinks = project.pages.map((pg) => ({
          label: pg.name,
          href: pg.slug === "index" ? "index.html" : `${pg.slug}.html`,
        }));
        blockConfig = { ...blockConfig, links: pageLinks };
      }
      const newBlock: BlockInstance = {
        id: generateBlockId(),
        type: def.type,
        config: blockConfig,
      };
      const newState = addBlock(state, project.id, page.id, newBlock, index);
      mutate(newState);
      setSelectedBlockId(newBlock.id);
      setConfigOpen(true);
      setDraggingBlockDef(null);
      setDraggingOverIndex(null);
    },
    [draggingBlockDef, state, project.id, project.pages, page.id, mutate]
  );

  // Canvas block reorder
  const handleBlockDragStart = useCallback((blockId: string) => {
    setDraggingCanvasBlockId(blockId);
    setDraggingBlockDef(null);
  }, []);

  const handleBlockDrop = useCallback(
    (toIndex: number) => {
      if (!draggingCanvasBlockId) return;
      const blocks = [...page.blocks];
      const fromIndex = blocks.findIndex((b) => b.id === draggingCanvasBlockId);
      if (fromIndex === -1) return;
      const [removed] = blocks.splice(fromIndex, 1);
      const adjustedIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
      blocks.splice(adjustedIndex, 0, removed);
      const newState = reorderBlocks(state, project.id, page.id, blocks);
      mutate(newState);
      setDraggingCanvasBlockId(null);
      setDraggingOverIndex(null);
    },
    [draggingCanvasBlockId, page.blocks, state, project.id, page.id, mutate]
  );

  // Block actions
  const handleSelectBlock = useCallback((id: string) => {
    setSelectedBlockId(id);
  }, []);

  const handleEditBlock = useCallback((id: string) => {
    setSelectedBlockId(id);
    setConfigOpen(true);
  }, []);

  const handleMoveBlock = useCallback(
    (id: string, direction: "up" | "down") => {
      const newState = moveBlock(state, project.id, page.id, id, direction);
      mutate(newState);
    },
    [state, project.id, page.id, mutate]
  );

  const handleDuplicateBlock = useCallback(
    (id: string) => {
      const newState = duplicateBlock(state, project.id, page.id, id);
      mutate(newState);
    },
    [state, project.id, page.id, mutate]
  );

  // Copy to another page
  const handleCopyToPage = useCallback((id: string) => {
    setCopyModalBlockId(id);
  }, []);

  const handlePasteToPage = useCallback(
    (targetPageId: string) => {
      if (!copyModalBlockId) return;
      // Find the block in the current page
      const sourceBlock = page.blocks.find((b) => b.id === copyModalBlockId);
      if (!sourceBlock) return;
      // Deep-clone with a new id
      const newBlock: BlockInstance = {
        ...JSON.parse(JSON.stringify(sourceBlock)),
        id: generateBlockId(),
      };
      const newState = addBlock(state, project.id, targetPageId, newBlock);
      mutate(newState);
      setCopyModalBlockId(null);
    },
    [copyModalBlockId, page.blocks, state, project.id, mutate]
  );

  const handleDeleteBlock = useCallback(
    (id: string) => {
      const newState = removeBlock(state, project.id, page.id, id);
      mutate(newState);
      if (selectedBlockId === id) {
        setSelectedBlockId(null);
        setConfigOpen(false);
      }
    },
    [state, project.id, page.id, mutate, selectedBlockId]
  );

  const handleUpdateBlockConfig = useCallback(
    (config: Record<string, unknown>) => {
      if (!selectedBlockId) return;
      const newState = updateBlock(state, project.id, page.id, selectedBlockId, config);
      mutate(newState);
    },
    [state, project.id, page.id, selectedBlockId, mutate]
  );

  const handleCanvasClick = useCallback(() => {
    setSelectedBlockId(null);
    setConfigOpen(false);
  }, []);

  // Project actions
  const handleAddProject = useCallback(() => {
    const name = `Project ${state.projects.length + 1}`;
    const newState = createProject(state, name);
    mutate(newState);
    setSelectedBlockId(null);
    setConfigOpen(false);
  }, [state, mutate]);

  const handleRenameProject = useCallback(
    (name: string) => {
      const newState = renameProject(state, project.id, name);
      mutate(newState);
    },
    [state, project.id, mutate]
  );

  const handleDeleteProject = useCallback(
    (projectId: string) => {
      const newState = deleteProject(state, projectId);
      mutate(newState);
      setSelectedBlockId(null);
      setConfigOpen(false);
    },
    [state, mutate]
  );

  const handleDuplicateProject = useCallback(
    (projectId: string) => {
      const newState = duplicateProject(state, projectId);
      mutate(newState);
    },
    [state, mutate]
  );

  const handleSwitchProject = useCallback(
    (projectId: string) => {
      const newState = switchProject(state, projectId);
      mutate(newState);
      setSelectedBlockId(null);
      setConfigOpen(false);
    },
    [state, mutate]
  );

  const handleRenameProjectFromSidebar = useCallback(
    (projectId: string, name: string) => {
      const newState = renameProject(state, projectId, name);
      mutate(newState);
    },
    [state, mutate]
  );

  // Page actions
  const handleAddPage = useCallback(() => {
    setNewPageName(`Page ${project.pages.length + 1}`);
    setNewPageShowInNav(true);
    setAddPageDialogOpen(true);
  }, [project.pages.length]);

  const handleConfirmAddPage = useCallback((name: string, showInNav: boolean) => {
    const newState = addPage(state, project.id, name, showInNav);
    const newProject = getActiveProject(newState);
    const newPage = newProject.pages[newProject.pages.length - 1];
    let finalState = newState;
    const NAV_TYPES = ["nav-simple", "nav-centered", "site-nav-menu"];

    // Build the full updated links list (only pages with showInNav !== false)
    const allPageLinks = newProject.pages
      .filter((pg) => pg.showInNav !== false)
      .map((pg) => ({
        label: pg.name,
        href: pg.slug === "index" ? "index.html" : `${pg.slug}.html`,
      }));

    // Update nav links on all existing pages
    for (const pg of newProject.pages.filter((pg) => pg.id !== newPage.id)) {
      for (const blk of pg.blocks) {
        if (NAV_TYPES.includes(blk.type)) {
          finalState = updateBlock(finalState, newProject.id, pg.id, blk.id, {
            ...blk.config,
            links: allPageLinks,
          });
        }
      }
    }

    // Auto-copy nav block(s) to the new page from the first existing page that has one
    const sourceNavBlocks: BlockInstance[] = [];
    for (const pg of newProject.pages.filter((pg) => pg.id !== newPage.id)) {
      for (const blk of pg.blocks) {
        if (NAV_TYPES.includes(blk.type)) {
          sourceNavBlocks.push(blk);
          break;
        }
      }
      if (sourceNavBlocks.length > 0) break;
    }

    // Add nav block(s) to the new page at the top, with updated links
    for (const navBlk of sourceNavBlocks) {
      const copiedNav: BlockInstance = {
        id: generateBlockId(),
        type: navBlk.type,
        config: { ...navBlk.config, links: allPageLinks },
      };
      finalState = addBlock(finalState, newProject.id, newPage.id, copiedNav, 0);
    }

    mutate(finalState);
    setSelectedBlockId(null);
    setConfigOpen(false);
    setAddPageDialogOpen(false);
  }, [state, project.id, project.pages.length, mutate]);

  const handleRenamePage = useCallback(
    (pageId: string, name: string) => {
      // Find the old page to get its old slug
      const oldPage = project.pages.find((p) => p.id === pageId);
      const oldSlug = oldPage?.slug || "";
      const newSlug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
      // Rename the page first
      let newState = renamePage(state, project.id, pageId, name);
      // Update all nav links that pointed to the old slug/name
      const currentProject = getActiveProject(newState);
      const NAV_TYPES = ["nav-simple", "nav-centered", "site-nav-menu"];
      for (const pg of currentProject.pages) {
        for (const blk of pg.blocks) {
          if (NAV_TYPES.includes(blk.type)) {
            const links = (blk.config.links as { label: string; href: string }[]) || [];
            let changed = false;
            const updatedLinks = links.map((l) => {
              // Match by old slug (e.g. "page-3.html") or old name
              const matchesSlug = l.href === `${oldSlug}.html` || l.href === oldSlug;
              const matchesName = l.label === oldPage?.name;
              if (matchesSlug || matchesName) {
                changed = true;
                return { label: name, href: `${newSlug}.html` };
              }
              return l;
            });
            if (changed) {
              newState = updateBlock(newState, currentProject.id, pg.id, blk.id, { ...blk.config, links: updatedLinks });
            }
          }
        }
      }
      mutate(newState);
    },
    [state, project.id, project.pages, mutate]
  );

  const handleDeletePage = useCallback(
    (pageId: string) => {
      // Remove nav links pointing to this page before deleting
      const deletedPage = project.pages.find((p) => p.id === pageId);
      let newState = state;
      if (deletedPage) {
        const NAV_TYPES = ["nav-simple", "nav-centered", "site-nav-menu"];
        for (const pg of project.pages) {
          for (const blk of pg.blocks) {
            if (NAV_TYPES.includes(blk.type)) {
              const links = (blk.config.links as { label: string; href: string }[]) || [];
              const updatedLinks = links.filter(
                (l) => l.href !== `${deletedPage.slug}.html` && l.label !== deletedPage.name
              );
              if (updatedLinks.length !== links.length) {
                newState = updateBlock(newState, project.id, pg.id, blk.id, { ...blk.config, links: updatedLinks });
              }
            }
          }
        }
      }
      newState = deletePage(newState, project.id, pageId);
      mutate(newState);
      setSelectedBlockId(null);
      setConfigOpen(false);
    },
    [state, project.id, project.pages, mutate]
  );

  const handleUpdatePageSettings = useCallback(
    (pageId: string, updates: { showInNav?: boolean }) => {
      let newState = updatePage(state, project.id, pageId, updates);
      // Sync nav links across all pages based on new showInNav values
      const currentProject = getActiveProject(newState);
      const NAV_TYPES = ["nav-simple", "nav-centered", "site-nav-menu"];
      const allPageLinks = currentProject.pages
        .filter((pg) => pg.showInNav !== false)
        .map((pg) => ({
          label: pg.name,
          href: pg.slug === "index" ? "index.html" : `${pg.slug}.html`,
        }));
      for (const pg of currentProject.pages) {
        for (const blk of pg.blocks) {
          if (NAV_TYPES.includes(blk.type)) {
            newState = updateBlock(newState, currentProject.id, pg.id, blk.id, {
              ...blk.config,
              links: allPageLinks,
            });
          }
        }
      }
      mutate(newState);
    },
    [state, project.id, mutate]
  );

  const handleSwitchPage = useCallback(
    (pageId: string) => {
      const newState = switchPage(state, project.id, pageId);
      mutate(newState);
      setSelectedBlockId(null);
      setConfigOpen(false);
      setActiveTab("blocks");
    },
    [state, project.id, mutate]
  );

  const handleReorderPages = useCallback(
    (pages: import("@/types/builder").Page[]) => {
      const newState = reorderPages(state, project.id, pages);
      mutate(newState);
    },
    [state, project.id, mutate]
  );

  const handleExport = useCallback(async () => {
    await exportSiteAsZip(project);
  }, [project]);

  // Add block at index (opens sidebar to blocks tab, stores pending insert index)
  const handleAddBlockAt = useCallback((index: number) => {
    setPendingInsertIndex(index);
    setActiveTab("blocks");
    setConfigOpen(false);
    setSelectedBlockId(null);
  }, []);

  // Get selected block for config drawer
  const selectedBlock = selectedBlockId
    ? page.blocks.find((b) => b.id === selectedBlockId) || null
    : null;

  return (
    <div className={`flex flex-col h-screen overflow-hidden ${theme === "dark" ? "bg-[#111318]" : "bg-gray-100"}`}>
      <DonationPopup />
      <TopBar
        projectName={project.name}
        currentPageName={page.name}
        onRenameProject={handleRenameProject}
        onExport={handleExport}
        savedIndicator={savedIndicator}
        zoom={zoom}
        onZoomChange={setZoom}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        theme={theme}
        onThemeChange={setTheme}
        canUndo={history.length > 0}
        onUndo={handleUndo}
      />
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onDragStart={handleSidebarDragStart}
          pages={project.pages}
          activePageId={project.activePageId}
          onAddPage={handleAddPage}
          onRenamePage={handleRenamePage}
          onDeletePage={handleDeletePage}
          onSwitchPage={handleSwitchPage}
          onReorderPages={handleReorderPages}
          onUpdatePageSettings={handleUpdatePageSettings}
          projects={state.projects}
          activeProjectId={state.activeProjectId}
          onAddProject={handleAddProject}
          onRenameProject={handleRenameProjectFromSidebar}
          onDeleteProject={handleDeleteProject}
          onDuplicateProject={handleDuplicateProject}
          onSwitchProject={handleSwitchProject}
          pendingInsertIndex={pendingInsertIndex}
          currentPageBlockCount={page.blocks.length}
          onInsertBlock={(blockDef, index) => {
            const def = getBlockDefinition(blockDef.type);
            if (!def) return;
            const newBlock: BlockInstance = {
              id: generateBlockId(),
              type: def.type,
              config: { ...def.defaultConfig },
            };
            const newState = addBlock(state, project.id, page.id, newBlock, index);
            mutate(newState);
            setSelectedBlockId(newBlock.id);
            setConfigOpen(true);
            setPendingInsertIndex(null);
          }}
        />
        <Canvas
          blocks={page.blocks}
          selectedBlockId={selectedBlockId}
          draggingOverIndex={draggingOverIndex}
          zoom={zoom}
          viewMode={viewMode}
          theme={theme}
          pages={project.pages}
          onSelectBlock={handleSelectBlock}
          onMoveBlock={handleMoveBlock}
          onDuplicateBlock={handleDuplicateBlock}
          onDeleteBlock={handleDeleteBlock}
          onEditBlock={handleEditBlock}
          onCopyToPage={handleCopyToPage}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onCanvasClick={handleCanvasClick}
          onBlockDragStart={handleBlockDragStart}
          onBlockDrop={handleBlockDrop}
          onAddBlockAt={handleAddBlockAt}
          onNavigateToPage={handleSwitchPage}
        />
        {configOpen && selectedBlock && (
          <ConfigDrawer
            block={selectedBlock}
            onClose={() => setConfigOpen(false)}
            onUpdate={handleUpdateBlockConfig}
            pages={project.pages}
            allBlocks={page.blocks}
            blockIndex={page.blocks.findIndex((b) => b.id === selectedBlock.id)}
          />
        )}
        {copyModalBlockId && (
          <CopyToPageModal
            pages={project.pages}
            currentPageId={page.id}
            onClose={() => setCopyModalBlockId(null)}
            onSelectPage={handlePasteToPage}
          />
        )}
      </div>

      {/* Add Page Dialog */}
      {addPageDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setAddPageDialogOpen(false)} />
          <div className="relative bg-[#1A1D24] border border-slate-700 rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-white font-semibold text-base mb-1" style={{ fontFamily: "Syne, sans-serif" }}>New Page</h3>
            <p className="text-slate-400 text-xs mb-5">Set a name and choose whether to include this page in the navigation menu.</p>

            <div className="mb-4">
              <label className="block text-xs text-slate-400 font-medium mb-1.5">Page Name</label>
              <input
                autoFocus
                value={newPageName}
                onChange={(e) => setNewPageName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newPageName.trim()) handleConfirmAddPage(newPageName.trim(), newPageShowInNav);
                  if (e.key === "Escape") setAddPageDialogOpen(false);
                }}
                placeholder="e.g. About Us"
                className="w-full bg-[#111318] border border-slate-600 focus:border-[#00D4AA] rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
              />
            </div>

            <div className="mb-6 flex items-center gap-3 bg-[#111318] border border-slate-700 rounded-lg px-3 py-2.5">
              <button
                type="button"
                onClick={() => setNewPageShowInNav(!newPageShowInNav)}
                className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors ${newPageShowInNav ? "bg-[#00D4AA]" : "bg-slate-600"}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${newPageShowInNav ? "translate-x-4" : "translate-x-0.5"}`} />
              </button>
              <div>
                <p className="text-sm text-white font-medium">Show in navigation menu</p>
                <p className="text-[11px] text-slate-500 leading-tight">Add a link to this page in your site's nav bar</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setAddPageDialogOpen(false)}
                className="flex-1 py-2 rounded-lg border border-slate-600 text-slate-400 hover:text-white hover:border-slate-500 text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => { if (newPageName.trim()) handleConfirmAddPage(newPageName.trim(), newPageShowInNav); }}
                disabled={!newPageName.trim()}
                className="flex-1 py-2 rounded-lg bg-[#00D4AA] text-[#111318] font-semibold text-sm hover:bg-[#00bfa0] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Create Page
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
