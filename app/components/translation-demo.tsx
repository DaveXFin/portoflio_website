"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

/*
An illustrative mockup of the document translation flow: a document goes in,
each target language translates, and the results are ready. It plays once when
it appears and can be replayed. The data is sample data, not the real tool.
*/

const LANGUAGES = [
  { code: "DE", name: "German" },
  { code: "FR", name: "French" },
  { code: "ES", name: "Spanish" },
  { code: "IT", name: "Italian" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export default function TranslationDemo() {
  const reduceMotion = useReducedMotion();
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(false);
  const [doneCount, setDoneCount] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      setStarted(true);
      setDoneCount(LANGUAGES.length);
      return;
    }
    setStarted(false);
    setDoneCount(0);
    const timer = setTimeout(() => setStarted(true), 700);
    return () => clearTimeout(timer);
  }, [run, reduceMotion]);

  const total = LANGUAGES.length;
  const finished = doneCount === total;
  const status = !started
    ? "Uploading"
    : finished
      ? `${total} of ${total} translated`
      : `Translating ${doneCount} of ${total}`;

  return (
    <figure className="demo" onClick={(event) => event.stopPropagation()}>
      <div className="demo-frame">
        <div className="demo-header">
          <span className="card-meta">Document translation</span>
          <span className="card-meta" aria-live="polite">
            {status}
          </span>
        </div>

        <motion.div
          key={`file-${run}`}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="demo-file"
        >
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
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="13" y2="17" />
          </svg>
          <span className="card-title text-sm leading-5 truncate">
            product-information.docx
          </span>
          <span className="card-meta ml-auto shrink-0">
            EN<span className="demo-wide"> source</span>
          </span>
        </motion.div>

        <ul className="demo-rows">
          {LANGUAGES.map((language, i) => {
            const isDone = doneCount > i;
            return (
              <li key={language.code} className="demo-row">
                <span className="card-meta demo-code">{language.code}</span>
                <span className="card-text text-sm leading-5 demo-name">
                  {language.name}
                </span>
                <span className="demo-track">
                  <motion.span
                    key={`bar-${run}-${language.code}`}
                    className="demo-fill"
                    initial={{ scaleX: reduceMotion ? 1 : 0 }}
                    animate={{ scaleX: started ? 1 : 0 }}
                    transition={{ duration: 1.2, delay: i * 0.4, ease: "linear" }}
                    onAnimationComplete={() => {
                      if (started) setDoneCount((count) => Math.max(count, i + 1));
                    }}
                  />
                </span>
                <span className="card-meta demo-state">
                  {isDone ? "Done" : started ? "Translating" : "Queued"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <figcaption className="demo-caption">
        <span className="card-meta">
          Illustrative mockup, not the real interface
        </span>
        {!reduceMotion && (
          <button
            type="button"
            className="card-toggle text-sm leading-5 cursor-pointer"
            onClick={() => setRun((count) => count + 1)}
          >
            Replay
          </button>
        )}
      </figcaption>
    </figure>
  );
}
