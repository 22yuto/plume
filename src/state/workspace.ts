import { create } from "zustand";

export interface FileEntry {
  name: string;
  path: string;
  is_dir: boolean;
}

interface WorkspaceState {
  rootPath: string | null;
  expanded: Set<string>;
  children: Record<string, FileEntry[]>;
  currentFile: string | null;
  currentContent: string | null;
  setRoot: (path: string | null) => void;
  setChildren: (path: string, entries: FileEntry[]) => void;
  toggleExpanded: (path: string) => void;
  setCurrentFile: (path: string, content: string) => void;
}

export const useWorkspace = create<WorkspaceState>((set) => ({
  rootPath: null,
  expanded: new Set(),
  children: {},
  currentFile: null,
  currentContent: null,
  setRoot: (path) =>
    set({
      rootPath: path,
      expanded: new Set(),
      children: {},
      currentFile: null,
      currentContent: null,
    }),
  setChildren: (path, entries) =>
    set((s) => ({ children: { ...s.children, [path]: entries } })),
  toggleExpanded: (path) =>
    set((s) => {
      const next = new Set(s.expanded);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return { expanded: next };
    }),
  setCurrentFile: (path, content) =>
    set({ currentFile: path, currentContent: content }),
}));
