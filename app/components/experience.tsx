/*
A reusable Work Experience Card component for displaying job roles with title, company, period, and description.
*/
"use client";

import React, { useContext, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { RowRevealContext, useScrollReveal } from "app/components/scroll-reveal";

interface WorkExperienceCardProps {
  title: string;
  company: string;
  period: string;
  description: string[];
  details?: string;
  logoUrl?: string;
  /** Optional visual shown at the top of the expanded details */
  demo?: React.ReactNode;
  /** Tech used for the work shown in the demo, listed under it */
  techStack?: string[];
}

const EASE = [0.22, 1, 0.36, 1] as const;

const WorkExperienceCard: React.FC<WorkExperienceCardProps> = ({
  title,
  company,
  period,
  description,
  details,
  logoUrl,
  demo,
  techStack,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const detailsId = useId();
  const cardRef = useRef<HTMLElement>(null);
  // In the timeline the row decides when the card shows, so that it waits for
  // the line to reach its dot. Anywhere else the card reveals on its own.
  const ownReveal = useScrollReveal(cardRef);
  const reveal = useContext(RowRevealContext) ?? ownReveal;
  const toggle = () => setIsExpanded((open) => !open);

  return (
    <motion.article
      ref={cardRef}
      initial={false}
      animate={{ opacity: reveal.opacity, y: reveal.y }}
      transition={{ duration: 0.4, ease: EASE, delay: reveal.delay }}
      className={`card p-6 ${details ? "card-interactive" : ""}`}
      onClick={details ? toggle : undefined}
    >
      {/* Header: role and company on the left, period stamp on the right */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex items-start gap-3 min-w-0">
          {logoUrl && (
            <div className="card-logo shrink-0">
              <img
                src={logoUrl}
                alt={`${company} logo`}
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="card-title text-lg font-medium leading-6">{title}</h3>
            <p className="card-text text-sm leading-5 mt-1">{company}</p>
          </div>
        </div>
        <p className="card-meta shrink-0 whitespace-nowrap sm:pt-1">{period}</p>
      </div>

      {/* Bullet points */}
      <ul className="card-list card-text text-[15px] leading-6 mt-4 flex flex-col gap-2">
        {description.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>

      {details && (
        <>
          {isExpanded && (
            <motion.div
              id={detailsId}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="card-divider mt-4 pt-4"
            >
              {demo && <div className="mb-4">{demo}</div>}
              {techStack && techStack.length > 0 && (
                <ul className="flex flex-wrap gap-2 mb-4" aria-label="Tech stack">
                  {techStack.map((tech) => (
                    <li key={tech} className="card-tag">
                      {tech}
                    </li>
                  ))}
                </ul>
              )}
              <p className="card-text text-[15px] leading-6">{details}</p>
            </motion.div>
          )}

          <div className="card-divider mt-4 pt-4">
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-controls={detailsId}
              onClick={(event) => {
                event.stopPropagation();
                toggle();
              }}
              className="card-toggle flex items-center gap-2 text-sm leading-5 cursor-pointer"
            >
              {isExpanded ? "Show less" : "Read more"}
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        </>
      )}
    </motion.article>
  );
};

export default WorkExperienceCard;
