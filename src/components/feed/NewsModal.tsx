"use client";

import { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { newsApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import type { NewsDto } from "@/lib/api/types";

export function NewsModal({ newsId, onClose }: { newsId: string | null; onClose: () => void }) {
  const [news, setNews] = useState<NewsDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!newsId) {
      setNews(null);
      setError(null);
      return;
    }
    let active = true;
    newsApi
      .getById(newsId)
      .then((n) => active && setNews(n))
      .catch((e) => active && setError(errorMessage(e)));
    return () => {
      active = false;
    };
  }, [newsId]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Sanitização no cliente (defesa em profundidade — o backend já sanitiza ao salvar).
  const safeHtml = news ? DOMPurify.sanitize(news.body) : "";

  return (
    <Modal open={!!newsId} onClose={onClose} title={news?.title}>
      {error ? (
        <p className="text-danger">{error}</p>
      ) : !news ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      ) : (
        <article
          className="prose-sm max-w-none text-sm text-foreground [&_a]:text-primary [&_a]:underline [&_h2]:mt-4 [&_h2]:font-semibold [&_p]:mt-2"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      )}
    </Modal>
  );
}
