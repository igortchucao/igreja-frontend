"use client";

import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { usersApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/errorMessage";

function ProfileForm() {
  const { user, refreshProfile } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    cpf: "",
    zipCode: "",
    street: "",
    number: "",
    city: "",
    state: "",
  });

  // Sincroniza o formulário quando o perfil carrega/atualiza (setState intencional).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!user) return;
    setForm({
      fullName: user.fullName,
      phone: user.phone ?? "",
      // CPF é write-only: o backend só devolve a versão mascarada (LGPD), então o campo
      // começa vazio e só é enviado se o usuário digitar um CPF novo (ver dica no campo).
      cpf: "",
      zipCode: user.address.zipCode ?? "",
      street: user.address.street ?? "",
      number: user.address.number ?? "",
      city: user.address.city ?? "",
      state: user.address.state ?? "",
    });
  }, [user]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await usersApi.updateMe({
        fullName: form.fullName,
        phone: form.phone || null,
        // Write-only: só envia CPF se o usuário digitou um novo; omitido = mantém o atual.
        ...(form.cpf.trim() ? { cpf: form.cpf.trim() } : {}),
        address: {
          zipCode: form.zipCode || null,
          street: form.street || null,
          number: form.number || null,
          city: form.city || null,
          state: form.state || null,
        },
      });
      await refreshProfile();
      toast.success("Perfil atualizado!");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardTitle>Meu perfil</CardTitle>
      <CardDescription>{user?.email}</CardDescription>
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <Input label="Nome completo" required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Telefone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          <Input
            label="CPF"
            value={form.cpf}
            onChange={(e) => set("cpf", e.target.value)}
            placeholder={user?.cpf ?? "Não informado"}
            hint={
              user?.cpf
                ? `Cadastrado: ${user.cpf}. Preencha apenas para alterar.`
                : "Somente números ou com máscara."
            }
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="CEP" value={form.zipCode} onChange={(e) => set("zipCode", e.target.value)} />
          <Input label="Rua" className="sm:col-span-2" value={form.street} onChange={(e) => set("street", e.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Número" value={form.number} onChange={(e) => set("number", e.target.value)} />
          <Input label="Cidade" value={form.city} onChange={(e) => set("city", e.target.value)} />
          <Input label="UF" maxLength={2} value={form.state} onChange={(e) => set("state", e.target.value)} />
        </div>
        <Button type="submit" loading={loading} className="self-start">
          Salvar alterações
        </Button>
      </form>
    </Card>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <ProfileForm />
    </RequireAuth>
  );
}
