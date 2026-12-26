"use client";

import { useState, type ReactNode } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { BOARDS, boardLabel, type Board } from "@/lib/ipo/format";
import { useT } from "@/lib/i18n/client";

type View = { heading: ReactNode; content: ReactNode };

/** The Mainboard and SME switch beside the first heading. Both boards come from the server; only the chosen one shows. */
export function BoardTabs({ views }: { views: Record<Board, View> }) {
  const { common, home } = useT();
  const [chosen, setChosen] = useState<Board>("Mainboard");
  const show = (part: keyof View) => BOARDS.map((board) => <div key={board} hidden={board !== chosen}>{views[board][part]}</div>);

  return (
    <div className="pt-10 sm:pt-12">
      <div className="mb-5 flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
        <div>{show("heading")}</div>
        <SegmentedControl
          label={home.board}
          options={BOARDS.map((board) => ({ value: board, label: boardLabel(common.board, board) }))}
          value={chosen}
          onChange={setChosen}
          className="shrink-0 [&>button]:min-h-11 md:[&>button]:min-h-9"
        />
      </div>
      {show("content")}
    </div>
  );
}
