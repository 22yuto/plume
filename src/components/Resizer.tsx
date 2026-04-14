import { useCallback, useEffect, useRef } from "react";

type Direction = "horizontal" | "vertical";

interface Props {
  direction: Direction;
  invert?: boolean;
  getCurrent: () => number;
  onResize: (next: number) => void;
}

export function Resizer({ direction, invert = false, getCurrent, onResize }: Props) {
  const draggingRef = useRef(false);
  const startRef = useRef({ pos: 0, value: 0 });

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      (e.target as Element).setPointerCapture(e.pointerId);
      draggingRef.current = true;
      startRef.current = {
        pos: direction === "horizontal" ? e.clientX : e.clientY,
        value: getCurrent(),
      };
      document.body.style.cursor = direction === "horizontal" ? "col-resize" : "row-resize";
      document.body.style.userSelect = "none";
    },
    [direction, getCurrent]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!draggingRef.current) return;
      const current = direction === "horizontal" ? e.clientX : e.clientY;
      const delta = current - startRef.current.pos;
      const next = startRef.current.value + (invert ? -delta : delta);
      onResize(next);
    },
    [direction, invert, onResize]
  );

  const endDrag = useCallback((e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      (e.target as Element).releasePointerCapture(e.pointerId);
    } catch {}
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, []);

  return (
    <div
      className={`resizer resizer-${direction}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    />
  );
}
