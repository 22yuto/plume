import { create } from "zustand";

export type TerminalPosition = "bottom" | "top" | "left" | "right";

interface LayoutState {
  terminalPosition: TerminalPosition;
  terminalVisible: boolean;
  sidebarVisible: boolean;
  maximizedPane: "editor" | "terminal" | null;
  sidebarWidth: number;
  terminalSize: number;
  setTerminalPosition: (pos: TerminalPosition) => void;
  toggleTerminal: () => void;
  toggleSidebar: () => void;
  setMaximizedPane: (p: "editor" | "terminal" | null) => void;
  toggleMaximize: (p: "editor" | "terminal") => void;
  setSidebarWidth: (w: number) => void;
  setTerminalSize: (s: number) => void;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export const useLayout = create<LayoutState>((set, get) => ({
  terminalPosition: "bottom",
  terminalVisible: true,
  sidebarVisible: true,
  maximizedPane: null,
  sidebarWidth: 240,
  terminalSize: 260,
  setTerminalPosition: (pos) => set({ terminalPosition: pos }),
  toggleTerminal: () => set((s) => ({ terminalVisible: !s.terminalVisible })),
  toggleSidebar: () => set((s) => ({ sidebarVisible: !s.sidebarVisible })),
  setMaximizedPane: (p) => set({ maximizedPane: p }),
  toggleMaximize: (p) => {
    const current = get().maximizedPane;
    set({ maximizedPane: current === p ? null : p });
  },
  setSidebarWidth: (w) => set({ sidebarWidth: clamp(w, 140, 600) }),
  setTerminalSize: (s) => set({ terminalSize: clamp(s, 80, 900) }),
}));
