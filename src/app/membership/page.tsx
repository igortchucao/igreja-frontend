"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { membershipApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";
import { MembershipStatus } from "@/lib/api/types";

function MembershipForm() {
  const { user, refreshProfile } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  if (user && user.membershipStatus !== MembershipStatus.Visitor) {
    return (
      <Card>
        <CardTitle>Solicitação de membresia</CardTitle>
        <CardDescription>
          {user.membershipStatus === MembershipStatus.Pending
            ? "Sua solicitação está pendente de aprovação pela diretoria."
            : user.membershipStatus === MembershipStatus.Active
              ? "Você já é membro ativo."
              : "Sua solicitação anterior foi recusada. Fale com a liderança."}
        </CardDescription>
      </Card>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await membershipApi.request(message || undefined);
      await refreshProfile();
      toast.success("Solicitação enviada! Aguarde a aprovação.");
      router.push("/");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardTitle>Quero ser membro</CardTitle>
      <CardDescription>
        Envie uma solicitação para que a diretoria confirme sua membresia.
      </CardDescription>
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <label className="text-sm font-medium text-foreground" htmlFor="msg">
          Mensagem (opcional)
        </label>
        <textarea
          id="msg"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          maxLength={1000}
          className="rounded-app border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          placeholder="Conte um pouco sobre você e há quanto tempo frequenta a igreja."
        />
        <Button type="submit" loading={loading}>
          Enviar solicitação
        </Button>
      </form>
    </Card>
  );
}

export default function MembershipPage() {
  return (
    <RequireAuth>
      <div className="mx-auto max-w-md">
        <MembershipForm />
      </div>
    </RequireAuth>
  );
}
