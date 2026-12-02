# AGENTS.md

Guia para atuar neste repositório mantendo padrão, consistência e código limpo.

## Objetivo

- Interface Next.js para a API de análise espacial (FastAPI), substituindo o antigo frontend Streamlit.
- Código organizado por domínio (`modules`) e roteamento (`app`), sem acoplamento desnecessário.
- Interface simples e fluida para o usuário final: textos em português, estados de carregamento/erro/vazio sempre tratados.

## Arquitetura (obrigatório)

- `src/app` contém **apenas entrypoints de rota**, layouts e route handlers.
- Páginas reais ficam em `src/modules/<dominio>/pages/*`; a rota em `src/app` só reexporta (thin route):
  `export { SinanPage as default } from '@/modules/sinan';`
- Lógica de tela reutilizável vai para `src/modules/<dominio>/hooks`.
- Componentes específicos de um domínio ficam em `src/modules/<dominio>/components`; regras puras em `src/modules/<dominio>/utils` (com testes).
- Componentes reutilizáveis entre domínios ficam em `src/components` (`explorer`, `fields`, `map`, `data-table`, `feedback`, `layout`).
- A UI usa o Design System do Governo de Pernambuco (`@uigovpe/components` + `@uigovpe/styles`). Catálogo: https://ligadigital.pe.gov.br/storybook/. Antes de usar uma prop, confira a tipagem instalada em `node_modules/@uigovpe/components`.
- Tipos de contrato da API ficam em `src/types`.

```
src/
├─ app/                     rotas finas, layouts e BFF (app/api)
├─ components/              componentes compartilhados sobre o DS gov (layout, campos, tabela, mapa, gráficos)
├─ hooks/                   hooks genéricos (ex.: useOnDemandQuery)
├─ lib/
│  ├─ api/                  clientes do BFF por domínio (request, errors, query)
│  ├─ constants/            UFs, opções de mapa
│  └─ server-api-proxy.ts   proxy server-side para a FastAPI
├─ modules/<dominio>/       pages/, hooks/, components/, utils/, index.ts
└─ types/                   contratos da API
```

## API e segurança

- O browser **nunca** chama a FastAPI diretamente: sempre `src/app/api/*` → `proxyRequest` → `API_BASE_URL`.
- `API_BASE_URL` é variável server-side. Não use `NEXT_PUBLIC_*` para URLs ou segredos.
- Cada endpoint externo tem um route handler explícito (sem catch-all). Valide segmentos dinâmicos (UF, ano, id) antes de montar a URL.
- Parâmetros seguem o formato que a FastAPI espera: listas como chaves repetidas (`years=2022&years=2023`) e objetos como JSON (`filters`). Use `buildQuery` de `src/lib/api/query.ts`.

## Dados e estado

- Listas estáveis (variáveis, tabelas) usam `useQuery` do TanStack Query (cache na sessão).
- Consultas disparadas por botão usam `useOnDemandQuery` (cache por parâmetros).
- Filtros principais ficam na URL com `nuqs` (links compartilháveis); páginas que usam `nuqs` envolvem o conteúdo em `<Suspense>`.
- Áreas de resultado usam `ResultPanel` para os estados aguardando/carregando/erro/vazio.

## UI

- Preferir componentes de `@uigovpe/components` (Button, Dropdown, MultiSelect, DatePicker, InputText, InputNumber, Checkbox, RadioButton, InputSwitch, Accordion, TabView, Table/Column, Card, Message, Tag, Toast, Dialog via `AppDialog`, Icon, Typography). Ícones: Material Symbols pelo `Icon` do DS.
- Não adicionar Tailwind, shadcn, nem bibliotecas paralelas de componentes, ícones ou toasts. Toast pelo `useAppToast` (`src/components/feedback/ToastProvider.tsx`).
- `Dropdown` precisa de `ariaLabel` e `pt={{ select: { 'aria-label': label } }}`; `MultiSelect` precisa de `inputId` fixo (sem ele o DS gera id aleatório e quebra a hidratação). Use os wrappers de `src/components/fields`.
- Ids de itens do `AdminSideBar` precisam ser ids CSS válidos (o tooltip do DS usa o id como seletor).
- Gráficos: Recharts, com componentes reutilizáveis em `src/components/charts`. Um eixo Y por gráfico (nunca eixo duplo); séries categóricas usam a paleta fixa de `src/components/charts/palette.ts`, sem reciclar cores.
- Consultas ao SINAN passam por `getSinanData`, que repete respostas sem arquivo lido e nunca as mostra como "0 casos". Não dispare várias consultas ao backend em paralelo: ele fica muito mais lento e pode responder vazio.
- Cores, espaçamentos e tipografia via tokens do DS (`--color-*`, `--spacing-*`, `--outline-*`, `--text-*`). CSS local (`src/app/globals.css`) só para composição, grid e responsividade. Cores literais apenas em dados (paletas de mapa e séries de gráfico).
- Todo campo tem `label` (prop `label` dos componentes do DS). Layout deve funcionar em celular.

## Convenções de código

- TypeScript estrito; sem `any`; `import type` para tipos.
- Alias `@/*` para `src/*`.
- Funções pequenas, nomes que reflitam a responsabilidade, erros tratados explicitamente (`getErrorMessage`).
- Comentários só para decisões não óbvias.

## Nova feature

1. Criar `src/modules/<dominio>/` com `pages/`, `hooks/` e `index.ts`.
2. Tipos em `src/types/<dominio>.ts` e cliente em `src/lib/api/<dominio>.ts`.
3. Route handler em `src/app/api/...` chamando `proxyRequest`.
4. Rota em `src/app/(explorer)/<rota>/page.tsx` reexportando do módulo (+ `metadata`).
5. Item de menu em `src/components/layout/navigation.ts`.

Telas ainda não liberadas recebem `underConstruction: true` no item de menu: o `AppShell` mostra o aviso "Em construção" no lugar da página, sem remover o módulo. Para liberar, remova a flag (hoje: SIM, SINASC e CNES).

## Checklist antes de concluir

- `npm run check` (format, lint, typecheck, testes e build) sem erros.
- Testes para utilitários puros novos ou alterados.
- README atualizado quando houver mudança de estrutura ou de fluxo.
- Commits no padrão Conventional Commits: `<type>(<scope>): <resumo>`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->
