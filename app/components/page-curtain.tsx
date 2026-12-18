"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAnimate, useReducedMotion } from "framer-motion";

/*
A pixel curtain for moving between pages: a grid of square tiles fills in, in
random order, until the page is covered. The route changes underneath, and the
tiles then clear in a new random order to show the next page.

Motion ships this effect as "Curtains: Pixels" in Motion+, its paid tier, and
that version needs React 19. This is the same idea built with the free Motion
library this site already uses.
*/

/* Seconds one tile takes to switch on or off */
const TILE_FADE = 0.08;
/* Seconds between the first tile switching and the last */
const SPREAD = 0.32;
/* Milliseconds the new page gets to paint before the tiles clear */
const SETTLE = 100;
/* Milliseconds to wait for the new page before clearing the tiles anyway */
const GIVE_UP = 8000;

/* Tile edge in pixels. Smaller on phones, where 96px tiles look coarse. */
const tileSize = () => (window.innerWidth < 640 ? 64 : 96);

/* A delay for every tile, so that they switch in a random order across SPREAD */
function randomDelays(count: number) {
  const order = Array.from({ length: count }, (_, tile) => tile);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const delays = new Array<number>(count);
  order.forEach((tile, position) => {
    delays[tile] = (position / count) * SPREAD;
  });
  return delays;
}

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

type Navigate = (href: string) => void;

const CurtainContext = createContext<Navigate | null>(null);

/* Go to a page behind the curtain. Outside the provider it just navigates. */
export function useCurtainNavigate(): Navigate {
  const router = useRouter();
  const navigate = useContext(CurtainContext);
  return navigate ?? ((href) => router.push(href));
}

interface Run {
  href: string;
  columns: number;
  rows: number;
}

export const PageCurtain: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [run, setRun] = useState<Run | null>(null);
  const busy = useRef(false);
  const landed = useRef<(() => void) | null>(null);

  // The new page is in place once the path changes
  useEffect(() => {
    landed.current?.();
    landed.current = null;
  }, [pathname]);

  const navigate = useCallback<Navigate>(
    (href) => {
      if (busy.current || href === pathname) return;
      if (reduceMotion) {
        router.push(href);
        return;
      }
      busy.current = true;
      const size = tileSize();
      setRun({
        href,
        columns: Math.ceil(window.innerWidth / size),
        rows: Math.ceil(window.innerHeight / size),
      });
    },
    [pathname, reduceMotion, router]
  );

  // Runs once the tiles for this run are on the page: cover, change, reveal
  useEffect(() => {
    if (!run) return;
    const count = run.columns * run.rows;

    const play = async () => {
      const cover = randomDelays(count);
      await animate(
        ".page-curtain-tile",
        { opacity: 1 },
        { duration: TILE_FADE, ease: "linear", delay: (tile) => cover[tile] }
      );

      const arrival = new Promise<void>((done) => {
        landed.current = done;
      });
      router.push(run.href);
      await Promise.race([arrival, wait(GIVE_UP)]);
      await wait(SETTLE);

      const reveal = randomDelays(count);
      await animate(
        ".page-curtain-tile",
        { opacity: 0 },
        { duration: TILE_FADE, ease: "linear", delay: (tile) => reveal[tile] }
      );

      busy.current = false;
      setRun(null);
    };

    play();
  }, [run, animate, router]);

  return (
    <CurtainContext.Provider value={navigate}>
      {children}
      {run && (
        <div
          ref={scope}
          className="page-curtain"
          aria-hidden="true"
          style={{
            gridTemplateColumns: `repeat(${run.columns}, 1fr)`,
            gridTemplateRows: `repeat(${run.rows}, 1fr)`,
          }}
        >
          {Array.from({ length: run.columns * run.rows }, (_, tile) => (
            <span key={tile} className="page-curtain-tile" />
          ))}
        </div>
      )}
    </CurtainContext.Provider>
  );
};
