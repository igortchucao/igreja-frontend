"use client";

import { useCallback, useEffect, useState } from "react";
import { feedApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import type { FeedDto } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { NewsCard } from "./NewsCard";
import { NewsModal } from "./NewsModal";
import { PullToRefresh } from "./PullToRefresh";

export function Feed() {
  const [feed, setFeed] = useState<FeedDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openNewsId, setOpenNewsId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setFeed(await feedApi.get());
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    load();
  }, [load]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (error) {
    return (
      <Card>
        <CardTitle>Não foi possível carregar o feed</CardTitle>
        <CardDescription>{error}</CardDescription>
        <div className="mt-4">
          <Button variant="secondary" onClick={load}>
            Tentar novamente
          </Button>
        </div>
      </Card>
    );
  }

  if (feed === null) {
    return (
      <div className="flex flex-col gap-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (feed.sections.length === 0) {
    return (
      <Card>
        <CardTitle>Ainda não há novidades por aqui</CardTitle>
        <CardDescription>
          Quando a igreja publicar notícias, eventos e avisos, tudo aparecerá neste feed.
        </CardDescription>
      </Card>
    );
  }

  return (
    <PullToRefresh onRefresh={load}>
      <div className="flex flex-col gap-8">
        {feed.sections.map((section) => (
          <section key={section.key} className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-foreground">{section.title}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {section.items.map((item) =>
                item.type === "news" ? (
                  <NewsCard key={item.id} item={item} onOpen={setOpenNewsId} />
                ) : null
              )}
            </div>
          </section>
        ))}
      </div>
      <NewsModal newsId={openNewsId} onClose={() => setOpenNewsId(null)} />
    </PullToRefresh>
  );
}
