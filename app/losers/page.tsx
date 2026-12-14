"use client";

import { useEffect, useState } from "react";
import { getSession, type Session } from "@/lib/session";

type Row = {
  id: number;
  name: string;
  is_last: boolean;
  wins_excl_auto: number;
  losses_excl_auto: number;
  pushes_excl_auto: number;
  auto_losses: number;
  last_rank: number;
};

/**
 * The race for last place (and its refund). Ranked by the same math as the
 * 🚽 on the standings page — most legit losses, then most pushes, then
 * fewest wins — where "legit" means picks you actually made. Auto-losses
 * (missed deadlines) are shown alongside for shame, but they don't count
 * toward last place; see getStandings in lib/db.ts for why. W and P here are
 * also legit-only, so the visible columns fully explain the order.
 */
export default function LosersPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    setSession(getSession());
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((d: { standings: Row[] }) =>
        setRows(
          [...d.standings].sort(
            (a, b) => Number(a.last_rank) - Number(b.last_rank) || a.name.localeCompare(b.name)
          )
        )
      );
  }, []);

  return (
    <div>
      <header className="flex items-center justify-between gap-3 mb-8">
        <div>
          <p className="font-mono text-xs tracking-widest2 text-amber uppercase">Mortal Locks</p>
          <h1 className="font-display text-2xl font-semibold">Losers</h1>
        </div>
        <div className="flex gap-3 text-xs shrink-0 sm:gap-4 sm:text-sm">
          <a href="/leaderboard" className="text-mute hover:text-ink transition whitespace-nowrap">
            Leaderboard
          </a>
          <a href="/history" className="text-mute hover:text-ink transition whitespace-nowrap">
            Lock Log
          </a>
          <a href="/" className="text-mute hover:text-ink transition whitespace-nowrap">
            This week
          </a>
        </div>
      </header>

      <div className="bg-panel border border-panelLine rounded-2xl shadow-board overflow-hidden">
        {rows === null && <p className="p-6 text-mute font-mono text-sm">Loading the losers…</p>}
        {rows && rows.length > 0 && (
          <div className="flex items-center justify-between px-6 py-3 border-b border-panelLine bg-field/60">
            <span className="font-mono text-[10px] tracking-widest2 uppercase text-mute">Player</span>
            <div className="grid grid-cols-4 gap-2 sm:gap-4 font-mono text-[10px] tracking-widest2 uppercase text-mute">
              <ColHead title="Legit losses — picks you made and lost">LL</ColHead>
              <ColHead title="Auto losses — missed deadlines (don't count for last)">AL</ColHead>
              <ColHead title="Wins (excluding auto-picks)">W</ColHead>
              <ColHead title="Pushes (excluding auto-picks)">P</ColHead>
            </div>
          </div>
        )}
        {rows?.map((r, i) => {
          const tied = rows.some((other, j) => j !== i && other.last_rank === r.last_rank);
          return (
            <div
              key={r.id}
              className="flex items-center justify-between px-6 py-4 border-b border-panelLine last:border-0"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="font-mono text-sm text-mute w-10 shrink-0 whitespace-nowrap">
                  {tied ? `T-${r.last_rank}` : r.last_rank}
                </span>
                <span
                  className={
                    "font-display text-lg truncate " + (r.id === session?.userId ? "text-amber" : "")
                  }
                >
                  {r.name}
                </span>
                {r.is_last && <span title="In last — refund territory">🚽</span>}
              </div>
              <div className="grid grid-cols-4 gap-2 sm:gap-4 font-mono text-lg shrink-0">
                <Cell className="text-loss">{r.losses_excl_auto}</Cell>
                <Cell className="text-loss/60">{r.auto_losses}</Cell>
                <Cell className="text-teal">{r.wins_excl_auto}</Cell>
                <Cell className="text-mute">{r.pushes_excl_auto}</Cell>
              </div>
            </div>
          );
        })}
        {rows?.length === 0 && <p className="p-6 text-mute text-sm">No graded weeks yet.</p>}
      </div>
      {rows && rows.length > 0 && (
        <p className="mt-4 text-mute text-xs">
          Ranked by legit losses, then most pushes, then fewest wins. Auto losses don&apos;t count
          toward last place.
        </p>
      )}
    </div>
  );
}

function ColHead({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <span title={title} className="w-8 text-right">
      {children}
    </span>
  );
}

function Cell({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={"w-8 text-right " + className}>{children}</span>;
}
