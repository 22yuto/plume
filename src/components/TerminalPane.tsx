import { useEffect, useRef, useState } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import "@xterm/xterm/css/xterm.css";
import { useLayout } from "../state/layout";

export function TerminalPane() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const maximizedPane = useLayout((s) => s.maximizedPane);
  const toggleMaximize = useLayout((s) => s.toggleMaximize);
  const toggleTerminal = useLayout((s) => s.toggleTerminal);

  useEffect(() => {
    if (!containerRef.current) return;

    const term = new Terminal({
      fontFamily: "'SF Mono', Menlo, Monaco, 'Courier New', monospace",
      fontSize: 13,
      cursorBlink: true,
      theme: {
        background: "#1e1e1e",
        foreground: "#d4d4d4",
        cursor: "#d4d4d4",
        selectionBackground: "#264f78",
      },
    });
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(containerRef.current);
    fitAddon.fit();

    let ptyId: string | null = null;
    let unlistenOutput: UnlistenFn | null = null;
    let disposed = false;

    (async () => {
      const id = await invoke<string>("spawn_pty", { cols: term.cols, rows: term.rows });
      if (disposed) return;
      ptyId = id;

      unlistenOutput = await listen<string>(`pty-output:${id}`, (e) => {
        if (!disposed) term.write(e.payload);
      });

      term.onData((data) => {
        if (ptyId) invoke("write_pty", { id: ptyId, data }).catch(console.error);
      });

      term.onResize(({ cols, rows }) => {
        if (ptyId) invoke("resize_pty", { id: ptyId, cols, rows }).catch(console.error);
      });

      setReady(true);
    })();

    const handleResize = () => fitAddon.fit();
    window.addEventListener("resize", handleResize);
    const ro = new ResizeObserver(handleResize);
    ro.observe(containerRef.current);

    return () => {
      disposed = true;
      ro.disconnect();
      window.removeEventListener("resize", handleResize);
      unlistenOutput?.();
      if (ptyId) invoke("kill_pty", { id: ptyId }).catch(() => {});
      term.dispose();
    };
  }, []);

  return (
    <>
      <div className="terminal-tabs">
        <div className="tab active">
          <span>●</span>
          <span>zsh</span>
        </div>
        <div className="tab-plus" title="新規ターミナル（Phase 3 で実装）">+</div>
        <div className="terminal-tab-controls">
          <button
            className={`icon-btn ${maximizedPane === "terminal" ? "active" : ""}`}
            title="最大化 (Shift+Esc)"
            onClick={() => toggleMaximize("terminal")}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
              <path d="M3 6V3h3M13 6V3h-3M3 10v3h3M13 10v3h-3" />
            </svg>
          </button>
          <button className="icon-btn" title="閉じる (Ctrl+`)" onClick={toggleTerminal}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>
        </div>
      </div>
      <div ref={containerRef} className="terminal-host" />
      {!ready && <div className="terminal-loading">starting shell…</div>}
    </>
  );
}
