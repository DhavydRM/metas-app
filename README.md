<img src="assets/icon.svg" width="64" height="64" alt="Metas">

# Metas (MVP Android)

Aplicativo mobile offline-first (focado inicialmente em **Android**) para acompanhamento de **Metas Anuais no formato SMART**, **Rotinas Fixas + Tarefas Pontuais do dia** (com registro de motivos para pulos/falhas) e **Relatórios Locais** de progressão.

> Documentação completa de produto, regras de negócio e roadmap: [docs/plano-elaboracao.md](docs/plano-elaboracao.md)
> Design System v1.0 no Doop: canvas `bzH1FL_PFt`

---

## Stack Principal

- **React Native + Expo (SDK 58)** com **TypeScript (`strict: true`)**
- **Expo Router** (navegação por arquivos com 4 abas fixas)
- **SQLite local (`expo-sqlite`)** com migrações versionadas (`src/db/migrations.ts`) e 7 motivos padrão pré-cadastrados
- **EAS Build** (`eas.json`) configurado para gerar **APK Android** (`preview` e `production`)
- **Vitest** (`vitest.config.ts`) para testes unitários das regras de negócio e persistência

---

## Estrutura do Projeto

```text
metas-app/
├── app/                         # Rotas do Expo Router
│   ├── _layout.tsx              # Fontes (Plus Jakarta Sans), SQLite init e ThemeProvider
│   ├── (tabs)/                  # Navegação inferior fixa de 4 abas
│   │   ├── _layout.tsx
│   │   ├── index.tsx            # Aba Hoje (rotinas + pontuais + motivos)
│   │   ├── metas.tsx            # Aba Metas (SMART + submetas)
│   │   ├── relatorios.tsx       # Aba Relatórios (analytics local)
│   │   └── ajustes.tsx          # Aba Ajustes (rotinas fixas, motivos, tema, backup JSON)
│   └── metas/                   # Rotas de detalhe e formulário de metas SMART
├── src/
│   ├── components/ui/           # Primitivos compartilhados do Design System
│   │   ├── BottomSheetModal.tsx
│   │   ├── MetasBottomNav.tsx
│   │   ├── MetasButton.tsx
│   │   ├── MetasCleanField.tsx
│   │   ├── MetasFilterChip.tsx
│   │   ├── MetasProgressBar.tsx
│   │   ├── MetasSegmentedControl.tsx
│   │   └── MetasTag.tsx
│   ├── db/                      # Conexão SQLite, tipos e migrações versionadas
│   │   ├── database.ts
│   │   ├── migrations.ts
│   │   └── types.ts
│   ├── features/                # Módulos isolados por tela/domínio
│   │   └── metas/               # Módulo SMART já implementado (PR #1)
│   └── theme/                   # Tokens (Modo Claro + Dark) e ThemeContext
│       ├── tokens.ts
│       └── ThemeContext.tsx
├── tests/                       # Suítes Vitest de lógica e repositório
├── docs/plano-elaboracao.md     # Plano oficial do MVP e regras obrigatórias
├── app.json                     # Configuração Expo Android
├── eas.json                     # Perfis EAS Build para geração de APK
├── tsconfig.json                # Alias @/* -> ./src/*
└── vitest.config.ts             # Configuração de testes
```

---

## Comandos Úteis

```bash
npm ci               # Instala dependências exatamente como no lockfile (.npmrc já configurado)
npm run typecheck    # Valida TypeScript em modo strict
npm test             # Executa todas as suítes Vitest
npm run start        # Inicia o bundler Expo
npx eas build --platform android --profile preview   # Gera APK Android instalável
```

---

## Guia Obrigatório para Agentes e Colaboradores (Worktrees)

1. **Sincronize com `origin/main` antes de desenvolver:** faça rebase ou merge da `origin/main` no seu worktree para herdar a configuração Expo, tokens, componentes base e migrações SQLite.
2. **Isole seu módulo:** coloque lógica, repositórios, hooks e componentes da sua tela em `src/features/<modulo>/` (ex.: `src/features/hoje/`, `src/features/relatorios/`, `src/features/ajustes/`) para evitar conflitos entre PRs paralelos.
3. **Reutilize a base compartilhada:**
   - Cores, tipografia, espaçamentos e raios via `useTheme()` (`@/theme/ThemeContext`) e `@/theme/tokens` — nunca hardcode hexes.
   - Primitivos de UI em `@/components/ui/*`.
   - Persistência local via `getDatabase()` (`@/db/database`); se precisar de novas tabelas ou colunas, adicione uma nova versão incremental em `src/db/migrations.ts` (nunca altere a versão 1 já publicada).
4. **Conventional Commits (obrigatório):** todo commit deve seguir `<tipo>(<escopo>): <descrição em português>` (ex.: `feat(hoje): adicionar check-in diário e registro de motivo`).
5. **Comentários em português (obrigatório):** inclua comentários curtos e objetivos em português explicando blocos relevantes e o porquê das escolhas técnicas.
