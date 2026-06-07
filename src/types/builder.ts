export type BlockCategory =
  | "Navigation"
  | "Content"
  | "Text"
  | "Media"
  | "Forms"
  | "Monetization"
  | "Analytics"
  | "Footer"
  | "Players";

export interface BlockDefinition {
  type: string;
  name: string;
  category: BlockCategory;
  icon: string;
  description: string;
  defaultConfig: Record<string, unknown>;
}

export interface BlockInstance {
  id: string;
  type: string;
  config: Record<string, unknown>;
}

export interface Page {
  id: string;
  name: string;
  slug: string;
  blocks: BlockInstance[];
  showInNav?: boolean; // defaults to true if undefined
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  pages: Page[];
  activePageId: string;
  createdAt: number;
  updatedAt: number;
}

export interface BuilderState {
  projects: Project[];
  activeProjectId: string;
}
