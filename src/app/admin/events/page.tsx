"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RequireAuth } from "@/components/RequireAuth";
import { downloadAuthenticated } from "@/lib/api/download";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { eventsApi, type EventInput } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import { formatDateTime, toDateTimeLocal } from "@/lib/format";
import type { EventListItemDto, EventDetailDto, EventFieldOptionDto } from "@/lib/api/types";

interface FieldSelection {
  key: string;
  label: string;
  included: boolean;
  required: boolean;
}

function EventEditor({ editingId, onSaved, onCancel }: { editingId: string | null; onSaved: () => void; onCancel: () => void }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [catalog, setCatalog] = useState<EventFieldOptionDto[]>([]);
  const [fields, setFields] = useState<FieldSelection[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    startsAt: "",
    endsAt: "",
    capacity: "",
    isPaid: false,
    price: "",
    publish: true,
  });

  const load = useCallback(async () => {
    const cat = await eventsApi.fieldCatalog();
    setCatalog(cat);

    let detail: EventDetailDto | null = null;
    if (editingId) detail = await eventsApi.getById(editingId);

    setFields(
      cat.map((c) => {
        const existing = detail?.formFields.find((f) => f.fieldKey === c.key);
        return { key: c.key, label: c.defaultLabel, included: !!existing, required: existing?.required ?? false };
      })
    );

    if (detail) {
      setForm({
        title: detail.title,
        description: detail.description ?? "",
        location: detail.location ?? "",
        startsAt: toDateTimeLocal(detail.startsAtUtc),
        endsAt: detail.endsAtUtc ? toDateTimeLocal(detail.endsAtUtc) : "",
        capacity: detail.capacity != null ? String(detail.capacity) : "",
        isPaid: detail.isPaid,
        price: detail.price != null ? String(detail.price) : "",
        publish: detail.isPublished,
      });
    }
  }, [editingId]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    load().catch((err) => toast.error(errorMessage(err)));
  }, [load, toast]);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const input: EventInput = {
        title: form.title,
        description: form.description || null,
        location: form.location || null,
        startsAtUtc: new Date(form.startsAt).toISOString(),
        endsAtUtc: form.endsAt ? new Date(form.endsAt).toISOString() : null,
        capacity: form.capacity ? Number(form.capacity) : null,
        isPaid: form.isPaid,
        price: form.isPaid && form.price ? Number(form.price) : null,
        publish: form.publish,
        formFields: fields
          .filter((f) => f.included)
          .map((f, i) => ({ fieldKey: f.key, label: null, required: f.required, displayOrder: i })),
      };
      if (editingId) await eventsApi.update(editingId, input);
      else await eventsApi.create(input);
      toast.success(editingId ? "Evento atualizado." : "Evento criado.");
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (catalog.length === 0) return <CardSkeleton />;

  return (
    <Card>
      <CardTitle>{editingId ? "Editar evento" : "Novo evento"}</CardTitle>
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <Input label="Título" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground" htmlFor="desc">Descrição</label>
          <textarea
            id="desc"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-app border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <Input label="Local" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Início" type="datetime-local" required value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
          <Input label="Término (opcional)" type="datetime-local" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} />
        </div>
        <Input label="Capacidade (opcional)" type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />

        <div className="rounded-app border border-border p-4">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              checked={form.isPaid}
              onChange={(e) => setForm({ ...form, isPaid: e.target.checked })}
            />
            Evento pago
          </label>
          {form.isPaid && (
            <div className="mt-3">
              <Input
                label="Preço (R$)"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
          )}
        </div>

        <div className="rounded-app border border-border p-4">
          <p className="text-sm font-medium text-foreground">Campos do formulário de inscrição</p>
          <p className="text-xs text-muted">Escolha quais informações pedir aos inscritos.</p>
          <div className="mt-3 flex flex-col gap-2">
            {fields.map((f, i) => (
              <div key={f.key} className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={f.included}
                    onChange={(e) => setFields((prev) => prev.map((x, j) => (j === i ? { ...x, included: e.target.checked } : x)))}
                  />
                  {f.label}
                </label>
                {f.included && (
                  <label className="flex items-center gap-1 text-xs text-muted">
                    <input
                      type="checkbox"
                      checked={f.required}
                      onChange={(e) => setFields((prev) => prev.map((x, j) => (j === i ? { ...x, required: e.target.checked } : x)))}
                    />
                    obrigatório
                  </label>
                )}
              </div>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" checked={form.publish} onChange={(e) => setForm({ ...form, publish: e.target.checked })} />
          Publicar
        </label>

        <div className="flex gap-3">
          <Button type="submit" loading={loading}>Salvar</Button>
          <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        </div>
      </form>
    </Card>
  );
}

function EventsAdmin() {
  const toast = useToast();
  const [list, setList] = useState<EventListItemDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string | null } | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setList(await eventsApi.managed());
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    load();
  }, [load]);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function remove(id: string) {
    try {
      await eventsApi.remove(id);
      toast.success("Evento excluído.");
      setList((prev) => prev?.filter((e) => e.id !== id) ?? null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  if (editing) {
    return (
      <EventEditor
        editingId={editing.id}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">Eventos</h1>
        <Button size="sm" onClick={() => setEditing({ id: null })}>Novo evento</Button>
      </div>

      {error ? (
        <Card>
          <CardTitle>Não foi possível carregar</CardTitle>
          <CardDescription>{error}</CardDescription>
          <div className="mt-4">
            <Button variant="secondary" onClick={load}>Tentar novamente</Button>
          </div>
        </Card>
      ) : list === null ? (
        <>
          <CardSkeleton />
          <CardSkeleton />
        </>
      ) : list.length === 0 ? (
        <Card>
          <CardTitle>Nenhum evento ainda</CardTitle>
          <CardDescription>Crie o primeiro evento.</CardDescription>
        </Card>
      ) : (
        list.map((e) => (
          <Card key={e.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${e.isPublished ? "bg-success/15 text-success" : "bg-border text-muted"}`}>
                    {e.isPublished ? "Publicado" : "Rascunho"}
                  </span>
                  <span className="text-xs text-muted">{formatDateTime(e.startsAtUtc)}</span>
                </div>
                <h3 className="mt-2 font-semibold text-foreground">{e.title}</h3>
                <p className="text-xs text-muted">
                  {e.registeredCount} inscrito{e.registeredCount === 1 ? "" : "s"}
                  {e.capacity != null && ` de ${e.capacity}`}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap justify-end gap-2">
                <Link href={`/admin/events/${e.id}/checkin`}>
                  <Button size="sm" variant="secondary">Check-in</Button>
                </Link>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    downloadAuthenticated(eventsApi.registrationsCsvPath(e.id), `inscritos-${e.id}.csv`).catch((err) =>
                      toast.error(errorMessage(err))
                    )
                  }
                >
                  CSV
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setEditing({ id: e.id })}>Editar</Button>
                <Button size="sm" variant="danger" onClick={() => remove(e.id)}>Excluir</Button>
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

export default function AdminEventsPage() {
  return (
    <RequireAuth permission="events.manage.own">
      <EventsAdmin />
    </RequireAuth>
  );
}
