"use client";

import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { ReactNode, Ref } from "react";
import { BookCover } from "@/components/sections/home/BookCover";
import { BookPage } from "@/components/sections/home/BookPage";
import { BookHoverTilt } from "@/components/sections/home/BookHoverTilt";
import { TwoDSpread } from "@/components/sections/home/TwoDSpread";
import { ThreeDSpread } from "@/components/sections/home/ThreeDSpread";
import { BackCoverPage } from "@/components/sections/home/BackCoverPage";
import {
  ObjectPage,
  PAINTING_PAIRS,
  PaintingsPage,
  SKETCHBOOK_OBJECTS,
} from "@/components/sections/home/SketchbookWorkPages";

const OPEN_ANGLE = 160; // degrees a leaf rotates through when "opened"

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function easeInOutCubic(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

/** A sketchbook page's content area, and the size container the spreads
 * scale against (their type, gaps and padding are in cqw), so a page
 * keeps its desktop balance at any book width instead of reflowing. */
export function SketchbookPageContent({ children }: { children: ReactNode }) {
  return (
    <div className="@container h-full w-full">
      <div className="flex h-full w-full items-center p-[4.5cqw]">{children}</div>
    </div>
  );
}

interface BookPageSpec {
  key: string;
  front: ReactNode;
  transparentFront?: boolean;
  coverBack?: boolean;
}

// Every page in the book, in flip order. Exported as STAGE_KEYS so
// PlaygroundBook can resolve a target key to a stage index without
// duplicating this list. About and Contact used to live here as book
// pages — they're now a real /about route and a plain homepage section,
// respectively (see AboutBridge.tsx and Contact.tsx), so the book itself
// is just the sketchbook proper: cover, the 2D work, the 3D work, back
// cover. The work itself is in the book (see SketchbookWorkPages), so
// flipping through it shows every piece.

/** Every inner (parchment) page, in order — also rendered as a plain
 * stack by PlaygroundBook under reduced motion. */
export const INNER_PAGES: { key: string; content: ReactNode }[] = [
  { key: "2d", content: <TwoDSpread /> },
  ...PAINTING_PAIRS.map((pair, i) => ({ key: `2d-${i + 1}`, content: <PaintingsPage pair={pair} /> })),
  { key: "3d", content: <ThreeDSpread /> },
  ...SKETCHBOOK_OBJECTS.map((object) => ({ key: `3d-${object.slug}`, content: <ObjectPage object={object} /> })),
];

const PAGES: BookPageSpec[] = [
  { key: "cover", front: <BookCover />, transparentFront: true, coverBack: true },
  ...INNER_PAGES.map(({ key, content }) => ({
    key,
    front: <SketchbookPageContent>{content}</SketchbookPageContent>,
  })),
  { key: "back-cover", front: <BackCoverPage />, transparentFront: true },
];
export const STAGE_COUNT = PAGES.length;
const LEAF_COUNT = STAGE_COUNT - 1; // every page but the static back cover
export const STAGE_KEYS = PAGES.map((page) => page.key);

export interface SketchbookBookHandle {
  /** Drives the flip directly from a continuous progress value
   * (0..STAGE_COUNT-1) with no easing/animation of its own — the scroll
   * gesture (real or programmatic, via `window.scrollTo`) supplies the
   * motion. This is how CreativePracticeBook keeps the open page in sync
   * with scroll position on every frame, including for an instant jump
   * (a scroll with `behavior: "auto"` still lands here on the next
   * frame's scroll event). `closeProgress` (0..1) then shuts the book
   * again once the last page is reached — every turned leaf swings back
   * together onto the cover. */
  setProgress: (progress: number, closeProgress?: number) => void;
}

interface SketchbookBookProps {
  /** Forwarded to the book's own root element — CreativePracticeBook uses
   * this (not the imperative handle) to fade/scale the whole book in
   * during the scroll-linked intro. */
  containerRef?: Ref<HTMLDivElement>;
  onStageChange?: (stage: number) => void;
  /** Fired when the reader clicks a page directly to turn it forward.
   * The book itself no longer decides how to get there — the parent
   * owns navigation (by scrolling the window to that stage's position),
   * since scroll position is the single source of truth for which page
   * is open. */
  onRequestStage?: (stage: number) => void;
}

/**
 * The real, interactive book — lives right in the homepage's own layout
 * (inside CreativePracticeBook's pinned scene), not a separate overlay.
 * The open page tracks scroll position directly (see `setProgress`), so
 * scrolling the pinned track turns pages exactly like scrolling a real
 * book. Clicking a page, the site nav, and the
 * arrow keys don't animate the flip themselves — they all just move the
 * window's scroll position to the target stage (see CreativePracticeBook's
 * `scrollToStage`), and the resulting scroll (real or smooth-scrolled)
 * is what actually plays the flip, so every way of turning a page stays
 * perfectly in sync with the scroll track.
 */
export const SketchbookBook = forwardRef<SketchbookBookHandle, SketchbookBookProps>(function SketchbookBook(
  { containerRef, onStageChange, onRequestStage },
  ref,
) {
  const leafRefs = useRef<Array<HTMLDivElement | null>>([]);
  // A stable per-leaf callback-ref array — memoized (not stored on a ref)
  // so reading it during render to wire up each BookPage below is a plain
  // value read, not a ref access.
  const leafSetters = useMemo(
    () =>
      Array.from({ length: LEAF_COUNT }, (_, i) => (el: HTMLDivElement | null) => {
        leafRefs.current[i] = el;
      }),
    [],
  );
  const lastTurn = useRef(new WeakMap<HTMLDivElement, number>());
  const stageRef = useRef(0);
  const [stage, setStage] = useState(0);

  const apply = useCallback(
    (progress: number, closeProgress: number) => {
      // Closing swings every turned leaf back at once, so it eases as one
      // motion on top of each leaf's own open amount.
      const closeEased = easeInOutCubic(closeProgress);
      const turningPage = Math.floor(progress);
      const closing = closeProgress > 0 && closeProgress < 1;
      for (let i = 0; i < LEAF_COUNT; i++) {
        const el = leafRefs.current[i];
        if (!el) continue;
        // During closing all turned pages share the same angle. Only
        // the outer leaves are visible as the stack swings over.
        const exposed = closeProgress === 1 ? i === 0 :
          closing ? i === 0 || i === LEAF_COUNT - 1 :
          Math.abs(i - turningPage) <= 1;
        const visibility = exposed ? "" : "hidden";
        if (el.style.visibility !== visibility) el.style.visibility = visibility;
        if (!exposed) {
          if (el.style.pointerEvents !== "none") el.style.pointerEvents = "none";
          continue;
        }
        const t = clamp(progress - i, 0, 1);
        const eased = easeInOutCubic(t) * (1 - closeEased);
        // Only a moving leaf needs new geometry or shading. Pointer targets
        // below can still change on the stationary neighboring pages.
        if (lastTurn.current.get(el) !== eased) {
          lastTurn.current.set(el, eased);
          // A flat rigid rotateY reads as a stiff card swinging on a hinge.
          // Real paper isn't rigid — it lifts slightly off the page beneath
          // as a hand turns it, peaking right as it passes edge-on (shade is
          // 0 at rest on either side, 1 at the midpoint) and easing back out
          // as it lands. The page is bound to the spine (the left edge,
          // where transformOrigin hinges — see BookPage), so the spine has
          // to stay exactly seamless — only the free right edge should rise.
          // skewY is the only way to do that: it shears proportionally to
          // x-distance from transform-origin, which is pinned at 0% (the
          // spine), so displacement is exactly zero right at the spine and
          // grows toward the fore-edge. (A uniform rotateX bend, tried
          // earlier, tilts the *whole* leaf including the spine edge itself
          // — that's what was breaking the seam, not this.) Applied
          // innermost (rightmost), before rotateY, since the curl is a
          // property of the paper's own material, not of how far it's
          // already swung open.
          const shade = Math.sin(eased * Math.PI);
          const skewDeg = -3 * shade;
          el.style.transform = `rotateY(${(-eased * OPEN_ANGLE).toFixed(1)}deg) skewY(${skewDeg.toFixed(2)}deg)`;
          // Past halfway shut the stack is back on the right, where the
          // cover has to land on top again.
          el.style.zIndex = t > 0.5 && closeEased <= 0.5 ? "0" : String(PAGES.length - i);
          el.style.setProperty("--flip-shade", shade.toFixed(3));
        }
        // Two leaves are clickable at a time: the top page on the right
        // (its front turns forward) and the most recently turned page on
        // the left (its back turns back). Every other leaf lets clicks
        // fall through, so a click on either side only ever hits the
        // page actually on top there.
        const previousCleared = i === 0 || clamp(progress - (i - 1), 0, 1) > 0.5;
        const isTopOfRight = previousCleared && t < 0.5;
        const nextStillRight = i === LEAF_COUNT - 1 || clamp(progress - (i + 1), 0, 1) < 0.5;
        const isTopOfLeft = t >= 0.5 && nextStillRight;
        const pointer = (isTopOfRight || isTopOfLeft) && closeProgress === 0 ? "auto" : "none";
        if (el.style.pointerEvents !== pointer) el.style.pointerEvents = pointer;
        // Keep the hidden, mirrored face from intercepting artwork clicks.
        const front = isTopOfLeft ? "none" : "auto";
        if (el.style.getPropertyValue("--front-pe") !== front) {
          el.style.setProperty("--front-pe", front);
          el.style.setProperty("--back-pe", isTopOfLeft ? "auto" : "none");
        }
      }
      const nearest = clamp(Math.round(progress), 0, STAGE_COUNT - 1);
      if (nearest !== stageRef.current) {
        stageRef.current = nearest;
        setStage(nearest);
        onStageChange?.(nearest);
      }
    },
    [onStageChange],
  );

  const setProgress = useCallback(
    (progress: number, closeProgress = 0) => {
      apply(clamp(progress, 0, STAGE_COUNT - 1), clamp(closeProgress, 0, 1));
    },
    [apply],
  );

  useImperativeHandle(ref, () => ({ setProgress }), [setProgress]);

  return (
    <div
      ref={containerRef}
      className="group relative w-full max-w-[56rem]"
      style={{ perspective: "2400px", opacity: 0 }}
    >
      {/* One steady ground shadow, independent of hover and page turns. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[10%] bottom-[-4%] h-[18%]"
        style={{
          background: "radial-gradient(ellipse, rgba(20,30,10,0.45) 0%, rgba(20,30,10,0.18) 45%, transparent 75%)",
        }}
      />

      {/* Only the closed cover invites a pick-up — once a page has turned
          this settles back to rest. */}
      <BookHoverTilt active={stage === 0} className="relative aspect-4/3 overflow-visible">
        {PAGES.map((page, i) => (
          <BookPage
            key={page.key}
            ref={i < LEAF_COUNT ? leafSetters[i] : undefined}
            zIndex={PAGES.length - i}
            staticPage={i === LEAF_COUNT}
            transparentFront={page.transparentFront}
            coverBack={page.coverBack}
            front={page.front}
            onFrontClick={i < LEAF_COUNT ? () => onRequestStage?.(i + 1) : undefined}
            onBackClick={i < LEAF_COUNT ? () => onRequestStage?.(i) : undefined}
          />
        ))}
      </BookHoverTilt>
    </div>
  );
});
