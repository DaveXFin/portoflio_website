"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import { useScrollReveal } from "app/components/scroll-reveal";

interface ProjectCardProps {
  name: string;
  description: string;
  techStack: string[];
  githubUrl?: string;
  demoUrl?: string;
  imageUrl?: string;
  index: number;
  /** Spans the full grid width, for the project that leads the list */
  featured?: boolean;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const ProjectCard: React.FC<ProjectCardProps> = ({
  name,
  description,
  techStack,
  githubUrl,
  demoUrl,
  imageUrl,
  index,
  featured = false,
}) => {
  const hasLinks = Boolean(githubUrl || demoUrl);
  const cardRef = useRef<HTMLElement>(null);
  const reveal = useScrollReveal(cardRef);

  return (
    <motion.article
      ref={cardRef}
      initial={false}
      animate={{ opacity: reveal.opacity, y: reveal.y }}
      transition={{ duration: 0.4, delay: Math.min(index, 5) * 0.05, ease: EASE }}
      className={`card overflow-hidden flex flex-col ${featured ? "md:col-span-2" : ""}`}
    >
      {/* Screenshot, shown only when the project has one */}
      {imageUrl && (
        <div className="card-cover w-full h-44 overflow-hidden shrink-0">
          <img
            src={imageUrl}
            alt={`${name} screenshot`}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-6 flex flex-col flex-1">
        <h3 className="card-title text-lg font-medium leading-6">{name}</h3>

        <p className="card-text text-[15px] leading-6 mt-2">{description}</p>

        <ul className="flex flex-wrap gap-2 mt-4" aria-label="Tech stack">
          {techStack.map((tech) => (
            <li key={tech} className="card-tag">
              {tech}
            </li>
          ))}
        </ul>

        {hasLinks && (
          <div className="mt-auto">
          <div className="card-divider flex items-center gap-4 mt-4 pt-4">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-link flex items-center gap-2 text-sm leading-5"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.483 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836a9.59 9.59 0 012.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
                GitHub
              </a>
            )}
            {demoUrl && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-link flex items-center gap-2 text-sm leading-5"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                Live demo
              </a>
            )}
          </div>
          </div>
        )}
      </div>
    </motion.article>
  );
};

export default ProjectCard;
