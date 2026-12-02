import { useEffect, useRef } from "react";
import { canvasSurface } from "../../city/pixel";
import { CARD_H, CARD_SCALE, CARD_W, drawCard, entrantCard } from "../../city/postcard";

/** The entrant's pixel postcard, redrawn as they type their project's name */
export function Postcard({ name, about, className = "" }: { name: string; about: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) drawCard(canvasSurface(ctx), entrantCard(name, about));
  }, [name, about]);
  return (
    <canvas
      ref={ref}
      width={CARD_W}
      height={CARD_H}
      role="img"
      aria-label={`Pixelová pohľadnica: Tu bude stáť web ${name || "vášho projektu"}`}
      className={`block h-auto w-full [image-rendering:pixelated] ${className}`}
    />
  );
}

/** The same postcard at full size (1080×1350) */
function fullSize(name: string, about: string) {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_W * CARD_SCALE;
  canvas.height = CARD_H * CARD_SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(CARD_SCALE, CARD_SCALE);
  drawCard(canvasSurface(ctx), entrantCard(name, about));
  return canvas;
}

/** As a PNG file to download or share */
export function postcardFile(name: string, about: string): Promise<File> {
  return new Promise((resolve, reject) =>
    fullSize(name, about).toBlob(
      (blob) => (blob ? resolve(new File([blob], "pohladnica-siteleveled.png", { type: "image/png" })) : reject(new Error("toBlob"))),
      "image/png",
    ),
  );
}

/**
 * As an image address for an <img>: Facebook's and Instagram's in-app browsers, where most entrants
 * arrive, often can't download files, but a long press on an image still offers to save it
 */
export const postcardDataUrl = (name: string, about: string) => fullSize(name, about).toDataURL("image/png");
