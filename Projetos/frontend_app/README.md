# spatial-analysis-algorithms.app

Interface web (Next.js) para a API de análise espacial: consulta dados abertos de saúde (DATASUS via PySUS) e do IBGE (SIDRA), exibe em tabelas e gera mapas por estado e município.

Substitui o antigo frontend em Streamlit, mantendo as mesmas consultas e regras de negócio.

## Funcionalidades

| Tela                  | O que faz                                                                                                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Início**            | Visão geral das fontes e sistemas disponíveis na API.                                                                                                                                             |
| **SINAN**             | Agravos de notificação: tabela por município, gráficos (ranking e comparação entre grupos) e mapa de prevalência interativo ou PNG, com filtros por município de residência e perfil do paciente. |
| **e-SUS Notifica**    | Doença de Chagas crônica: mesmos recursos do SINAN, contando os casos por ano de notificação ou de diagnóstico (critério dos boletins epidemiológicos).                                           |
| **SIM**               | Mortalidade: tabela por município e mapa de óbitos/taxa.                                                                                                                                          |
| **SINASC**            | Nascidos vivos: tabela por município (sexo, idade da mãe) e mapa de natalidade.                                                                                                                   |
| **SIDRA**             | Consulta qualquer tabela do IBGE, com links para a fonte oficial.                                                                                                                                 |
| **Camadas regionais** | Mapa de municípios e regiões imediatas/intermediárias de um estado.                                                                                                                               |
| **CNES**              | Em breve.                                                                                                                                                                                         |

Em todas as telas: filtros na URL (links compartilháveis), tabela com busca, ordenação e **exportação CSV**, mapas com **download PNG** e visualização ampliada e layout para celular, no visual do Design System do Governo de Pernambuco.

## Integração com o backend deste repositório

Esta pasta é um `git subtree` do repositório [spatial-analysis-algorithms-app](https://github.com/upe-campus-surubim/spatial-analysis-algorithms-app), adaptado à API em `Projetos/backend`:

- SINAN e e-SUS usam os filtros de casos da API como parâmetros de query (`municipalities`, `races`, `sexes`, `age_groups`, `education_levels`, `year_basis`), definidos em `src/lib/cases` e `src/components/cases`.
- Mapas: `/maps/{UF}/{ano}/prevalence` (PNG) e `/prevalence-geojson` (mapa interativo em SVG). Gráficos de grupos: `/charts/{UF}/{ano}/prevalence`.
- A API ainda não tem as rotas de incidência com filtros de data nem a de mortalidade (`/maps/{UF}/{ano}/mortality`, usada pela tela SIM, que segue "em construção").

Para trazer atualizações do repositório original (na raiz do repositório):

```bash
git subtree pull --prefix=Projetos/frontend_app https://github.com/upe-campus-surubim/spatial-analysis-algorithms-app.git main --squash
```

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Design System gov.br/PE ([`@uigovpe/components`](https://ligadigital.pe.gov.br/storybook/)) · Recharts · TanStack Query · nuqs · Vitest.

## Como rodar

Pré-requisitos: Node.js 20.9+ e a API FastAPI rodando (padrão `http://127.0.0.1:8000`).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Acesse <http://localhost:3000>.

### Variáveis de ambiente

| Variável       | Descrição                                                                      |
| -------------- | ------------------------------------------------------------------------------ |
| `API_BASE_URL` | URL da API FastAPI. Usada só no servidor Next (BFF); nunca chega ao navegador. |
| `APP_NAME`     | Nome exibido no título da aba.                                                 |

**API no WSL e Next no Windows:** normalmente `http://127.0.0.1:8000` funciona. Se não funcionar, use o IP do WSL (`hostname -I` dentro do Ubuntu) em `API_BASE_URL` e suba a API com `uvicorn main:app --host 0.0.0.0`.

## Scripts

| Comando                       | Descrição                                        |
| ----------------------------- | ------------------------------------------------ |
| `npm run dev`                 | Servidor de desenvolvimento.                     |
| `npm run build` / `npm start` | Build e execução de produção.                    |
| `npm run lint`                | ESLint (sem avisos permitidos).                  |
| `npm run typecheck`           | Gera tipos de rota e roda o TypeScript.          |
| `npm test`                    | Testes unitários (Vitest).                       |
| `npm run format`              | Prettier.                                        |
| `npm run check`               | Tudo acima, na ordem usada antes de abrir um PR. |

## Arquitetura

```
Navegador ──► /api/* (route handlers Next, BFF) ──► FastAPI (API_BASE_URL)
```

- `src/app`: rotas finas (só reexportam páginas de `src/modules`) e o BFF em `src/app/api`.
- `src/modules/<dominio>`: `pages/`, `hooks/`, `components/`, `utils/` de cada tela.
- `src/components`: componentes compartilhados (layout, filtros, tabela, mapa, gráficos) sobre o Design System do governo.
- `src/lib`: clientes da API, proxy server-side e constantes.
- `src/types`: contratos da API.

Regras completas para contribuir (pessoas e agentes de IA) em [`AGENTS.md`](./AGENTS.md).
