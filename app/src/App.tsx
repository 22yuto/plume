import { useEffect } from "react";
import { TitleBar } from "./components/TitleBar";
import { Sidebar } from "./components/Sidebar";
import { EditorPane } from "./components/EditorPane";
import { EditorTabs } from "./components/EditorTabs";
import { TerminalPane } from "./components/TerminalPane";
import { Resizer } from "./components/Resizer";
import { useLayout } from "./state/layout";
import "./App.css";

function App() {
  const {
    terminalPosition,
    terminalVisible,
    sidebarVisible,
    maximizedPane,
    sidebarWidth,
    terminalSize,
    toggleTerminal,
    toggleSidebar,
    toggleMaximize,
    setTerminalPosition,
    setSidebarWidth,
    setTerminalSize,
  } = useLayout();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (e.key === "`" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        toggleTerminal();
      } else if (e.key === "b" && meta) {
        e.preventDefault();
        toggleSidebar();
      } else if (e.key === "Escape" && e.shiftKey) {
        e.preventDefault();
        toggleMaximize(terminalVisible ? "terminal" : "editor");
      } else if (e.shiftKey && e.metaKey) {
        if (e.key === "ArrowDown") { e.preventDefault(); setTerminalPosition("bottom"); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setTerminalPosition("top"); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); setTerminalPosition("left"); }
        else if (e.key === "ArrowRight") { e.preventDefault(); setTerminalPosition("right"); }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [terminalVisible, toggleTerminal, toggleSidebar, toggleMaximize, setTerminalPosition]);

  const mainClass = `main ${sidebarVisible ? "" : "sidebar-hidden"}`.trim();
  const contentClasses = [
    "content",
    `pos-${terminalPosition}`,
    terminalVisible ? "" : "terminal-hidden",
    maximizedPane === "editor" ? "maximized-editor" : "",
    maximizedPane === "terminal" ? "maximized-terminal" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const horizontal = terminalPosition === "left" || terminalPosition === "right";
  const invertSidebar = false;
  const invertTerminal = terminalPosition === "bottom" || terminalPosition === "right";

  const terminalStyle = horizontal
    ? { width: `${terminalSize}px` }
    : { height: `${terminalSize}px` };

  return (
    <div className="app-root">
      <TitleBar />
      <div className={mainClass}>
        {sidebarVisible && (
          <>
            <div className="sidebar" style={{ width: `${sidebarWidth}px` }}>
              <Sidebar />
            </div>
            <Resizer
              direction="horizontal"
              invert={invertSidebar}
              getCurrent={() => useLayout.getState().sidebarWidth}
              onResize={setSidebarWidth}
            />
          </>
        )}
        <div className={contentClasses}>
          <div className="editor-area">
            <EditorTabs />
            <EditorPane />
          </div>
          {terminalVisible && maximizedPane !== "editor" && (
            <Resizer
              direction={horizontal ? "horizontal" : "vertical"}
              invert={invertTerminal}
              getCurrent={() => useLayout.getState().terminalSize}
              onResize={setTerminalSize}
            />
          )}
          <div className="terminal-pane" style={terminalStyle}>
            <TerminalPane />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
