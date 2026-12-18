"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  motion,
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  REVEAL_LINE,
  REVEAL_OFFSET,
  RowRevealContext,
} from "app/components/scroll-reveal";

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

/* About critically damped, so the sweep eases after the scroll and settles
   without bouncing. It works in page pixels, hence the pixel-sized rest values. */
const SWEEP_SPRING = { stiffness: 200, damping: 30, restDelta: 0.5, restSpeed: 2 };

/* The card follows its dot by this many seconds, so the order reads as line,
   then dot, then card */
const CARD_DELAY = 0.1;

/* Once a row is showing, the sweep has to back off this far above its dot
   before the row hides again, so a small scroll jitter does not make it blink */
const HIDE_SLACK = 8;

/* Half the dot's 9px size, as set on .timeline-dot */
const DOT_RADIUS = 4.5;

/*
The graph has two lanes 12px apart: the main lane at x 4.5 and the side branch
at x 16.5. These paths carry a line from one lane to the other. Their sizes
match .timeline-curve in global.css.
*/
const CURVE_WIDTH = 21;
/* Leaves the main lane in the gap above the row, then runs down to the dot */
const BRANCH_OUT = { height: 56, d: "M4.5 0C4.5 12 16.5 12 16.5 24V56" };
/* Rejoins the main lane in the gap below the card */
const BRANCH_BACK = { height: 24, d: "M16.5 0C16.5 12 4.5 12 4.5 24" };

/*
The whole timeline is revealed by one sweep line. It sits at the reveal line of
the viewport and eases after the scroll through a spring. Everything above it
is drawn and shown and everything below it is not, so a card can never appear
before the line has reached its dot, however fast the page is scrolled.
*/
interface Sweep {
  /** Where the sweep line is on the page, in pixels from the top */
  at: MotionValue<number>;
  /** Changes when the timeline changes size, so positions are read again */
  layout: MotionValue<number>;
}

const SweepContext = createContext<Sweep | null>(null);

function useSweep() {
  const sweep = useContext(SweepContext);
  if (!sweep) throw new Error("TimelineItem must be rendered inside Timeline");
  return sweep;
}

/* How much of a piece of the graph is above the sweep line, from 0 to 1 */
function useDrawn(ref: React.RefObject<HTMLElement | null>) {
  const { at, layout } = useSweep();
  const reduceMotion = useReducedMotion();

  return useTransform([at, layout], ([sweepAt]: number[]) => {
    if (reduceMotion) return 1;
    const piece = ref.current;
    if (!piece) return 0;
    const box = piece.getBoundingClientRect();
    if (box.height === 0) return 0;
    const top = box.top + window.scrollY;
    return Math.min(1, Math.max(0, (sweepAt - top) / box.height));
  });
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

The row stays hidden until the sweep line touches its dot. Then the dot and the
year appear, and the card follows a moment later.
*/
export const TimelineItem: React.FC<TimelineItemProps> = ({
  children,
  isLast = false,
  year,
  current = false,
  alongside,
}) => {
  const { at, layout } = useSweep();
  const reduceMotion = useReducedMotion();
  const dotRef = useRef<HTMLSpanElement>(null);
  const [reached, setReached] = useState(false);
  const onBranch = Boolean(alongside);

  const check = () => {
    const dot = dotRef.current;
    if (!dot) return;
    const box = dot.getBoundingClientRect();
    // Measured from the centre, because the dot is scaled down while hidden
    const dotTop = box.top + box.height / 2 - DOT_RADIUS + window.scrollY;
    setReached((was) => at.get() >= dotTop - (was ? HIDE_SLACK : 0));
  };
  useMotionValueEvent(at, "change", check);
  useMotionValueEvent(layout, "change", check);

  const shown = reached || Boolean(reduceMotion);
  const opacity = shown ? 1 : 0;
  const y = shown ? 0 : REVEAL_OFFSET;
  const cardReveal = useMemo(
    () => ({ shown, opacity, y, delay: shown ? CARD_DELAY : 0 }),
    [shown, opacity, y]
  );

  return (
    <li
      className={`timeline-item flex gap-3 ${onBranch ? "is-branch" : ""} ${
        isLast ? "" : "pb-7"
      }`}
    >
      <div className="flex shrink-0 gap-2">
        <motion.span
          className="timeline-year hidden sm:block"
          initial={false}
          animate={{ opacity, y }}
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
            ref={dotRef}
            className={`timeline-dot ${current ? "is-current" : ""}`}
            initial={false}
            animate={{ opacity, scale: shown ? 1 : 0.6 }}
            transition={{ duration: 0.4, ease: EASE }}
          />
        </span>
      </div>

      {/* The card starts 4px into the row, so its top is level with the dot's */}
      <div className="flex-1 min-w-0 pt-1">
        {alongside && (
          <motion.p
            className="timeline-branch"
            initial={false}
            animate={{ opacity, y }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            Alongside {alongside}
          </motion.p>
        )}
        <RowRevealContext.Provider value={cardReveal}>
          {children}
        </RowRevealContext.Provider>
      </div>
    </li>
  );
};

export const Timeline: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollY } = useScroll();
  const goal = useMotionValue(0);
  const at = useSpring(goal, SWEEP_SPRING);
  const layout = useMotionValue(0);
  const sweep = useMemo(() => ({ at, layout }), [at, layout]);

  useEffect(() => {
    const list = listRef.current;
    const revealLine = () => window.scrollY + window.innerHeight * REVEAL_LINE;

    // Start at the top of what is on screen, so that only the visible part of
    // the timeline animates in and everything above it is already drawn
    const listTop = list ? list.getBoundingClientRect().top + window.scrollY : 0;
    at.jump(Math.min(revealLine(), Math.max(listTop, window.scrollY)));

    const follow = () => goal.set(revealLine());
    follow();
    const stopFollowing = scrollY.on("change", follow);
    window.addEventListener("resize", follow);

    // A card opening or closing moves everything below it
    const observer = new ResizeObserver(() => layout.set(layout.get() + 1));
    if (list) observer.observe(list);

    return () => {
      stopFollowing();
      window.removeEventListener("resize", follow);
      observer.disconnect();
    };
  }, [scrollY, goal, at, layout]);

  return (
    <SweepContext.Provider value={sweep}>
      <ol ref={listRef} className="timeline">
        {children}
      </ol>
    </SweepContext.Provider>
  );
};
