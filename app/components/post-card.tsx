"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface PostCardProps {
  slug: string;
  title: string;
  /** ISO date from the post's frontmatter, like 2025-11-25 */
  publishedAt: string;
  /** The same date as a display stamp, like 2025.11.25 */
  stamp: string;
  summary: string;
  /** Opening lines of the post, as plain text */
  excerpt: string;
  minutes: number;
  index: number;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/*
A preview of one blog post. The title is the only link; it stretches over the
whole card, so the card is clickable while screen readers hear one link.
Cards fade in on page load, not on scroll, so the whole list is visible at once.
*/
const PostCard: React.FC<PostCardProps> = ({
  slug,
  title,
  publishedAt,
  stamp,
  summary,
  excerpt,
  minutes,
  index,
}) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index, 5) * 0.05, ease: EASE }}
      className="card card-interactive relative p-6"
    >
      <div className="flex items-baseline justify-between gap-4">
        <time dateTime={publishedAt} className="card-meta">
          {stamp}
        </time>
        <span className="card-meta">{minutes} min read</span>
      </div>

      <h2 className="card-title text-lg font-medium leading-6 mt-2">
        <Link href={`/blog/${slug}`} className="card-stretch">
          {title}
        </Link>
      </h2>

      {summary && (
        <p className="card-title text-[15px] leading-6 mt-1">{summary}</p>
      )}

      {excerpt && (
        <p className="card-text text-[15px] leading-6 mt-3 line-clamp-3">
          {excerpt}
        </p>
      )}

      <div className="card-divider mt-4 pt-4">
        <span
          className="card-toggle card-more inline-flex items-center gap-2 text-sm leading-5"
          aria-hidden="true"
        >
          Read post
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="13 6 19 12 13 18" />
          </svg>
        </span>
      </div>
    </motion.article>
  );
};

export default PostCard;
