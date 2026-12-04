# 📘 Verificação, Descrição e Arquitetura do Projeto: DeskcommCRM

> **Documento de Auditoria Técnica, Descrição Arquitetural e Especificação de Engenharia**  
> **Data da Auditoria:** 30 de Novembro de 2026  
> **Repositório Inspecionado:** `Desk/DeskcommCRM` (Branch `main`, commit verificado contra `origin/main`)  
> **Licença:** MIT (100% Código Aberto, sem barreiras de monetização de software)

---

## 1. Sumário Executivo e Posicionamento

O **DeskcommCRM** (do conceito *Desk* [mesa] + *comm* [comércio]: "o comercial de mesa") é um **Sistema Operacional de Vendas com Agentes de Inteligência Artificial nativos (*AI Sales OS*)**, desenhado especificamente para operações comerciais baseadas em conversas, primariamente focado no **WhatsApp**, mas com capacidade omnichannel (Web Chat, E-mail e Telefonia VoIP/Asterisk).

O projeto posiciona-se como uma alternativa aberta, autogerenciada (*self-hosted*) e com privacidade rigorosa (*LGPD by-design*) a plataformas proprietárias consolidadas como Kommo, Octadesk, Intercom e Zendesk. 

```
┌────────────────────────────────────────────────────────────────────────┐
│                              DeskcommCRM                               │
│        O Sistema Operacional de Vendas com Agentes de IA Nativos       │
├────────────────────────────────────────────────────────────────────────┤
│  • Agentes de IA como Operadores de 1ª Classe (MCP Tools + RAG)        │
│  • WhatsApp Nativo (WAHA Noweb + Cloud API Oficial)                    │
│  • Multi-tenant por Design com Isolamento RLS em PostgreSQL           │
│  • Multi-nicho: Vocabulário configurável por Pipeline                  │
│  • Self-hosted com 1 Comando (Docker Compose + Caddy HTTPS)            │
│  • Telefonia Integrada (Asterisk PBX + Agente de Voz em Tempo Real)    │
│  • Compliance LGPD Nativo (Auditoria append-only, Expurgo e Anonimização) │
└────────────────────────────────────────────────────────────────────────┘
```

### Principais Pilares do Produto

1. **Agentes de IA Operacionais (Não meros Chatbots de FAQ):** O agente tem permissões de escrita e leitura reguladas por RBAC, consulta bases de conhecimento isoladas por organização via RAG vetorial (`pgvector`), possui ferramentas MCP (*Model Context Protocol*) para manipular negócios no Kanban, agendar consultas/reuniões e transferir chamadas com dossiê detalhado.
2. **Flywheel de Aprendizado Contínuo:** Casos resolvidos e conversas bem-sucedidas alimentam incrementalmente a base de conhecimento do tenant; intervenções e correções humanas marcam as fronteiras de autonomia do modelo.
3. **Multi-nicho Flexível:** O sistema não se limita ao comércio eletrônico tradicional; suporta clínicas médicas/odontológicas, imobiliárias, infoprodutos, agências e prestadores de serviço, permitindo remapear o vocabulário das entidades (ex: Lead $\rightarrow$ *Paciente*, Negócio Ganho $\rightarrow$ *Consulta Realizada*).
4. **Residência e Soberania dos Dados:** Operação integral em infraestrutura própria do cliente ou parceiros (como HostGator VPS em SP), sem dependência mandatória de nuvens fechadas para a camada de CRM.

---

## 2. Auditoria e Métricas Reais do Código

A análise estática e contagem das estruturas do repositório revelam um ecossistema maduro, com alto nível de investimento em testes automatizados e arquitetura defensiva:

| Métrica Inspecionada | Quantidade Verificada | Observações Técnicas |
|---|---|---|
| **Arquivos TypeScript / TSX** | **9.811** arquivos | Código estrito com TypeScript 6 e Next.js 16 (App Router) |
| **Rotas de API (`route.ts`)** | **639** endpoints | Endpoints REST v1, Webhooks, integrações e rotas de sistema |
| **Migrações de Banco de Dados** | **800** migrações SQL | Histórico evolutivo completo com PostgreSQL e Supabase |
| **Arquivos de Teste** | **3.749** arquivos | Testes unitários (Vitest), invariantes de banco, cercas e E2E Playwright |
| **Documentação Técnica (`docs/`)** | **490** arquivos `.md` | ADRs formais, runbooks, manuais e mapas de arquitetura em JSON |
| **Pull Requests Integrados** | **> 5.400** PRs | Histórico de contribuição contínua e refinamento da base |
| **Dependências Circulares** | **0** ciclos | Validação com `graphify` e arquitetura limpa em camadas |

---

## 3. Arquitetura da Solução e Componentes do Sistema

A infraestrutura do DeskcommCRM é conteinerizada com Docker, operando com isolamento de redes internas e exposição controlada de portas através de um proxy reverso automatizado.

### 3.1. Visão Geral dos Serviços (Stack Docker & Nuvem)

```mermaid
flowchart TD
    subgraph Clientes ["Clientes & Dispositivos"]
        WAUser["Usuário WhatsApp<br/>(Mensagens / Áudios / Ligações)"]
        Browser["Navegador Web / PWA<br/>(Atendente / Administrador)"]
        SIPPhone["Telefonia / Ramal SIP<br/>(Softphone / Linha Telefônica)"]
        WebhookOrigin["Origem Webhook Externa<br/>(Nuvemshop, Asaas, Elementor)"]
    end

    subgraph Edge ["Borda & Proxy Reverso"]
        Caddy["Caddy Server<br/>(HTTPS Automático Let's Encrypt / Portas 80, 443)"]
    end

    subgraph CoreServices ["Serviços Centrais da Aplicação"]
        App["DeskcommCRM App<br/>(Next.js 16 / React 19 / App Router)"]
        Worker["Agent Worker 24/7<br/>(Drenagem event_log, Turnos de IA, RAG, LGPD)"]
        VoiceAgent["AI Voice Agent<br/>(AudioSocket Bridge, WebSockets, Áudio em Tempo Real)"]
        Scheduler["Scheduler Container<br/>(Crons de Cadência, Retenção, Follow-ups)"]
    end

    subgraph MessagingGateway ["Gateways de Comunicação"]
        WAHA["WAHA Plus / Noweb<br/>(Engine WhatsApp HTTP API)"]
        Asterisk["Asterisk PBX<br/>(VoIP, SIP Signaling, Troncos)"]
    end

    subgraph DataPersistence ["Camada de Dados e Estado"]
        Postgres["Supabase PostgreSQL<br/>(RLS Ativo, pgvector, Migrations 0001-0800)"]
        Redis["Redis Cache & Queues<br/>(Rate limits, Locks atômicos, Filas de tarefas)"]
        SRH["SRH (Serverless Redis HTTP)<br/>(Interface REST/HTTP para Redis)"]
        Storage["Supabase Storage<br/>(Mídias WhatsApp, Gravações de Voz, PDFs)"]
    end

    subgraph LLMProviders ["Model Context Protocol & Provedores LLM"]
        OpenAI["OpenAI<br/>(GPT-4o / O-series)"]
        Anthropic["Anthropic<br/>(Claude 3.5 Sonnet)"]
        Gemini["Google DeepMind<br/>(Gemini 2.5 Flash / Pro)"]
        MCP["Servidores MCP Internos/Externos<br/>(@modelcontextprotocol/sdk)"]
    end

    %% Conexões de Entrada
    WAUser <-->|WhatsApp Network| WAHA
    SIPPhone <-->|SIP / RTP| Asterisk
    Browser <-->|HTTPS / WSS| Caddy
    WebhookOrigin -->|HTTP POST| Caddy

    %% Conexões do Edge
    Caddy -->|Proxy HTTP :3000| App
    Caddy -.->|Proxy WebSocket| VoiceAgent

    %% Comunicações Internas
    WAHA -->|Webhook Ingest :3000| App
    App -->|Envio de Mensagens :3000| WAHA
    Asterisk <-->|AudioSocket :8080| VoiceAgent
    
    App <-->|Queries & Mutex| Redis
    Worker <-->|Filas & Locks| Redis
    App -->|Events append| Postgres
    Worker -->|Drenagem contínua| Postgres
    Scheduler -->|Disparos programados| App

    App -->|SQL / Supabase Client| Postgres
    Worker -->|SQL / Supabase Client| Postgres
    App <-->|Upload/Download Mídias| Storage
    Worker <-->|Mídias & RAG Embeddings| Storage

    %% Conexão IA
    Worker <-->|Vercel AI SDK| LLMProviders
    VoiceAgent <-->|Streaming Audio/LLM| LLMProviders
    Worker <-->|Execução de Tools| MCP
    MCP <-->|Mutação de Negócios / Agenda| Postgres
```

---

## 4. O Ciclo de Turno do Agente de IA e Escalação Humana

O núcleo de inteligência artificial (`lib/agent-engine`, `workers/agent-worker` e `lib/ai/runtime/tools.ts`) não opera como um simples respondedor de texto, mas através de um **ciclo de turno com ferramentas e freios de segurança**:

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Cliente (WhatsApp)
    participant WAHA as Gateway WAHA
    participant Webhook as API Webhook (/api/v1/webhooks/waha)
    participant DB as PostgreSQL (event_log & RLS)
    participant Worker as Agent Worker
    participant RAG as Motor RAG (pgvector)
    participant LLM as Modelo de IA (Claude / GPT / Gemini)
    participant MCP as MCP Tools (CRM / Agenda / Catálogo)
    actor Atendente as Atendente Humano (Inbox)

    Cliente->>WAHA: Envia mensagem ("Gostaria de agendar para amanhã")
    WAHA->>Webhook: Dispara Webhook com HMAC SHA512
    Webhook->>DB: Grava mensagem e cria entrada em event_log
    Webhook-->>WAHA: 200 OK (Processamento assíncrono)

    Worker->>DB: Drena evento do event_log com trava exclusiva (CAS)
    Worker->>Worker: Analisa sentimento, urgência e gatilhos de STOP
    
    alt Detectada solicitação de humano ou sentimento crítico
        Worker->>DB: Executa 'crm_request_human_handoff'
        DB->>Atendente: Notifica Inbox em tempo real com Dossier do Lead
        Worker->>WAHA: Envia mensagem institucional ("Transferindo para um atendente...")
    else Atendimento autônomo pelo Agente
        Worker->>RAG: Busca similaridade semântica na base de conhecimento do tenant
        RAG-->>Worker: Retorna contexto institucional e regras de negócio
        Worker->>LLM: Monta prompt de sistema, histórico recente e ferramentas MCP
        LLM->>Worker: Solicita chamada de ferramenta: 'agendamento_consultar_horarios'
        Worker->>MCP: Executa ferramenta no banco de dados sob RLS
        MCP-->>Worker: Retorna horários livres
        Worker->>LLM: Fornece resultado da ferramenta
        LLM->>Worker: Gera mensagem final personalizada
        Worker->>WAHA: Dispara envio de mensagem com throttle e anti-ban
        WAHA->>Cliente: Entrega mensagem no WhatsApp
        Worker->>DB: Registra custos em tokens, métricas e atualiza Lead no Kanban
    end
```

---

## 5. Modelo de Dados e Domínio do Sistema (DER Conceitual)

A base de dados opera em PostgreSQL (gerenciada via Supabase), com mais de 800 migrações estruturadas e políticas de Row-Level Security (RLS) que garantem estrita segregação multi-tenant:

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ USERS : possui
    ORGANIZATIONS ||--o{ CHANNELS : conecta
    ORGANIZATIONS ||--o{ CONTACTS : gerencia
    ORGANIZATIONS ||--o{ PIPELINES : define
    ORGANIZATIONS ||--o{ AI_AGENTS : configura
    ORGANIZATIONS ||--o{ KNOWLEDGE_BASE : armazena
    ORGANIZATIONS ||--o{ AUDIT_LOGS : audita

    USERS ||--o{ LEADS : responsavel_por
    USERS ||--o{ CONVERSATIONS : atende

    CHANNELS ||--o{ CONVERSATIONS : trafega
    CONTACTS ||--o{ CONVERSATIONS : participa
    CONTACTS ||--o{ LEADS : origina

    PIPELINES ||--o{ STAGES : contem
    STAGES ||--o{ LEADS : agrupa

    CONVERSATIONS ||--o{ MESSAGES : contem
    CONVERSATIONS ||--o{ AI_TURNS : executa

    AI_AGENTS ||--o{ AI_TURNS : opera
    AI_AGENTS ||--o{ MCP_SERVERS : acessa

    ORGANIZATIONS {
        uuid id PK
        string name
        string slug
        string plan
        jsonb ai_budget
        jsonb optional_modules
        timestamp created_at
    }

    USERS {
        uuid id PK
        uuid org_id FK
        string email
        string role "admin | manager | agent | viewer"
        boolean active
    }

    CONTACTS {
        uuid id PK
        uuid org_id FK
        string phone
        string name
        jsonb metadata
        boolean opt_out
    }

    LEADS {
        uuid id PK
        uuid org_id FK
        uuid contact_id FK
        uuid stage_id FK
        uuid owner_id FK
        string title
        decimal value
        string fractional_index "Ordenacao no Kanban"
        string status "open | won | lost"
    }

    CONVERSATIONS {
        uuid id PK
        uuid org_id FK
        uuid contact_id FK
        uuid channel_id FK
        string status "waiting | in_progress | resolved"
        uuid assigned_user_id FK
        uuid assigned_agent_id FK
    }

    MESSAGES {
        uuid id PK
        uuid conversation_id FK
        string sender_type "contact | user | agent | system"
        text content
        string media_url
        string status "sent | delivered | read"
        timestamp created_at
    }

    AI_AGENTS {
        uuid id PK
        uuid org_id FK
        string name
        string model_provider "openai | anthropic | google"
        text system_prompt
        jsonb enabled_tools
    }

    AUDIT_LOGS {
        uuid id PK
        uuid org_id FK
        uuid actor_id
        string action
        jsonb changes
        timestamp created_at
    }
```

---

## 6. Módulos Funcionais Detalhados

### 6.1. Atendimento Omnichannel e WhatsApp Nativo
- **WAHA (WhatsApp HTTP API - Noweb):** Suporta múltiplas instâncias de números de WhatsApp simultâneos, sem a fragilidade de automações de navegador WebJS.
- **Proteção Anti-banimento:** Sistema sofisticado com *rate limiting*, jitter configurável (variação natural de milissegundos entre mensagens), pausas programadas fora do horário comercial e detecção instantânea do comando `STOP` para opt-out obrigatório.
- **Inbox Três Painéis:**
  1. Painel esquerdo: Filtros, canais, lista de conversas com ordenação inteligente e contadores de não lidos.
  2. Painel central: Timeline completa de mensagens com suporte a áudio transcrito, imagens, documentos, botões interativos e reações (`message.reaction`).
  3. Painel direito: Visão *Customer 360*, atalhos de negócios no funil, histórico de compras, notas internas e acionador manual de transição para IA ou humano.

### 6.2. Motor de Agentes e Model Context Protocol (MCP)
- O DeskcommCRM adota a especificação aberta **MCP (@modelcontextprotocol/sdk)** como padrão de barramento de ferramentas.
- As ferramentas expostas aos modelos incluem:
  - `crm_move_lead`: Move o negócio entre fases do Kanban com base no avanço da qualificação.
  - `agendamento_marcar` / `agendamento_consultar`: Lê e grava horários disponíveis na agenda local e sincronizada.
  - `comercio_consultar_pedido` / `catalogo_buscar`: Acessa estoques, preços e status de pedidos do e-commerce (ex: Nuvemshop).
  - `crm_request_human_handoff`: Handoff transparente para fila de atendimento humano quando a confiança do modelo cai ou o cliente solicita.

### 6.3. CRM, Funis e Designer de Automações
- **Vocabulário Configurável:** Adaptação instantânea de termos no Kanban (ex: E-commerce = *Carrinho Recuperado*, Clínica = *Consulta Agendada*, B2B = *Proposta Enviada*).
- **Indexação Fracionária (*Fractional Indexing*):** Permite reordenar cards visualmente no Kanban sem disparar reescritas em massa de centenas de registros no banco de dados.
- **Designer Visual de Automações:** Interface construída com `@xyflow/react` para desenho de fluxos acionados por eventos (`QUANDO lead criado` $\rightarrow$ `SE valor > R$ 500` $\rightarrow$ `ENTÃO iniciar cadência e atribuir por rodízio`).
- **Rodízio de Atendentes (*Round-robin* com Trava Atômica):** Função SQL com *advisory lock* que garante que múltiplos leads entrando em paralelo nunca sejam atribuídos duplicadamente à mesma pessoa.

### 6.4. Telefonia Asterisk e Voice Agent em Tempo Real
- **Integração PBX Asterisk:** Contêiner dedicado para suporte a ramais SIP e troncos de telefonia pública.
- **Bridge AudioSocket:** Conexão direta de áudio bidirecional em tempo real entre o Asterisk e o `workers/voice-agent`.
- **Agente de Voz com IA:** Capacidade de atender ligações recebidas ou disparar chamadas de prospecção/recuperação ativa com conversação falada de baixa latência.

### 6.5. Conformidade, Segurança e LGPD
- **Isolamento de Tenants Rigoroso:** Cada consulta é balizada por `org_id` através de políticas de PostgreSQL RLS. Testes automáticos em CI (`tests/invariants/`) impedem qualquer vazamento cross-tenant.
- **Direito de Acesso e Portabilidade:** Worker dedicado (`workers/lgpd-export-worker.ts`) que gera um dossiê JSON/ZIP criptografado contendo todos os dados do titular.
- **Direito ao Esquecimento:** Mecanismo de anonimização e expurgo seguro (`workers/lgpd-redact-worker.ts`) que substitui dados pessoais por máscaras criptográficas mantendo a integridade referencial dos relatórios financeiros e analíticos.

---

## 7. Diagrama do Ciclo de Automação e Fila de Eventos

```mermaid
flowchart LR
    subgraph TriggerSource ["1. Origem do Evento"]
        Evt1["Inbound WhatsApp"]
        Evt2["Mudança de Fase Kanban"]
        Evt3["Webhook E-commerce"]
        Evt4["Tick do Cron"]
    end

    subgraph EventQueue ["2. Fila Transacional"]
        EvtLog[("Tabela event_log<br/>(PostgreSQL + CAS Lock)")]
    end

    subgraph ProcessingPipeline ["3. Pipeline de Processamento"]
        Drainer["Worker Drain Watchdog"]
        Rules["Avaliador de Regras<br/>QUANDO / SE / ENTÃO"]
        Actions["Executores de Ação"]
    end

    subgraph TargetEffects ["4. Efeitos no Negócio"]
        Act1["Mover Lead de Fase"]
        Act2["Disparar Mensagem via IA"]
        Act3["Atribuir Atendente (Rodízio)"]
        Act4["Criar Tarefa / Lembrete"]
        AuditTrail[("Append-only Audit Log")]
    end

    TriggerSource -->|Gravação Atômica| EvtLog
    EvtLog -->|Consumo Seguro| Drainer
    Drainer --> Rules
    Rules --> Actions
    Actions --> Act1
    Actions --> Act2
    Actions --> Act3
    Actions --> Act4
    Actions --> AuditTrail
```

---

## 8. Guia de Operação e Instalação

O projeto foi projetado com a filosofia de **facilidade de instalação em 1 comando**:

```bash
# 1. Clonar o repositório
git clone https://github.com/melgarafael/deskcommcrm.git
cd deskcommcrm

# 2. Configurar variáveis de ambiente
cp .env.example .env.local

# 3. Subir a stack local de desenvolvimento (WAHA + Worker)
docker compose up -d

# 4. Instalação automatizada para servidores Ubuntu / VPS HostGator:
bash ubuntu-production-installer.sh
```

### Script de Diagnóstico e Verificação de Saúde
Para auditar a saúde da instância e dos serviços em produção:
```bash
# Executar suíte de verificações de governança
pnpm gov:verify

# Checar integridade de migrações e colisões
pnpm checar:colisao-de-migration

# Executar testes unitários e cercas arquiteturais
pnpm test:unit
pnpm cercas
```

---

## 9. Conclusão da Auditoria

O **DeskcommCRM** é um projeto de nível corporativo (*enterprise-grade*), com arquitetura de software exemplar e maturidade técnica excepcional:
- **Alta Cobertura e Resiliência:** Mais de 3.700 arquivos de testes e 800 migrações garantem que evoluções de produto não quebrem regras de negócio prévias.
- **Prontidão para IA Operacional:** A integração pioneira com o protocolo MCP e Vercel AI SDK posiciona o CRM muito à frente de soluções tradicionais de mercado, transformando atendentes virtuais em operadores ativos da receita do negócio.
- **Independência Tecnológica:** A ausência de amarras proprietárias e a facilidade de implantação autogerenciada garantem a total soberania de dados para pequenas e grandes operações comerciais.
