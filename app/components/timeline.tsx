"use client";

import React, { useRef } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

interface TimelineItemProps {
  children: React.ReactNode;
  index: number;
  isLast?: boolean;
  /** Year shown on the rail. Leave empty to continue the year above. */
  year?: string;
  /** Marks the role that is still running */
  current?: boolean;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/* The point in the viewport (85% down) where things appear. The cards use the
   same line for their fade, so the dot, the year and the card arrive together
   and the line then draws down toward the next dot as the page scrolls. */
export const REVEAL_MARGIN = "0px 0px -15% 0px";
const REVEAL_LINE = 0.85;

/* The line follows the scroll position, and never retracts once drawn */
const TimelineLine: React.FC = () => {
  const lineRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: lineRef,
    offset: [`start ${REVEAL_LINE}`, `end ${REVEAL_LINE}`],
  });
  const furthest = useRef(0);
  const drawn = useTransform(scrollYProgress, (value) => {
    furthest.current = Math.max(furthest.current, value);
    return furthest.current;
  });

  return (
    <span ref={lineRef} className="timeline-line">
      <motion.span
        className="timeline-line-fill"
        style={{ scaleY: reduceMotion ? 1 : drawn }}
      />
    </span>
  );
};

/*
Each item draws the piece of line from its own dot to the next dot, inside the
same 9px column as the dot, so the line always runs through the centre of
every dot. The last item draws no line.
*/
export const TimelineItem: React.FC<TimelineItemProps> = ({
  children,
  isLast = false,
  year,
  current = false,
}) => {
  const itemRef = useRef<HTMLLIElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(itemRef, { once: true, margin: REVEAL_MARGIN });
  const shown = inView || reduceMotion;

  return (
    <li ref={itemRef} className={`timeline-item flex gap-4 ${isLast ? "" : "pb-8"}`}>
      <div className="flex shrink-0 gap-2">
        <motion.span
          className="timeline-year hidden sm:block"
          initial={false}
          animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 8 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          {year}
        </motion.span>
        <span className="timeline-marker" aria-hidden="true">
          {!isLast && <TimelineLine />}
          <motion.span
            className={`timeline-dot ${current ? "is-current" : ""}`}
            initial={false}
            animate={{ opacity: shown ? 1 : 0, scale: shown ? 1 : 0.6 }}
            transition={{ duration: 0.4, ease: EASE }}
          />
        </span>
      </div>

      <div className="flex-1 min-w-0">{children}</div>
    </li>
  );
};

export const Timeline: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <ol className="timeline">{children}</ol>;
};
