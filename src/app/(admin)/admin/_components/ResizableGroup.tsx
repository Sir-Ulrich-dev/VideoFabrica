"use client";

import {
  Children,
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  parseStoredSizes,
  readServerLayout,
  readStoredLayout,
  RESIZE_KEYBOARD_STEP,
  RESIZE_KEYBOARD_STEP_LARGE,
  resizePair,
  subscribeLayout,
  writeStoredLayout,
} from "../_lib/resizable";

export type ResizeDirection = "horizontal" | "vertical";

type ResizableGroupProps = {
  storageKey: string;
  direction: ResizeDirection;
  defaultSizes: readonly number[];
  minSizes: readonly number[];
  label: string;
  className?: string;
  children: ReactNode;
};

const SPLITTER_SIZE_PX = 9;
const SPLITTER_TITLE = "Потяните, чтобы изменить размер · двойной клик — сброс";

function availableLength(
  rect: DOMRect,
  direction: ResizeDirection,
  count: number,
) {
  const total = direction === "horizontal" ? rect.width : rect.height;
  return Math.max(0, total - SPLITTER_SIZE_PX * Math.max(0, count - 1));
}

function setDraggingClass(direction: ResizeDirection | null) {
  const body = document.body;
  body.classList.toggle("vf-is-resizing", direction !== null);
  body.classList.toggle("vf-is-resizing-x", direction === "horizontal");
  body.classList.toggle("vf-is-resizing-y", direction === "vertical");
}

export default function ResizableGroup({
  storageKey,
  direction,
  defaultSizes,
  minSizes,
  label,
  className,
  children,
}: ResizableGroupProps) {
  const panes = Children.toArray(children);
  const getSnapshot = useCallback(
    () => readStoredLayout(storageKey),
    [storageKey],
  );
  const raw = useSyncExternalStore(
    subscribeLayout,
    getSnapshot,
    readServerLayout,
  );
  const sizes = useMemo(
    () => parseStoredSizes(raw, defaultSizes.length) ?? [...defaultSizes],
    [defaultSizes, raw],
  );

  const groupRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      setDraggingClass(null);
    };
  }, []);

  const reset = useCallback(() => {
    writeStoredLayout(storageKey, defaultSizes);
  }, [defaultSizes, storageKey]);

  const startDrag = useCallback(
    (index: number) => (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return;
      const group = groupRef.current;
      if (!group) return;
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });

      cleanupRef.current?.();
      setDraggingClass(direction);

      const rect = group.getBoundingClientRect();
      const available = availableLength(rect, direction, panes.length);
      const startPos =
        direction === "horizontal" ? event.clientX : event.clientY;
      const startSizes = sizes;

      // Measure from the sizes at pointer-down so clamping never accumulates drift.
      const move = (moveEvent: globalThis.PointerEvent) => {
        const pos =
          direction === "horizontal" ? moveEvent.clientX : moveEvent.clientY;
        const delta = available > 0 ? (pos - startPos) / available : 0;
        writeStoredLayout(
          storageKey,
          resizePair(startSizes, index, delta, minSizes, available),
        );
      };

      const finish = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", finish);
        window.removeEventListener("pointercancel", finish);
        setDraggingClass(null);
        cleanupRef.current = null;
      };

      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", finish);
      window.addEventListener("pointercancel", finish);
      cleanupRef.current = finish;
    },
    [direction, minSizes, panes.length, sizes, storageKey],
  );

  const handleKeyDown = useCallback(
    (index: number) => (event: KeyboardEvent<HTMLDivElement>) => {
      const group = groupRef.current;
      if (!group) return;
      if (event.key === "Home") {
        event.preventDefault();
        reset();
        return;
      }

      const step = event.shiftKey
        ? RESIZE_KEYBOARD_STEP_LARGE
        : RESIZE_KEYBOARD_STEP;
      let delta = 0;
      if (direction === "horizontal") {
        if (event.key === "ArrowLeft") delta = -step;
        else if (event.key === "ArrowRight") delta = step;
      } else {
        if (event.key === "ArrowUp") delta = -step;
        else if (event.key === "ArrowDown") delta = step;
      }
      if (delta === 0) return;

      event.preventDefault();
      const rect = group.getBoundingClientRect();
      const available = availableLength(rect, direction, panes.length);
      writeStoredLayout(
        storageKey,
        resizePair(sizes, index, delta, minSizes, available),
      );
    },
    [direction, minSizes, panes.length, reset, sizes, storageKey],
  );

  return (
    <div
      ref={groupRef}
      className={`vf-resize-group vf-resize-${direction}${className ? ` ${className}` : ""}`}
      data-layout-group={storageKey}
    >
      {panes.map((pane, index) => (
        <Fragment key={index}>
          {index > 0 ? (
            <div
              role="separator"
              aria-orientation={
                direction === "horizontal" ? "vertical" : "horizontal"
              }
              aria-label={`${label} — ползунок ${index}`}
              aria-valuenow={Math.round((sizes[index - 1] ?? 0) * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
              tabIndex={0}
              className="vf-splitter"
              title={SPLITTER_TITLE}
              data-splitter={`${storageKey}:${index}`}
              onPointerDown={startDrag(index - 1)}
              onDoubleClick={reset}
              onKeyDown={handleKeyDown(index - 1)}
            >
              <span className="vf-splitter-grip" aria-hidden="true" />
            </div>
          ) : null}
          <div
            className="vf-pane"
            style={
              {
                flexGrow: sizes[index] ?? 1,
                flexShrink: 1,
                flexBasis: 0,
                minWidth:
                  direction === "horizontal" ? (minSizes[index] ?? 0) : 0,
                minHeight:
                  direction === "vertical" ? (minSizes[index] ?? 0) : 0,
              } as CSSProperties
            }
          >
            {pane}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
