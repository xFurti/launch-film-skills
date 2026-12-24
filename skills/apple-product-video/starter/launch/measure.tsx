/**
 * useTextWidths: real rendered widths of text runs (after the fonts are loaded), so layouts can be centred and
 * animated exactly instead of guessed. Render the returned `probe` once inside the component.
 */
import React, { useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { loadFaces } from "./fonts";

export const useTextWidths = (texts: string[], style: React.CSSProperties) => {
  const ref = useRef<HTMLDivElement>(null);
  const [widths, setWidths] = useState<number[]>(() => texts.map(() => 0));
  const [handle] = useState(() => delayRender("measure text"));
  const key = texts.join("|");
  useLayoutEffect(() => {
    let alive = true;
    loadFaces().then(() => {
      if (!alive || !ref.current) return;
      setWidths(Array.from(ref.current.children).map((c) => (c as HTMLElement).offsetWidth /* ignores ancestor transforms, unlike getBoundingClientRect */));
      continueRender(handle);
    });
    return () => {
      alive = false;
    };
  }, [key, handle]);
  const probe = (
    <div ref={ref} style={{ position: "absolute", left: -10000, top: 0, visibility: "hidden", whiteSpace: "nowrap" }}>
      {texts.map((t, i) => (
        <span key={i} style={{ ...style, display: "inline-block", whiteSpace: "pre" }}>{t}</span>
      ))}
    </div>
  );
  return { widths, probe };
};
