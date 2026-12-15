import { useCallback, useEffect, useRef, useState } from "react";

export interface DragInfo<P> {
  payload: P;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
  target: string | null;
}

const THRESHOLD = 6;

// Elements opt in as drop targets with data-drop="some-id".
const hit = (x: number, y: number): string | null => {
  for (const el of document.elementsFromPoint(x, y)) {
    const t = (el as HTMLElement).dataset?.drop;
    if (t) return t;
  }
  return null;
};

// onTap fires when the pointer is released without having moved (a plain click or tap).
export function useDrag<P>(onDrop: (payload: P, target: string | null, point: { x: number; y: number }) => void, onTap?: (payload: P) => void) {
  const [drag, setDragState] = useState<DragInfo<P> | null>(null);
  const ref = useRef<DragInfo<P> | null>(null);
  const dropRef = useRef(onDrop);
  const tapRef = useRef(onTap);
  useEffect(() => {
    dropRef.current = onDrop;
    tapRef.current = onTap;
  });

  const setDrag = useCallback((d: DragInfo<P> | null) => {
    ref.current = d;
    setDragState(d);
  }, []);

  const startDrag = (e: React.PointerEvent, payload: P) => {
    if (ref.current) return;
    e.preventDefault();
    setDrag({ payload, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, moved: false, target: null });
  };

  const active = drag !== null;
  useEffect(() => {
    if (!active) return;
    const move = (e: PointerEvent) => {
      const d = ref.current;
      if (!d) return;
      const moved = d.moved || Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > THRESHOLD;
      setDrag({ ...d, x: e.clientX, y: e.clientY, moved, target: moved ? hit(e.clientX, e.clientY) : null });
    };
    const up = () => {
      const d = ref.current;
      setDrag(null);
      if (!d) return;
      if (d.moved) dropRef.current(d.payload, d.target, { x: d.x, y: d.y });
      else tapRef.current?.(d.payload);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [active, setDrag]);

  return { drag, startDrag };
}
