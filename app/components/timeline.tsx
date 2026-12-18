"use client";

import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { REVEAL_LINE, useScrollReveal } from "app/components/scroll-reveal";

interface TimelineItemProps {
  children: React.ReactNode;
  index: number;
  isLast?: boolean;
  /** Year shown on the rail. Leave empty to continue the year above. */
  year?: string;
  /** Marks the role that is still running */
  current?: boolean;
  /** The role this one ran in parallel with. Puts the item on a side branch. */
  alongside?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/* Heavily damped, so the graph eases toward the scroll position without bouncing */
const LINE_SPRING = { stiffness: 120, damping: 24, restDelta: 0.001 };

/*
The graph has two lanes 16px apart: the main lane at x 4.5 and the side branch
at x 20.5. These paths carry a line from one lane to the other. Their sizes
match .timeline-curve in global.css.
*/
const CURVE_WIDTH = 25;
/* Leaves the main lane in the gap above the row, then runs down to the dot */
const BRANCH_OUT = { height: 88, d: "M4.5 0C4.5 12 20.5 12 20.5 24V88" };
/* Rejoins the main lane in the gap below the row */
const BRANCH_BACK = { height: 24, d: "M20.5 0C20.5 12 4.5 12 4.5 24" };

/*
How much of a piece of the graph is drawn, from 0 to 1. It follows the scroll
position in both directions: a piece fills in while the reveal line crosses it.
The spring keeps wheel steps and direction changes from making it jump.
*/
function useDrawn(ref: React.RefObject<HTMLElement | null>) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [`start ${REVEAL_LINE}`, `end ${REVEAL_LINE}`],
  });
  const eased = useSpring(scrollYProgress, LINE_SPRING);
  // A fast flick can carry the spring past either end, so keep it in range
  return useTransform(eased, (value) =>
    reduceMotion ? 1 : Math.min(1, Math.max(0, value))
  );
}

/* A straight piece of a lane. It stretches with the card beside it. */
const Segment: React.FC<{ className?: string }> = ({ className = "" }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const drawn = useDrawn(ref);

  return (
    <span ref={ref} className={`timeline-line ${className}`}>
      <motion.span className="timeline-line-fill" style={{ scaleY: drawn }} />
    </span>
  );
};

/* A fixed-size piece that moves a line from one lane to the other */
const Curve: React.FC<{ className: string; height: number; d: string }> = ({
  className,
  height,
  d,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const drawn = useDrawn(ref);

  return (
    <span ref={ref} className={`timeline-curve ${className}`}>
      <svg
        width={CURVE_WIDTH}
        height={height}
        viewBox={`0 0 ${CURVE_WIDTH} ${height}`}
        fill="none"
      >
        <motion.path d={d} style={{ pathLength: drawn }} />
      </svg>
    </span>
  );
};

/*
One row of the graph. Every row but the last draws the main lane from its own
dot level to the next row's, so the lane always runs through the centre of the
dots. A row on a side branch adds the loop out to the second lane and back.
*/
export const TimelineItem: React.FC<TimelineItemProps> = ({
  children,
  isLast = false,
  year,
  current = false,
  alongside,
}) => {
  const itemRef = useRef<HTMLLIElement>(null);
  const reveal = useScrollReveal(itemRef);
  const onBranch = Boolean(alongside);

  return (
    <li
      ref={itemRef}
      className={`timeline-item flex gap-4 ${onBranch ? "is-branch" : ""} ${
        isLast ? "" : "pb-8"
      }`}
    >
      <div className="flex shrink-0 gap-2">
        <motion.span
          className="timeline-year hidden sm:block"
          initial={false}
          animate={{ opacity: reveal.opacity, y: reveal.y }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          {year}
        </motion.span>
        <span className="timeline-marker" aria-hidden="true">
          {!isLast && <Segment />}
          {onBranch && <Curve className="is-out" {...BRANCH_OUT} />}
          {/* Without a row below there is nothing for the branch to rejoin */}
          {onBranch && !isLast && (
            <>
              <Segment className="is-side" />
              <Curve className="is-back" {...BRANCH_BACK} />
            </>
          )}
          <motion.span
            className={`timeline-dot ${current ? "is-current" : ""}`}
            initial={false}
            animate={{ opacity: reveal.opacity, scale: reveal.shown ? 1 : 0.6 }}
            transition={{ duration: 0.4, ease: EASE }}
          />
        </span>
      </div>

      <div className="flex-1 min-w-0">
        {alongside && (
          <motion.p
            className="timeline-branch"
            initial={false}
            animate={{ opacity: reveal.opacity, y: reveal.y }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            Alongside {alongside}
          </motion.p>
        )}
        {children}
      </div>
    </li>
  );
};

export const Timeline: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <ol className="timeline">{children}</ol>;
};
