import React from "react";

interface TimelineItemProps {
  children: React.ReactNode;
  index: number;
  isLast?: boolean;
  /** Year shown on the rail. Leave empty to continue the year above. */
  year?: string;
  /** Marks the role that is still running */
  current?: boolean;
}

/*
Each item draws its own piece of the line inside the same 9px column as its
dot, so the line always runs through the centre of every dot. The first item
starts the line at its dot and the last item ends it there.
*/
export const TimelineItem: React.FC<TimelineItemProps> = ({
  children,
  index,
  isLast = false,
  year,
  current = false,
}) => {
  const isFirst = index === 0;
  const segment = isFirst && isLast ? "hidden" : isFirst ? "is-first" : isLast ? "is-last" : "";

  return (
    <li className={`timeline-item flex gap-4 ${isLast ? "" : "pb-8"}`}>
      <div className="flex shrink-0 gap-2">
        <span className="timeline-year hidden sm:block">{year}</span>
        <span className="timeline-marker" aria-hidden="true">
          <span className={`timeline-line ${segment}`} />
          <span className={`timeline-dot ${current ? "is-current" : ""}`} />
        </span>
      </div>

      <div className="flex-1 min-w-0">{children}</div>
    </li>
  );
};

export const Timeline: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <ol className="timeline">{children}</ol>;
};
