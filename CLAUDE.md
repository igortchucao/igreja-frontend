@AGENTS.md

# igreja-frontend — contexto para desenvolvimento

Este é o **frontend web (Next.js/React)** do projeto Igreja, desenvolvido por um
squad de agentes. Você (frontend) recebe uma tarefa `T-NN` e trabalha aqui.
Você **só programa** — não decide nada de visual.

## O que é o projeto

Plataforma de gestão de igreja (membros, eventos, pagamentos, ensino). Contexto
completo em `SquadVirtual/docs/projeto/contexto.md` (concedido em leitura:
`C:\Users\igors\source\repos\SquadVirtual`).

## Como você trabalha

1. Protocolo do squad: `SquadVirtual/CLAUDE.md`. Stack: `SquadVirtual/docs/projeto/stack.md`.
2. **Visual vem pronto do UX** — você implementa, não escolhe:
   - `SquadVirtual/docs/ux/telas/<tela>.md` — a tela e todos os estados
   - `SquadVirtual/docs/ux/estilo-visual.md` e `docs/ux/tokens.json` — o design
   - Faltou um valor visual? A spec está incompleta → registre Dúvida, não improvise.
3. **Contrato de API:** `SquadVirtual/docs/arquitetura/contratos/`. Se o backend
   não existe ainda, faça mock na camada de dados e sinalize no PR.

## Testes e cobertura (obrigatório)

- Testes (vitest) de componentes e lógica, **cobertura ≥ 90%**:
  ```bash
  npm run test -- --coverage
  ```
  Reporte o percentual no PR. Abaixo de 90% sem justificativa, o QA reprova.

## Regras

- Todo estilo sai de `tokens.json` — valor de cor/tamanho na mão é rejeição.
- Nenhum segredo no bundle (tudo que vai ao cliente é público).
- Entrega: branch `frontend/<T-NN>-<slug>` + PR para `main`. **Merge é humano.**
- Você não altera as specs em `SquadVirtual/docs/`.
