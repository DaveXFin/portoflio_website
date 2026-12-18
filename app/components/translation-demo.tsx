"use client";

import React, { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/*
An illustrative mockup of the document translation tool, laid out like a Shiny
app: inputs in a side panel, results in the main panel. It walks through the
flow once (drop a .docx file, pick target languages from a dropdown, press
Translate, wait while it loads, then preview the results and download them
all) and can be replayed. All of it is sample data.
*/

/* The 23 official EU languages a document can be translated into from English */
const EU_LANGUAGES = [
  { code: "BG", name: "Bulgarian" },
  { code: "CS", name: "Czech" },
  { code: "DA", name: "Danish" },
  { code: "DE", name: "German" },
  { code: "EL", name: "Greek" },
  { code: "ES", name: "Spanish" },
  { code: "ET", name: "Estonian" },
  { code: "FI", name: "Finnish" },
  { code: "FR", name: "French" },
  { code: "GA", name: "Irish" },
  { code: "HR", name: "Croatian" },
  { code: "HU", name: "Hungarian" },
  { code: "IT", name: "Italian" },
  { code: "LT", name: "Lithuanian" },
  { code: "LV", name: "Latvian" },
  { code: "MT", name: "Maltese" },
  { code: "NL", name: "Dutch" },
  { code: "PL", name: "Polish" },
  { code: "PT", name: "Portuguese" },
  { code: "RO", name: "Romanian" },
  { code: "SK", name: "Slovak" },
  { code: "SL", name: "Slovenian" },
  { code: "SV", name: "Swedish" },
];

/* The languages picked in the walkthrough: the translated document title and
   the relative length of each line in its preview */
const PICKED = [
  { code: "DE", title: "Produktinformation", lines: [1, 0.92, 0.97, 0.86, 0.58] },
  { code: "ES", title: "Información del producto", lines: [0.96, 1, 0.88, 0.93, 0.44] },
  { code: "FR", title: "Informations sur le produit", lines: [1, 0.9, 0.98, 0.94, 0.72] },
  { code: "IT", title: "Informazioni sul prodotto", lines: [0.94, 1, 0.9, 0.84, 0.5] },
  { code: "NL", title: "Productinformatie", lines: [1, 0.86, 0.95, 0.9, 0.36] },
];

/* The dropdown list: the height of one option and of the visible window, in
   pixels. Both must match .demo-option and .demo-menu in global.css. */
const OPTION_HEIGHT = 28;
const MENU_WINDOW = 70;

const PHASES = [
  "idle",
  "uploading",
  "selecting",
  "ready",
  "pressing",
  "translating",
  "preview",
  "saving",
  "downloaded",
] as const;

type Phase = (typeof PHASES)[number];

/* The step named in the title bar, by phase */
const STEPS = ["Upload", "Languages", "Translate", "Preview", "Download"];
const STEP_OF: Record<Phase, number> = {
  idle: 0,
  uploading: 0,
  selecting: 1,
  ready: 1,
  pressing: 2,
  translating: 2,
  preview: 3,
  saving: 4,
  downloaded: 4,
};

const ICON = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export default function TranslationDemo() {
  const reduceMotion = useReducedMotion();
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [focus, setFocus] = useState(-1);
  const [selected, setSelected] = useState(0);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      // No walkthrough: show the finished result
      setSelected(PICKED.length);
      setPhase("preview");
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, step: () => void) => {
      timers.push(setTimeout(step, ms));
    };

    at(600, () => setPhase("uploading"));
    // The dropdown opens, scrolls to each language in turn and picks it
    at(1200, () => setPhase("selecting"));
    PICKED.forEach((_, i) => {
      at(1500 + i * 320, () => setFocus(i));
      at(1670 + i * 320, () => setSelected(i + 1));
    });
    at(3200, () => setPhase("ready"));
    at(3600, () => setPhase("pressing"));
    // Pressing Translate shows a loading state, then the results replace it
    at(3750, () => setPhase("translating"));
    at(5700, () => setPhase("preview"));
    at(6700, () => setTab(1));
    at(7700, () => setTab(2));
    at(8700, () => setPhase("saving"));
    at(8850, () => setPhase("downloaded"));

    return () => timers.forEach(clearTimeout);
  }, [run, reduceMotion]);

  const replay = () => {
    setPhase("idle");
    setFocus(-1);
    setSelected(0);
    setTab(0);
    setRun((count) => count + 1);
  };

  const reached = (target: Phase) =>
    PHASES.indexOf(phase) >= PHASES.indexOf(target);

  const hasFile = reached("uploading");
  const uploaded = reached("selecting");
  const menuOpen = phase === "selecting";
  const translating = phase === "translating";
  const done = reached("preview");
  const downloaded = phase === "downloaded";
  const step = STEP_OF[phase];
  const total = PICKED.length;
  const current = PICKED[tab];

  // Scroll the dropdown list so the option being picked is its second row
  const focusIndex =
    focus < 0
      ? 0
      : EU_LANGUAGES.findIndex((item) => item.code === PICKED[focus].code);
  const menuScroll = Math.min(
    Math.max(focusIndex - 1, 0) * OPTION_HEIGHT,
    EU_LANGUAGES.length * OPTION_HEIGHT - MENU_WINDOW
  );

  const translateState =
    phase === "ready" ? "ready" : phase === "pressing" ? "pressed" : "off";
  const downloadState =
    phase === "preview"
      ? "ready"
      : phase === "saving"
        ? "pressed"
        : downloaded
          ? "done"
          : "off";

  return (
    <figure className="demo" onClick={(event) => event.stopPropagation()}>
      <div
        key={run}
        className="demo-frame"
        role="img"
        aria-label={`Mockup of the translation tool. A Word document is dropped into the upload box, ${total} of the ${EU_LANGUAGES.length} European Union target languages are picked from a dropdown, and Translate is pressed. After a loading state, the translated documents can be previewed and saved as a zip file with a Download all button.`}
      >
        {/* Title bar */}
        <div className="demo-bar">
          <span className="demo-app">Document translation</span>
          <span className="card-meta">
            <span className="demo-wide">{step + 1}/{STEPS.length} </span>
            {STEPS[step]}
          </span>
        </div>

        <div className="demo-body">
          {/* Side panel: the inputs */}
          <div className="demo-side">
            <div className="demo-label">
              <span className="card-meta">Document</span>
              <span className="card-meta">
                {uploaded ? "Uploaded" : hasFile ? "Uploading" : ""}
              </span>
            </div>
            <div className="demo-drop" data-filled={hasFile}>
              <span className="demo-drop-empty">
                <svg {...ICON}>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Drop a .docx file
              </span>
              <span className="demo-drop-file">
                <svg {...ICON} className="shrink-0">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="8" y1="13" x2="16" y2="13" />
                  <line x1="8" y1="17" x2="13" y2="17" />
                </svg>
                <span className="card-title truncate">product-info.docx</span>
              </span>
              <span className="demo-upload" data-done={uploaded}>
                <span
                  className="demo-fill"
                  style={{ transform: `scaleX(${hasFile ? 1 : 0})` }}
                />
              </span>
            </div>

            <div className="demo-label">
              <span className="card-meta">Target languages</span>
              <span className="card-meta">
                {selected} of {EU_LANGUAGES.length}
              </span>
            </div>
            <div className="demo-select-wrap">
              <div className="demo-select" data-open={menuOpen}>
                {selected === 0 ? (
                  <span className="truncate">Select languages</span>
                ) : (
                  PICKED.slice(0, selected).map((item) => (
                    <span key={item.code} className="demo-pill">
                      {item.code}
                    </span>
                  ))
                )}
                <svg {...ICON} className="demo-chevron">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
              <div className="demo-menu" data-open={menuOpen}>
                <ul
                  className="demo-options"
                  style={{ transform: `translateY(-${menuScroll}px)` }}
                >
                  {EU_LANGUAGES.map((language) => {
                    const order = PICKED.findIndex(
                      (item) => item.code === language.code
                    );
                    return (
                      <li
                        key={language.code}
                        className="demo-option"
                        data-on={order !== -1 && order < selected}
                        data-focus={order !== -1 && order === focus}
                      >
                        <svg {...ICON} className="demo-check">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span className="truncate">{language.name}</span>
                        <span className="card-meta ml-auto">{language.code}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <span className="demo-button" data-state={translateState}>
              {translating ? "Translating" : "Translate"}
            </span>
          </div>

          {/* Main panel: empty, then loading, then the results */}
          <div className="demo-main">
            <div
              className="demo-layer demo-layer-center"
              data-show={!translating && !done}
            >
              <span className="demo-hint">Translated documents appear here</span>
            </div>

            <div className="demo-layer demo-layer-center" data-show={translating}>
              <span className="demo-spinner" />
              <span className="demo-hint">Translating {total} documents</span>
            </div>

            <div className="demo-layer" data-show={done}>
              <div className="demo-tabs">
                {PICKED.map((item, i) => (
                  <span key={item.code} className="demo-tab" data-on={i === tab}>
                    {item.code}
                  </span>
                ))}
              </div>
              <div className="demo-sheet">
                <span key={current.code} className="demo-sheet-title">
                  {current.title}
                </span>
                {current.lines.map((length, i) => (
                  <span
                    key={i}
                    className="demo-line"
                    style={{ transform: `scaleX(${length})` }}
                  />
                ))}
              </div>
              <span className="card-meta demo-output truncate">
                product-info_{current.code}.docx
              </span>
              <div className="demo-foot">
                <span className="card-meta truncate">
                  {downloaded ? "translations.zip" : `${total} documents`}
                </span>
                <span className="demo-button" data-state={downloadState}>
                  {downloaded ? (
                    <svg {...ICON}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg {...ICON}>
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  )}
                  {downloaded ? "Downloaded" : "Download all"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <figcaption className="demo-caption">
        <span className="card-meta">
          Illustrative mockup, not the real interface
        </span>
        {!reduceMotion && (
          <button
            type="button"
            className="card-toggle text-sm leading-5 cursor-pointer"
            onClick={replay}
          >
            Replay
          </button>
        )}
      </figcaption>
    </figure>
  );
}
