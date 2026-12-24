"use client";
import { useState, type ReactNode } from "react";

/** The filter only hides rows, so the whole list is in the page for search engines and for printing. */
export function Directory({ groups }: { groups: { id: string; name: string; count: number; body: ReactNode }[] }) {
  const [on, setOn] = useState("all");
  return (
    <>
      <div className="filters" role="group" aria-label="Show projects from">
        <button aria-pressed={on === "all"} onClick={() => setOn("all")}>All of it</button>
        {groups.map((g) => <button key={g.id} aria-pressed={on === g.id} onClick={() => setOn(g.id)}>{g.name} <small>{g.count}</small></button>)}
      </div>
      <div className="wards" data-all={on === "all" ? "" : undefined}>{groups.map((g) => <section key={g.id} className="ward" data-off={on !== "all" && on !== g.id ? "" : undefined}>{g.body}</section>)}</div>
    </>
  );
}
