# Camada de mock — rodar o front sem backend

Esta pasta deixa o front **funcionar sozinho, sem o backend (`igreja-backend`) no ar**.
Serve dados de teste do próprio repositório para que o visual possa ser ajustado com
`npm run dev` e nada mais.

## Por que existe (contexto)

- O front é um repositório **separado** do backend e só conversa com ele via REST (`/api/v1`).
- Este repo é entregue a quem cuida do **UX/visual**, que não precisa (nem quer) subir
  um backend .NET + banco para mexer em layout, cores e componentes.
- Então o front detecta sozinho se o backend respondeu: **respondeu → usa o backend
  real; não respondeu → usa estes dados de teste.** Não há flag para ligar/desligar.

## Para quem vai ajustar o visual (UX)

1. `npm install`
2. `npm run dev` — **não precisa subir backend nenhum.**
3. Abra `http://localhost:3000`. O app já aparece populado (notícias, eventos, etc.).
4. Para entrar, use **qualquer e-mail e senha** (ex.: `a@a.com` / `123`). Você entra como
   "Presidente" com acesso a todas as telas, inclusive as de administração.
5. Recarregar a página (F5) mantém a sessão; "Sair" desloga.

**Quer mudar os textos/imagens que aparecem?** Edite [`fixtures.ts`](./fixtures.ts) — é só
uma lista de dados. Salve e a tela atualiza sozinha.

> ⚠️ É um ambiente de demonstração: **criar/editar/excluir** nas telas de admin funciona
> visualmente, mas **não é salvo** (some ao recarregar). Nada aqui valida regra de negócio
> real — isso é papel do backend.

## Para futuras IAs (como funciona e como manter)

Ponto de entrada: [`../client.ts`](../client.ts). Toda chamada passa por `apiFetch`, que
tenta a rede e, **somente em falha de REDE** (backend não respondeu — `fetch` lança), cai
em `resolveMock`:

```ts
try {
  res = await fetch(`${BASE_URL}${path}`, { ... });
} catch {
  return resolveMock<T>(method.toUpperCase(), path, body); // backend fora do ar
}
```

- **Erros HTTP (4xx/5xx) de um backend no ar NÃO caem no mock** — eles seguem normais,
  para não mascarar falhas reais. O fallback é só para "backend inexistente/offline".
- [`resolver.ts`](./resolver.ts) — mapeia `(método, path, body)` para uma fixture, espelhando
  o contrato `/api/v1`. Rota não mapeada → `ApiError(404, "[mock] Rota não mapeada: …")`.
- [`fixtures.ts`](./fixtures.ts) — os dados (sintéticos). Espelham os DTOs de
  [`../types.ts`](../types.ts).
- [`session.ts`](./session.ts) — lembra o login mockado num flag de `localStorage` (só neste
  modo; a app real usa access token em memória + cookie HttpOnly).
- [`resolver.test.ts`](./resolver.test.ts) — testes (vitest). Rode com `npm run test`.

### Ao adicionar um endpoint novo no app

Se você criar uma chamada nova em [`../endpoints.ts`](../endpoints.ts), **mapeie a rota em
`resolver.ts`** e, se precisar, adicione o dado em `fixtures.ts`. Sem isso, a chamada funciona
com o backend real, mas no modo mock retorna 404 `[mock] Rota não mapeada` — o que já é um
bom sinal de que faltou mapear.

### Regras do projeto que continuam valendo

- Estilo sai de `tokens.json`/`globals.css` — não hardcode cor/tamanho (isto aqui é só dado).
- Nada de segredo no bundle. As fixtures são públicas e sintéticas.
