"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";

type ScrollDirection = "down" | "up";

const ScrollDirectionContext = createContext<ScrollDirection>("down");

/*
Tracks which way the page is scrolling, using the recipe from the Motion docs:
compare each new scrollY with the one before it. One listener serves the whole
page, and nothing re-renders until the direction actually flips.
*/
export const ScrollDirectionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { scrollY } = useScroll();
  const [direction, setDirection] = useState<ScrollDirection>("down");

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious();
    if (previous === undefined || current === previous) return;
    setDirection(current > previous ? "down" : "up");
  });

  return (
    <ScrollDirectionContext.Provider value={direction}>
      {children}
    </ScrollDirectionContext.Provider>
  );
};

/* The line in the viewport (85% down) where things appear and disappear. The
   timeline sweeps its graph against the same point. REVEAL_MARGIN is the same
   line as an observer margin. */
export const REVEAL_LINE = 0.85;
const REVEAL_MARGIN = "0px 0px -15% 0px";

/* How far, in pixels, an element travels as it fades in or out */
export const REVEAL_OFFSET = 12;

/* The values an element animates to, and how long it waits before it starts */
export interface Reveal {
  shown: boolean;
  opacity: number;
  y: number;
  delay: number;
}

/* Set by a timeline row for the card inside it. The row shows the card only
   once the line has reached the row's dot, so the card must not decide for
   itself when to appear. */
export const RowRevealContext = createContext<Reveal | null>(null);

/*
Fades an element in as it scrolls into view and out as it leaves, moving with
the scroll: it rises into place when the page scrolls down and settles down
into place when the page scrolls up. Returns the values to animate to.
*/
export function useScrollReveal(ref: React.RefObject<Element | null>): Reveal {
  const direction = useContext(ScrollDirectionContext);
  const reduceMotion = useReducedMotion();
  const inView = useInView(ref, { margin: REVEAL_MARGIN });

  // The edge the element last left through: 1 the bottom, -1 the top,
  // 0 while it has not been on screen yet
  const [exit, setExit] = useState<1 | -1 | 0>(0);
  const wasInView = useRef(false);

  useEffect(() => {
    if (wasInView.current && !inView) {
      // Scrolling down pushes things out through the top, scrolling up
      // through the bottom
      setExit(direction === "down" ? -1 : 1);
    }
    wasInView.current = inView;
  }, [inView, direction]);

  const shown = inView || Boolean(reduceMotion);
  // While hidden it waits on the side it will come back from. Before it has
  // ever been seen, that is whichever side the scroll is heading toward.
  const side = exit !== 0 ? exit : direction === "down" ? 1 : -1;

  return {
    shown,
    opacity: shown ? 1 : 0,
    y: shown ? 0 : side * REVEAL_OFFSET,
    delay: 0,
  };
}
