# Plano de Elaboração — Metas (MVP Android)

> [!IMPORTANT]
> Este plano consolida todas as decisões alinhadas na entrevista inicial. Nenhuma tela ou código será criado antes da sua confirmação final deste plano.

---

## 1. Visão Geral e Escopo

- **Nome provisório:** `Metas` *(rebranding completo de logo, cores e fontes previsto para depois do MVP)*
- **Design System (Doop):** `Metas — Design System & MVP` (canvas `bzH1FL_PFt`)
- **Design System (Paper — referência inicial):** `Metas — Design System & MVP` (`https://app.paper.design/file/01MB79Q9C4JGRMGFBDBRNAAARR/Pa1`)
- **Plataforma:** Android — foco 100% em uso pessoal no MVP, com geração de APK instalável diretamente no aparelho.
- **Stack principal:** React Native + Expo + TypeScript + Expo Router + SQLite local (`expo-sqlite`) + EAS Build (APK).
- **Persistência:** 100% offline-first no dispositivo, com exportação e importação manual de backup em JSON.
- **Direção visual e UX:** Minimalista, limpo, utilitário e acessível tanto para pessoas jovens quanto mais velhas (alto contraste WCAG AA/AAA, corpo de texto ≥ 16px, áreas de toque ≥ 48dp, linguagem direta em pt-BR).

### Fora do escopo do MVP (Fase 2+)
- Notificações / lembretes agendados no Android.
- Autenticação, backend e sincronização em nuvem.
- Suporte a iOS / iPhone e publicação na Google Play Store.
- Relatórios ou insights gerados por IA.
- Rebranding visual definitivo.

---

## 2. Arquitetura Funcional e Regras de Negócio

### 2.1 Metas Anuais (Formato SMART)
- **Formulário SMART guiado:**
  - **Específica:** título obrigatório + descrição opcional.
  - **Mensurável:** definida e medida pelo avanço das submetas.
  - **Alcançável:** campo reflexivo opcional.
  - **Relevante:** motivo / porquê opcional.
  - **Temporal:** prazo final obrigatório.
- **Organização:** filtro por **ano**, **status** (`Em andamento`, `Concluída`, `Arquivada`) e **categoria opcional** (*Saúde, Estudos, Finanças, Trabalho, Pessoal*).
- **Submetas e progresso:**
  - Cada meta principal é dividida em submetas (marcos de 1 nível) com título, prazo opcional e ordenação.
  - O progresso da meta é calculado automaticamente pelo percentual de submetas concluídas com peso igual (`concluídas / total`).
  - A tela de detalhe da meta também lista quais atividades da rotina estão vinculadas a ela.

### 2.2 Rotinas Fixas, Tarefas Pontuais e Registro de Motivos
- **Rotinas fixas:**
  - Recorrência configurável por **dias da semana** (padrão: todos os dias).
  - Período opcional do dia: `Manhã`, `Tarde`, `Noite` ou `Qualquer hora` (padrão).
  - **Vínculo opcional** de atividades específicas a uma Meta SMART (apenas para contexto e métricas no relatório, sem alterar automaticamente o % de submetas).
- **Tarefas pontuais do dia:**
  - Adição rápida em 1 toque diretamente na tela **Hoje** (ex.: *"Varrer a casa hoje"*).
  - Exibidas junto às rotinas no mesmo agrupamento por período do dia, com etiqueta discreta **`Pontual`** (e tag da meta, se vinculada).
  - **Não concluídas no dia:** permanecem registradas como não feitas naquele dia para preservar a fidelidade do relatório e exibem no dia seguinte um cartão discreto **"Pendências anteriores"** permitindo trazer para hoje com 1 toque ou descartar.
- **Estados diários e check-in retroativo:**
  - Cada atividade do dia possui 4 estados possíveis: `Pendente`, `Concluída`, `Pulada` (*Pular hoje*) e `Não feita`.
  - Navegação para dias anteriores para dar check ou corrigir status retroativamente.
- **Motivos para tarefas `Puladas` e `Não feitas`:**
  - Ao marcar manualmente **"Pular hoje"** ou **"Não feita"**, abre um *bottom sheet* rápido exigindo selecionar **1 motivo em 1 toque** + campo opcional de observação curta.
  - Tarefas deixadas em branco na virada do dia são contabilizadas automaticamente como **`Não feita — sem motivo informado`**, com aviso discreto no topo no dia seguinte para preencher os motivos retroativamente sem bloquear o uso.
  - **7 categorias pré-cadastradas**, divididas em 2 grupos para análise:
    - **Imprevisto / Exceção:** *Viagem / Fora da rotina*, *Saúde / Indisposição*, *Imprevisto externo*.
    - **Atrito / Procrastinação:** *Cansaço / Sem energia*, *Falta de tempo*, *Esqueci*, *Procrastinação / Falta de foco*.
  - O usuário pode cadastrar, editar ou desativar novos motivos em **Ajustes**, escolhendo a qual dos dois grupos pertencem.
- **Integridade histórica:**
  - Editar dias da semana ou arquivar uma rotina fixa nunca altera retroativamente os dias passados (cada dia preserva seu próprio registro/*snapshot*; exclusão usa arquivamento/*soft delete*).

### 2.3 Relatórios Locais (Analytics Determinístico)
Filtro de período (**Semana / Mês / Ano**) estruturado em 4 blocos objetivos:
1. **Resumo e Progressão:** taxa geral de conclusão, gráfico temporal de evolução (dia a dia no mês / mês a mês no ano) e avanço das Metas SMART no período.
2. **Feito vs Não feito:** totais de rotinas fixas e tarefas pontuais (concluídas, puladas, não feitas) + calendário visual mensal (*heatmap* de consistência).
3. **Pontos fortes, pontos fracos e Motivos:**
   - Ranking das rotinas mais cumpridas vs menos cumpridas.
   - Consistência por dia da semana (identificando dias críticos).
   - Dedicação por Meta SMART vinculada.
   - **Análise de Motivos:** quantas tarefas foram puladas/não feitas e quais os principais motivos, separando *Imprevistos* de *Atrito / Procrastinação*.
4. **O que posso melhorar (regras locais):** cartões objetivos gerados automaticamente a partir dos dados (ex.: rotinas abaixo de 40% no mês, principal causa de procrastinação, dias da semana com menor adesão, metas sem submeta concluída há mais de 30 dias).

### 2.4 Navegação e Ajustes
- **Barra inferior fixa com 4 abas (ícone + rótulo sempre visível):**
  1. **Hoje** *(tela inicial)*
  2. **Metas**
  3. **Relatórios**
  4. **Ajustes** (gerenciar rotinas fixas, gerenciar motivos, tema Claro/Escuro/Sistema, exportar e importar backup JSON).

---

## 3. Modelo de Dados SQLite (Visão Conceitual)

```mermaid
erDiagram
    goals ||--o{ subgoals : "possui"
    goals ||--o{ routines : "vincula (opcional)"
    goals ||--o{ daily_entries : "vincula (opcional)"
    routines ||--o{ daily_entries : "gera ocorrencias"
    reason_categories ||--o{ daily_entries : "justifica"

    goals {
        text id PK
        int year
        text title
        text description
        text achievable_note
        text relevant_note
        text deadline
        text category
        text status
        text created_at
    }

    subgoals {
        text id PK
        text goal_id FK
        text title
        text deadline
        int position
        int is_completed
        text completed_at
    }

    routines {
        text id PK
        text title
        text days_of_week_json
        text period_of_day
        text goal_id FK
        int is_archived
        text created_at
    }

    reason_categories {
        text id PK
        text name
        text kind
        int is_default
        int is_archived
    }

    daily_entries {
        text id PK
        text entry_date
        text entry_type
        text routine_id FK
        text title_snapshot
        text period_of_day
        text goal_id FK
        text status
        text reason_id FK
        text reason_note
        text carried_from_date
        text updated_at
    }
```

---

## 4. Fases de Execução e Portões de Aprovação

```mermaid
flowchart LR
    F1["Fase 1: Design System no Paper"] --> G1{"Aprovacao 1"}
    G1 --> F2["Fase 2: 10 Telas no Paper"]
    F2 --> G2{"Aprovacao 2"}
    G2 --> F3["Fase 3: Base Expo + SQLite + UI"]
    F3 --> F4["Fase 4: Modulos do MVP"]
    F4 --> F5["Fase 5: QA e Build APK"]
```

### Fase 1 — Design System no Paper *(Portão de Aprovação 1)*
Antes de desenhar qualquer tela, montar no **Paper** a página completa do **Design System** contendo:
- **Tokens:** paleta Modo Claro (principal, fundo off-white suave, alto contraste, primária Azul/Índigo sereno, semânticas Verde/Âmbar/Vermelho suave) + tokens equivalentes de Modo Escuro; escala tipográfica acessível (≥ 16px); espaçamentos e raios.
- **Componentes reutilizáveis:** botões, inputs, barra inferior de 4 abas, seletores segmentados, tags/chips (Pontual, Meta, Motivos), cards de atividade nos 4 estados (`Pendente`, `Concluída`, `Pulada`, `Não feita`), cards de Meta SMART com barra de progresso, base de *bottom sheet*, cards de métricas e célula de calendário *heatmap*.
- **Critério de passagem:** revisão e aprovação sua do Design System antes de iniciar a Fase 2.

### Fase 2 — Montagem das 10 Telas no Paper *(Portão de Aprovação 2)*
Usando exclusivamente os tokens e componentes aprovados na Fase 1, montar as 10 vistas do app no Paper:
1. **Hoje** (lista por período, seletor de data, cartão de pendências de ontem e aviso de tarefas sem motivo)
2. **Bottom Sheet — Nova Tarefa Pontual**
3. **Bottom Sheet — Registrar Motivo** (Pular / Não feita)
4. **Metas** (filtro por ano/status, cards SMART com progresso)
5. **Detalhe da Meta SMART** (5 pilares, submetas, rotinas vinculadas)
6. **Nova / Editar Meta SMART** (formulário SMART + submetas)
7. **Relatórios** (Semana/Mês/Ano, progressão, calendário, ranking, motivos de procrastinação/pulos e cartões de melhoria)
8. **Ajustes** (atalhos, tema, exportar/importar backup JSON)
9. **Gerenciar Rotinas Fixas + Cadastro/Edição**
10. **Gerenciar Motivos** (lista e cadastro com tipo Imprevisto vs Atrito)
- **Critério de passagem:** revisão e aprovação sua das telas antes de iniciar o código.

### Fase 3 — Fundação Técnica do Projeto
- Inicialização do projeto React Native com Expo, TypeScript e Expo Router.
- Transposição fiel dos tokens e componentes aprovados no Paper para a camada de UI.
- Configuração do `expo-sqlite` com migrações versionadas, *seed* inicial dos 7 motivos e repositório de dados tipado.

### Fase 4 — Implementação dos Módulos do MVP
- **4A — Metas SMART:** CRUD completo de metas e submetas, cálculo de progresso, filtros e reordenação.
- **4B — Rotinas & Tela Hoje:** motor de geração/snapshot diário de rotinas por dia da semana, tarefas pontuais, navegação retroativa, pendências anteriores e fluxo completo de motivos.
- **4C — Relatórios Locais:** queries analíticas locais + motor determinístico de insights (*O que melhorar*) + gráficos e calendário mensal.
- **4D — Ajustes & Backup:** gestão de rotinas fixas, gestão de motivos, alternância de tema (Claro/Escuro/Sistema) e exportação/importação de backup JSON validado.

### Fase 5 — Verificação e Build do APK Android
- Testes automatizados das regras críticas (cálculo SMART, recorrência por dia da semana, snapshots históricos, virada de dia, agregações do relatório e backup/restore JSON).
- Verificação visual comparando a implementação com o Paper.
- Configuração do `eas.json` e build do perfil de preview/produção gerando o **APK Android** para instalação direta no seu aparelho.

---

## 5. Regras de Programação e Versionamento (Obrigatórias)

Todo agente ou desenvolvedor que atuar neste projeto deve seguir obrigatoriamente as regras abaixo durante o desenvolvimento:

1. **Conventional Commits (obrigatório):**
   - Todo commit deve seguir o padrão **Conventional Commits** (`<tipo>(<escopo opcional>): <descrição objetiva>`), com mensagens claras em português.
   - Exemplos: `feat(metas): adicionar cálculo automático de progresso por submetas`, `fix(rotinas): preservar snapshot histórico ao arquivar rotina`, `refactor(ui): aplicar tokens de cor do Design System`, `test(relatorios): cobrir agregação de motivos por período`, `chore(db): criar migração inicial do SQLite`.
   - Commits pequenos, coesos e organizados por entrega lógica para facilitar revisão e histórico.

2. **Comentários de código em português (obrigatório):**
   - Todo código produzido deve incluir **comentários objetivos em português**, facilitando a leitura e revisão tanto por humanos quanto por outros agentes.
   - **Equilíbrio na medida certa:** evitar blocos gigantes e comentários óbvios que apenas repetem a linha de código; priorizar **minitextos claros** explicando trechos relevantes de uma função, regras de negócio não triviais e o **porquê** de determinada escolha técnica.

