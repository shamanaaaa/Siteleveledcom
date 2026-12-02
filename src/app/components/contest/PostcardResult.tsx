import { useEffect, useState, type ReactNode } from "react";
import { Download, Share2 } from "lucide-react";
import type { Platform } from "../../lib/contest";
import { Postcard, postcardDataUrl, postcardFile } from "./Postcard";
import { InstagramPost, SharePost } from "./SharePost";

/*
 * An entrant's finished postcard with the ways to save it and the giveaway posts: shown after
 * sending the form, and on /vianoce/ again when someone opens the link from their confirmation email.
 */
export function PostcardResult({
  name,
  about,
  platform,
  intro,
  children,
}: {
  name: string;
  about: string;
  /** Which post buttons to show; "" shows both */
  platform: Platform | "";
  intro: ReactNode;
  /** Under the buttons */
  children?: ReactNode;
}) {
  const [image, setImage] = useState("");
  const [shareNote, setShareNote] = useState("");
  const [canShareFiles, setCanShareFiles] = useState(false);

  // A real image, because a long press can save it where downloads don't work (in-app browsers)
  useEffect(() => {
    setImage(postcardDataUrl(name, about));
    setCanShareFiles("canShare" in navigator && window.matchMedia("(pointer: coarse)").matches);
  }, [name, about]);

  const download = async () => {
    const file = await postcardFile(name, about);
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const share = async () => {
    const file = await postcardFile(name, about);
    if (!navigator.canShare?.({ files: [file] })) return download();
    // The visitor may close the share sheet; nothing to do then
    await navigator.share({ files: [file] }).catch(() => undefined);
    setShareNote("Na Instagrame ju môžete pridať do príbehu, na Facebooku do komentára.");
  };

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        {intro}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={canShareFiles ? share : download}
            className="flex h-[56px] items-center gap-2.5 rounded-[18px] bg-ink px-6 text-[1.02rem] font-extrabold text-white transition-colors hover:bg-[#26104D]"
          >
            {canShareFiles ? <Share2 size={18} className="text-mint" /> : <Download size={18} className="text-mint" />}
            {canShareFiles ? "Uložiť alebo zdieľať pohľadnicu" : "Stiahnuť pohľadnicu"}
          </button>
          {platform !== "instagram" && <SharePost />}
          {platform !== "facebook" && <InstagramPost />}
        </div>
        {shareNote && <p className="mt-3 text-[0.9rem] text-subtle">{shareNote}</p>}
        <p className="mt-4 text-[0.9rem] text-subtle">
          Súťažný príspevok je pripnutý navrchu stránky SiteLeveled na{" "}
          {platform === "instagram" ? "Instagrame" : platform === "facebook" ? "Facebooku" : "Facebooku aj Instagrame"}.
        </p>
        {children}
      </div>
      <div>
        <div className="rounded-card bg-night p-3 shadow-[0_44px_90px_-36px_rgba(17,1,40,0.5)] sm:p-4">
          {image ? (
            <img src={image} width={1080} height={1350} alt={`Pixelová pohľadnica: Tu bude stáť web ${name}`} className="block h-auto w-full" />
          ) : (
            <Postcard name={name} about={about} />
          )}
        </div>
        <p className="mt-3 text-[0.9rem] leading-relaxed text-subtle">
          Ak sa pohľadnica nestiahne, podržte na nej prst (na počítači kliknite pravým tlačidlom myši) a zvoľte Uložiť obrázok.
        </p>
      </div>
    </div>
  );
}
