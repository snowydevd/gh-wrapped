"use client";

import { toBlob } from "html-to-image";
import { type RefObject, useCallback, useEffect, useRef } from "react";

export const SITE_HOST = "wrapped-github.lautarochini.dev";

/** Draws the card element to a PNG at 3× for crisp stories and posts. */
async function renderCard(node: HTMLElement): Promise<Blob> {
  const blob = await toBlob(node, {
    pixelRatio: 3,
    // The copy would replay the entrance animation from opacity 0.
    style: { animation: "none", opacity: "1", transform: "none", filter: "none" },
  });
  if (!blob) throw new Error("The card rendered to an empty image");
  return blob;
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Shares the card as an image: the system share sheet where files can be
 * shared (phones), a download elsewhere.
 *
 * The image is prepared shortly after the card appears, because Safari only
 * opens the share sheet if it's called right after the tap; rendering at that
 * point would take too long.
 */
export function useShareCard(
  ref: RefObject<HTMLElement | null>,
  { year, notify }: { year: number; notify: (message: string) => void },
) {
  const pending = useRef<Promise<Blob> | null>(null);

  const prepare = useCallback(() => {
    const node = ref.current;
    if (!node) return null;
    const job = renderCard(node);
    // Don't cache a failure; the next tap tries again.
    job.catch(() => {
      if (pending.current === job) pending.current = null;
    });
    pending.current = job;
    return job;
  }, [ref]);

  useEffect(() => {
    const t = setTimeout(prepare, 1400);
    // A resize can switch the card between its portrait and wide layouts.
    const onResize = () => {
      pending.current = null;
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, [prepare]);

  return useCallback(async () => {
    let blob: Blob;
    try {
      const job = pending.current ?? prepare();
      if (!job) return;
      blob = await job;
    } catch (e) {
      console.error("Couldn't render the share card:", e);
      notify("Couldn't create the image");
      return;
    }
    const file = new File([blob], `github-wrapped-${year}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          text: `My ${year} on GitHub, wrapped. https://${SITE_HOST}`,
        });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        // Share sheet refused (e.g. activation expired): save it instead.
      }
    }
    download(blob, file.name);
    notify("Card saved");
  }, [prepare, year, notify]);
}
