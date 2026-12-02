import Image from "next/image";
import { AntidoteNFT } from "@/lib/types";
import { cn } from "@/lib/utils";
import { RARITY_SPECS } from "@/lib/protocol";

const RARITY_COLORS = {
  COMMON: "text-rarity-common border-rarity-common/30",
  RARE: "text-rarity-rare border-rarity-rare/30",
  EPIC: "text-rarity-epic border-rarity-epic/30",
  LEGENDARY: "text-rarity-legendary border-rarity-legendary/30",
  MYTHIC: "text-rarity-mythic border-rarity-mythic/30",
};

export default function AntidoteCard({
  nft,
  soon = false,
  briefing = false,
  onSelect,
}: {
  nft: AntidoteNFT;
  soon?: boolean;
  briefing?: boolean;
  onSelect?: (nft: AntidoteNFT) => void;
}) {
  const spec = RARITY_SPECS.find((s) => s.rarity === nft.rarity);
  const dim = soon && !briefing;
  const caption = spec?.line || spec?.perk || "";

  return (
    <article
      onClick={() => onSelect?.(nft)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(nft);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${nft.rarity} vial #${nft.id}, view details`}
      className="card-panel card-lift panel-border p-3 flex flex-col gap-3 relative group cursor-pointer focus-visible:outline-none"
    >
      <div className="aspect-[2/3] bg-black border border-green/20 relative overflow-hidden transition-colors duration-300 group-hover:border-green/50">
        {spec?.image && (
          <Image
            src={spec.image}
            alt={`${nft.rarity} antidote vial`}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
            className={`object-cover transition-all duration-300 group-hover:scale-[1.03] ${dim ? "blur-sm opacity-40" : ""}`}
          />
        )}
        {dim && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/70">
            <span className="font-display text-2xl sm:text-3xl text-green text-aura tracking-widest">EMPTY</span>
          </div>
        )}
      </div>

      <div className={`flex items-start justify-between gap-2 ${dim ? "blur-[2px] opacity-50" : ""}`}>
        <div>
          <p className="font-mono text-green text-xs tracking-widest">#{nft.id}</p>
          <p className="font-sans text-white text-sm">LV {nft.level}</p>
        </div>
        <span className={cn("text-[11px] px-2 py-0.5 border uppercase font-mono tracking-wider", RARITY_COLORS[nft.rarity])}>
          {nft.rarity}
        </span>
      </div>

      {briefing && caption && (
        <p className="font-sans text-xs leading-relaxed text-ink">{caption}</p>
      )}

      <span className="mt-auto block w-full py-2.5 border border-green/30 text-green font-mono uppercase text-xs tracking-[0.2em] text-center group-hover:bg-darkGreen transition-colors">
        VIEW DETAILS
      </span>
    </article>
  );
}
