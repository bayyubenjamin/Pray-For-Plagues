"use client";

import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import { loadPlayer } from "@/lib/points";

export default function LabGateModal({
  open,
  onClose,
  joined,
  xHandle,
}: {
  open: boolean;
  onClose: () => void;
  joined: boolean;
  xHandle?: string;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-4">
      <button type="button" className="absolute inset-0 bg-black/80" onClick={onClose} aria-label="Close" />
      <div className="relative w-full max-w-lg border border-green/40 bg-black panel-border p-6 sm:p-8 box-aura max-h-[85vh] overflow-y-auto">
        <button type="button" onClick={onClose} className="absolute top-3 right-4 text-muted font-mono text-xs tracking-widest hover:text-green">
          CLOSE
        </button>

        {joined ? (
          <div className="flex flex-col gap-5 pt-4">
            <p className="font-display text-3xl text-green text-aura tracking-widest">YOU ARE ON THE WAITLIST</p>
            <p className="font-sans text-xs text-muted tracking-widest leading-relaxed">
              WAITLIST IS FOR THE OPENSEA MINT WINDOW. INVENTORY AND LAB ONLY WORK AFTER YOU HOLD A VIAL.
            </p>
            <div className="flex flex-col gap-3">
              <Link
                href="/task"
                className="px-6 py-3 bg-green text-toxic-ink font-mono font-bold text-sm tracking-[0.2em] text-center hover:bg-green-bright"
              >
                OPEN TASK
              </Link>
              <Link
                href="/inventory"
                className="px-6 py-3 border border-green text-green font-mono font-bold text-sm tracking-[0.2em] text-center hover:bg-darkGreen"
              >
                INVENTORY
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5 pt-4">
            <p className="font-display text-3xl text-green text-aura tracking-widest">ENTER LAB</p>
            <p className="font-mono text-[11px] text-ink tracking-widest">JOIN WAITLIST FOR OPENSEA ACCESS.</p>
            <WaitlistForm xHandle={xHandle || loadPlayer().xHandle} />
          </div>
        )}
      </div>
    </div>
  );
}
