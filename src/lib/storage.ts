import { BuilderState, Project, Page, BlockInstance } from "@/types/builder";

const STORAGE_KEY = "simple-html-sites-v1";
const STORAGE_BACKUP_KEY = "simple-html-sites-v1-backup";

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

function createDefaultPage(): Page {
  return {
    id: generateId(),
    name: "Home",
    slug: "index",
    blocks: [],
  };
}

function createDefaultProject(name = "My First Project"): Project {
  const page = createDefaultPage();
  return {
    id: generateId(),
    name,
    slug: slugify(name),
    pages: [page],
    activePageId: page.id,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function loadState(): BuilderState {
  // Try primary key first, then backup
  for (const key of [STORAGE_KEY, STORAGE_BACKUP_KEY]) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as BuilderState;
        if (parsed.projects && parsed.projects.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore parse errors, try next
    }
  }
  const project = createDefaultProject();
  const state: BuilderState = {
    projects: [project],
    activeProjectId: project.id,
  };
  saveState(state);
  return state;
}

export function saveState(state: BuilderState): void {
  const serialized = JSON.stringify(state);
  // Write to primary key
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Primary write failed (quota?), try clearing old backup and retry
    try {
      localStorage.removeItem(STORAGE_BACKUP_KEY);
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // truly out of space
    }
  }
  // Write backup copy for resilience
  try {
    localStorage.setItem(STORAGE_BACKUP_KEY, serialized);
  } catch {
    // backup write failed, ignore
  }
}

export function getActiveProject(state: BuilderState): Project {
  return state.projects.find((p) => p.id === state.activeProjectId) || state.projects[0];
}

export function getActivePage(project: Project): Page {
  return project.pages.find((p) => p.id === project.activePageId) || project.pages[0];
}

// Project mutations
export function createProject(state: BuilderState, name: string): BuilderState {
  const project = createDefaultProject(name);
  return {
    ...state,
    projects: [...state.projects, project],
    activeProjectId: project.id,
  };
}

export function renameProject(state: BuilderState, projectId: string, name: string): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id === projectId ? { ...p, name, slug: slugify(name), updatedAt: Date.now() } : p
    ),
  };
}

export function deleteProject(state: BuilderState, projectId: string): BuilderState {
  const remaining = state.projects.filter((p) => p.id !== projectId);
  if (remaining.length === 0) {
    const project = createDefaultProject();
    return { projects: [project], activeProjectId: project.id };
  }
  return {
    ...state,
    projects: remaining,
    activeProjectId: state.activeProjectId === projectId ? remaining[0].id : state.activeProjectId,
  };
}

export function duplicateProject(state: BuilderState, projectId: string): BuilderState {
  const project = state.projects.find((p) => p.id === projectId);
  if (!project) return state;
  const copy: Project = {
    ...JSON.parse(JSON.stringify(project)),
    id: generateId(),
    name: project.name + " (Copy)",
    slug: slugify(project.name + "-copy"),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  return { ...state, projects: [...state.projects, copy], activeProjectId: copy.id };
}

export function switchProject(state: BuilderState, projectId: string): BuilderState {
  return { ...state, activeProjectId: projectId };
}

// Page mutations
export function addPage(state: BuilderState, projectId: string, name: string, showInNav = true): BuilderState {
  const page: Page = {
    id: generateId(),
    name,
    slug: slugify(name),
    blocks: [],
    showInNav,
  };
  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id === projectId
        ? { ...p, pages: [...p.pages, page], activePageId: page.id, updatedAt: Date.now() }
        : p
    ),
  };
}

export function renamePage(state: BuilderState, projectId: string, pageId: string, name: string): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            pages: p.pages.map((pg) =>
              pg.id === pageId ? { ...pg, name, slug: slugify(name) } : pg
            ),
            updatedAt: Date.now(),
          }
        : p
    ),
  };
}

export function updatePage(state: BuilderState, projectId: string, pageId: string, updates: Partial<Pick<Page, "name" | "slug" | "showInNav">>): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id !== projectId
        ? p
        : {
            ...p,
            pages: p.pages.map((pg) =>
              pg.id === pageId ? { ...pg, ...updates } : pg
            ),
            updatedAt: Date.now(),
          }
    ),
  };
}

export function deletePage(state: BuilderState, projectId: string, pageId: string): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      const pages = p.pages.filter((pg) => pg.id !== pageId);
      if (pages.length === 0) {
        const newPage = createDefaultPage();
        return { ...p, pages: [newPage], activePageId: newPage.id, updatedAt: Date.now() };
      }
      return {
        ...p,
        pages,
        activePageId: p.activePageId === pageId ? pages[0].id : p.activePageId,
        updatedAt: Date.now(),
      };
    }),
  };
}

export function switchPage(state: BuilderState, projectId: string, pageId: string): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id === projectId ? { ...p, activePageId: pageId } : p
    ),
  };
}

export function reorderPages(state: BuilderState, projectId: string, pages: Page[]): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id === projectId ? { ...p, pages, updatedAt: Date.now() } : p
    ),
  };
}

// Block mutations
export function addBlock(
  state: BuilderState,
  projectId: string,
  pageId: string,
  block: BlockInstance,
  atIndex?: number
): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        updatedAt: Date.now(),
        pages: p.pages.map((pg) => {
          if (pg.id !== pageId) return pg;
          const blocks = [...pg.blocks];
          if (atIndex !== undefined) {
            blocks.splice(atIndex, 0, block);
          } else {
            blocks.push(block);
          }
          return { ...pg, blocks };
        }),
      };
    }),
  };
}

export function removeBlock(
  state: BuilderState,
  projectId: string,
  pageId: string,
  blockId: string
): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        updatedAt: Date.now(),
        pages: p.pages.map((pg) =>
          pg.id !== pageId
            ? pg
            : { ...pg, blocks: pg.blocks.filter((b) => b.id !== blockId) }
        ),
      };
    }),
  };
}

export function updateBlock(
  state: BuilderState,
  projectId: string,
  pageId: string,
  blockId: string,
  config: Record<string, unknown>
): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        updatedAt: Date.now(),
        pages: p.pages.map((pg) =>
          pg.id !== pageId
            ? pg
            : {
                ...pg,
                blocks: pg.blocks.map((b) =>
                  b.id !== blockId ? b : { ...b, config }
                ),
              }
        ),
      };
    }),
  };
}

export function moveBlock(
  state: BuilderState,
  projectId: string,
  pageId: string,
  blockId: string,
  direction: "up" | "down"
): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        updatedAt: Date.now(),
        pages: p.pages.map((pg) => {
          if (pg.id !== pageId) return pg;
          const blocks = [...pg.blocks];
          const idx = blocks.findIndex((b) => b.id === blockId);
          if (idx === -1) return pg;
          if (direction === "up" && idx > 0) {
            [blocks[idx - 1], blocks[idx]] = [blocks[idx], blocks[idx - 1]];
          } else if (direction === "down" && idx < blocks.length - 1) {
            [blocks[idx], blocks[idx + 1]] = [blocks[idx + 1], blocks[idx]];
          }
          return { ...pg, blocks };
        }),
      };
    }),
  };
}

export function duplicateBlock(
  state: BuilderState,
  projectId: string,
  pageId: string,
  blockId: string
): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        updatedAt: Date.now(),
        pages: p.pages.map((pg) => {
          if (pg.id !== pageId) return pg;
          const idx = pg.blocks.findIndex((b) => b.id === blockId);
          if (idx === -1) return pg;
          const original = pg.blocks[idx];
          const copy: BlockInstance = {
            ...JSON.parse(JSON.stringify(original)),
            id: generateId(),
          };
          const blocks = [...pg.blocks];
          blocks.splice(idx + 1, 0, copy);
          return { ...pg, blocks };
        }),
      };
    }),
  };
}

export function reorderBlocks(
  state: BuilderState,
  projectId: string,
  pageId: string,
  blocks: BlockInstance[]
): BuilderState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        updatedAt: Date.now(),
        pages: p.pages.map((pg) => (pg.id !== pageId ? pg : { ...pg, blocks })),
      };
    }),
  };
}

export function generateBlockId(): string {
  return generateId();
}
