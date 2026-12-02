import type { LucideIcon } from "lucide-react";

// Premium icon language for the site: outline icons on the same 24x24 grid
// and 1.5px stroke as the bottom nav, drawn in green. The chip is what makes
// them read as premium instead of generic — a bordered, glowing square that
// matches the card panels. Use PfpIcon for section/step/phase marks and
// PfpIconInline for icons inside text rows and buttons.
export function PfpIcon({
  icon: Icon,
  size = 18,
  className = "",
}: {
  icon: LucideIcon;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center w-9 h-9 border border-green/30 bg-darkGreen/40 text-green shadow-[0_0_12px_rgba(92,232,72,0.25)] ${className}`}
    >
      <Icon size={size} strokeWidth={1.5} />
    </span>
  );
}

export function PfpIconInline({
  icon: Icon,
  size = 14,
  className = "",
}: {
  icon: LucideIcon;
  size?: number;
  className?: string;
}) {
  return <Icon aria-hidden="true" size={size} strokeWidth={1.5} className={`shrink-0 ${className}`} />;
}
