"use client";

import type { FeedItemDto } from "@/lib/api/types";

export function NewsCard({ item, onOpen }: { item: FeedItemDto; onOpen: (id: string) => void }) {
  const date = item.dateUtc ? new Date(item.dateUtc).toLocaleDateString("pt-BR") : null;

  return (
    <button
      type="button"
      onClick={() => onOpen(item.id)}
      className="w-full overflow-hidden rounded-app border border-border bg-surface text-left shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {item.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.imageUrl} alt="" className="h-40 w-full object-cover" />
      )}
      <div className="p-5">
        <div className="flex items-center gap-2">
          {item.membersOnly && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              Membros
            </span>
          )}
          {date && <span className="text-xs text-muted">{date}</span>}
        </div>
        <h3 className="mt-2 text-base font-semibold text-foreground">{item.title}</h3>
        {item.summary && <p className="mt-1 line-clamp-2 text-sm text-muted">{item.summary}</p>}
      </div>
    </button>
  );
}
