import { useLayout, type TerminalPosition } from "../state/layout";

type PosDef = {
  pos: TerminalPosition;
  title: string;
  highlight: { x: number; y: number; width: number; height: number };
};

const positions: PosDef[] = [
  { pos: "bottom", title: "下に配置", highlight: { x: 1.5, y: 10, width: 13, height: 4 } },
  { pos: "top", title: "上に配置", highlight: { x: 1.5, y: 2, width: 13, height: 4 } },
  { pos: "left", title: "左に配置", highlight: { x: 1.5, y: 2, width: 4, height: 12 } },
  { pos: "right", title: "右に配置", highlight: { x: 10.5, y: 2, width: 4, height: 12 } },
];

export function TitleBar() {
  const terminalPosition = useLayout((s) => s.terminalPosition);
  const setTerminalPosition = useLayout((s) => s.setTerminalPosition);

  return (
    <div className="title-bar" data-tauri-drag-region>
      <div className="title-text" data-tauri-drag-region>
        plume
      </div>
      <div className="term-pos-switcher">
        <span className="label">Terminal</span>
        {positions.map((p) => (
          <button
            key={p.pos}
            className={`icon-btn ${terminalPosition === p.pos ? "active" : ""}`}
            title={p.title}
            onClick={() => setTerminalPosition(p.pos)}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
              <rect x="1.5" y="2" width="13" height="12" rx="1" />
              <rect {...p.highlight} rx="1" fill="currentColor" fillOpacity="0.5" stroke="none" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
