# DESKCOMMCRM | SAAS MOZAMBIQUE
## Estudo de Viabilidade, Arquitetura Comercial e Recomendações Estratégicas para Operação SaaS em Moçambique

---

| Atributo do Documento | Detalhe |
|---|---|
| **Projeto Base** | DeskcommCRM (*AI Sales OS* — Open Source, MIT) |
| **Mercado-Alvo** | República de Moçambique (PMEs, Clínicas, Imobiliárias, Educação, Comércio e Grandes Empresas) |
| **Moeda de Operação** | Metical Moçambicano (MZN) |
| **Fuso Horário** | `Africa/Maputo` (UTC+2) |
| **Natureza do Documento** | Estudo Consultivo, Recomendações Técnicas, Comerciais, Jurídicas e Financeiras (**Zero alterações no código-fonte**) |
| **Data de Elaboração** | 03 de Dezembro de 2026 |
| **Referência Cambial (BM)** | ~63,27 – 64,54 MZN / 1 USD (`[FACTO VERIFICADO]` — Banco de Moçambique, Dez/2026) |

> **Nota Metodológica (§18):** Este documento separa rigorosamente factos comprovados de estimativas e projeções. Cada afirmação relevante encontra-se classificada como **`[FACTO VERIFICADO]`**, **`[DADO DO PROJETO]`**, **`[ESTIMATIVA]`**, **`[PROJEÇÃO]`**, **`[HIPÓTESE]`** ou **`[NÃO CONFIRMADO]`**, acompanhada do respetivo **Nível de Confiança** (**ALTO**, **MÉDIO** ou **BAIXO**). Onde não existem valores públicos confirmados pelos fornecedores, indica-se explicitamente **A CONFIRMAR COM O FORNECEDOR**.

---

## Índice

1. [Introdução Executiva](#1-introdução-executiva)
2. [Análise da Situação Atual do DeskcommCRM](#2-análise-da-situação-atual-do-deskcommcrm)
3. [Adaptação ao Mercado Moçambicano](#3-adaptação-ao-mercado-moçambicano)
4. [Estratégia de Pagamentos — Mobile Money e Agregadores](#4-estratégia-de-pagamentos--mobile-money-e-agregadores)
5. [Modelo de Negócio — Planos SaaS por Assinatura (MZN)](#5-modelo-de-negócio--planos-saas-por-assinatura-mzn)
6. [Arquitetura Funcional para Gestão Automática de Assinaturas](#6-arquitetura-funcional-para-gestão-automática-de-assinaturas)
7. [Estratégia de Localização e Experiência do Utilizador](#7-estratégia-de-localização-e-experiência-do-utilizador)
8. [Inteligência Artificial e Sustentabilidade de Custos](#8-inteligência-artificial-e-sustabilidade-de-custos)
9. [Infraestrutura e Hospedagem para Moçambique](#9-infraestrutura-e-hospedagem-para-moçambique)
10. [Legislação e Conformidade em Moçambique](#10-legislação-e-conformidade-em-moçambique)
11. [Mercados e Segmentos de Clientes Prioritários](#11-mercados-e-segmentos-de-clientes-prioritários)
12. [Estratégia de Comercialização e Lançamento](#12-estratégia-de-comercialização-e-lançamento)
13. [Análise Financeira e Viabilidade (10 a 500 Clientes)](#13-análise-financeira-e-viabilidade-10-a-500-clientes)
14. [Roadmap de Implementação Futura](#14-roadmap-de-implementação-futura)
15. [Matriz de Riscos e Mitigações](#15-matriz-de-riscos-e-mitigações)
16. [Conclusões e Quadro de Decisão](#16-conclusões-e-quadro-de-decisão)
17. [Referências e Fontes Consultadas](#17-referências-e-fontes-consultadas)

---

## 1. Introdução Executiva

O **DeskcommCRM** é um sistema operacional de vendas com agentes de inteligência artificial nativos (*AI Sales OS*), construído sobre Next.js 16, React 19, PostgreSQL/Supabase com *Row-Level Security* (RLS), WhatsApp HTTP API (WAHA), telefonia VoIP (Asterisk) e protocolo aberto **MCP** (`@modelcontextprotocol/sdk`) `[DADO DO PROJETO]`.

Em Moçambique, o **WhatsApp** consolidou-se como o principal canal de atendimento e fechamento de negócios para empresas de todos os portes. Contudo, a maioria das empresas locais gere o WhatsApp de forma manual (em telemóveis partilhados ou WhatsApp Web sem histórico centralizado), perdendo contactos, sem funil de vendas e sem automação. Paralelamente, a penetração de cartões de crédito internacionais é reduzida, sendo o comércio digital nacional sustentado pelas carteiras móveis **M-Pesa** (Vodacom), **e-Mola** (Movitel) e **mKesh** (Tmcel) `[FACTO VERIFICADO]`.

O próprio desenho arquitetural do DeskcommCRM prevê explicitamente o **"Eixo 3 — Cobrança do Revendedor"** ([`docs/adr/0004-cobranca-do-revendedor.md`](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/docs/adr/0004-cobranca-do-revendedor.md)), autorizando que quem instala a plataforma possa criar planos, oferecer período experimental, cobrar assinaturas e gerir suspensões automáticas das empresas clientes `[DADO DO PROJETO]`.

Este documento apresenta o plano estratégico, técnico, comercial, fiscal e financeiro para operar o DeskcommCRM como um **SaaS B2B moçambicano** cobrado por assinatura mensal ou anual em **Meticais (MZN)**.

---

## 2. Análise da Situação Atual do DeskcommCRM

Com base na inspeção direta do repositório (modo somente leitura), o projeto apresenta os seguintes factos técnicos relevantes para a operação SaaS `[DADO DO PROJETO]` *(Confiança: ALTO)*:

| Componente / Capacidade | Estado Atual no Repositório | Impacto para o SaaS Moçambique |
|---|---|---|
| **Multi-tenancy & Isolamento** | PostgreSQL + Supabase com RLS rigoroso e testes de invariantes em CI (`tests/invariants/`). | Permite hospedar centenas de empresas moçambicanas na mesma instância com segregação lógica garantida. |
| **Motor de Cobrança (`lib/cobranca/`)** | Já implementado para o Eixo 3: planos (`planos.ts`), régua de atraso (`regua.ts`), limites (`fn_limite_do_plano`), ativação e suspensão (`organizations.status`). | A lógica de negócio de SaaS já existe; falta adicionar `MZN` e um adaptador de pagamento moçambicano. |
| **Moedas Suportadas (`vocabulario.ts`)** | Atualmente aceita `BRL`, `USD` e `EUR` (com CHECK constraint no banco). | Requer futura expansão do `CHECK` no PostgreSQL e do tipo `MOEDAS` para incluir `MZN`. |
| **Provedores de Pagamento (`lib/cobranca/provedores/`)** | Implementados: `stripe.ts`, `asaas.ts` e `efi.ts`, todos atrás do contrato único `contrato.ts`. | Arquitetura desacoplada por interface; facilita plugar M-Pesa / e-Mola / Agregador sem reescrever a régua. |
| **Régua de Tolerância (`regua.ts`)** | Piso mínimo de **5 dias** de tolerância (`PISO_DA_TOLERANCIA_DIAS = 5`) e espera de 48h após aviso final antes de suspender. | Muito adequado ao contexto moçambicano, onde clientes precisam de janela para carregar saldo no Mobile Money. |
| **Limites por Plano (`RECURSOS`)** | Controla nativamente `max_assentos` (utilizadores), `max_canais` (números WhatsApp) e `teto_ia_usd_cents` (orçamento de IA em cêntimos de USD). | Permite vender planos em MZN mantendo o teto técnico de IA protegido em USD! |
| **Contabilidade de IA (`lib/ai/cost.ts`)** | Calcula custos fracionados por milhão de tokens via tabela `ai_pricing` (OpenAI, Anthropic, Google Gemini). | Garante que classificações leves não sejam superestimadas e protege a margem contra abuso de tokens. |
| **Marca Própria (White-Label)** | Suportado nativamente (`docs/white-label.md`), com personalização de marca por instalação e por organização. | Permite operar o SaaS com marca moçambicana própria (domínio `.co.mz`, identidade visual local). |
| **Canais de Atendimento** | WAHA (WhatsApp Noweb multi-número), Web Chat, E-mail, Asterisk VoIP + `voice-agent`. | Cobre integralmente o atendimento conversacional e telefónico em Moçambique. |

### Diagrama 1 — Arquitetura Proposta de SaaS para Moçambique

```mermaid
flowchart TB
    subgraph ClientesMZ ["Clientes Empresariais em Moçambique (Maputo, Matola, Beira, Nampula)"]
        EmpresaA["Empresa A (Clínica)<br/>Smartphone / Browser"]
        EmpresaB["Empresa B (Imobiliária)<br/>Smartphone / Browser"]
        ConsumidorFinal["Consumidor Final<br/>WhatsApp (+258 84/85/86/87/82/83)"]
    end

    subgraph EdgeMZ ["Borda HTTPS & Domínio .co.mz"]
        Caddy["Caddy Reverse Proxy<br/>(SSL Let's Encrypt / Compressão)"]
    end

    subgraph CloudSA ["Infraestrutura Cloud (África do Sul: Cidade do Cabo / Joanesburgo)"]
        NextApp["DeskcommCRM SaaS Core<br/>(Next.js 16 + API v1 + Painel Admin)"]
        Worker["Agent Worker 24/7<br/>(Turnos IA, RAG, Drenagem event_log)"]
        Scheduler["Scheduler Cron<br/>(Régua de Cobrança, Vencimentos, Lembretes)"]
        WAHA["WAHA Plus (Noweb)<br/>(Sessões WhatsApp Multi-Tenant)"]
        Redis["Redis + SRH<br/>(Locks Atômicos, Filas, Rate Limit)"]
        Postgres[("PostgreSQL + pgvector<br/>(RLS Multi-Tenant + Tabelas de Assinatura)")]
    end

    subgraph PagamentosMZ ["Ecossistema Financeiro Moçambicano"]
        Agregador["Agregador MZ (ex: PaySuite / Paytek)<br/>ou APIs Diretas"]
        MPesa["M-Pesa (Vodacom)"]
        EMola["e-Mola (Movitel)"]
        MKesh["mKesh (Tmcel)"]
    end

    subgraph IAProviders ["Provedores de IA (Faturação USD)"]
        LLM["OpenAI / Anthropic / Google Gemini"]
    end

    EmpresaA -->|HTTPS| Caddy
    EmpresaB -->|HTTPS| Caddy
    ConsumidorFinal <-->|Mensagens WhatsApp| WAHA
    Caddy --> NextApp
    NextApp <--> Postgres
    NextApp <--> Redis
    WAHA <-->|Webhooks HMAC / Envio| NextApp
    Worker <--> Postgres
    Worker <--> LLM
    Scheduler -->|Executa Régua Diária| NextApp
    NextApp <-->|C2B Push / Webhooks| Agregador
    Agregador <--> MPesa
    Agregador <--> EMola
    Agregador <--> MKesh
```

---

## 3. Adaptação ao Mercado Moçambicano

Para operar com sucesso em Moçambique, o produto e a operação comercial devem responder às especificidades estruturais do país:

| Elemento | Realidade Moçambicana | Implicação para o DeskcommCRM SaaS | Classificação |
|---|---|---|---|
| **Moeda** | Metical (MZN); controlo cambial pelo Banco de Moçambique dificulta pagamentos internacionais em USD pelas PMEs. | Cobrar assinaturas estritamente em **MZN**, absorvendo e gerindo internamente o custo cambial da Cloud e LLMs em USD. | `[FACTO VERIFICADO]` |
| **Conectividade & Dados Móveis** | Uso predominante via smartphones e dados móveis (3G/4G), com custos sensíveis de megabytes e oscilações fora dos centros urbanos. | Manter interface web leve/PWA, comprimir mídias e evitar carregamentos pesados desnecessários no Inbox. | `[FACTO VERIFICADO]` |
| **Meios de Pagamento** | Carteiras móveis (**M-Pesa**, **e-Mola**, **mKesh**) dominam o mercado; cartões Visa/Mastercard têm penetração baixa nas PMEs. | O checkout do SaaS tem de priorizar **C2B Push (USSD no telemóvel)** e referências locais; cartão deve ser secundário. | `[FACTO VERIFICADO]` |
| **Identificação Fiscal** | **NUIT** (9 dígitos) é obrigatório em documentos fiscais emitidos por empresas registadas na Autoridade Tributária. | Recolher NUIT, Razão Social e Província no registo da organização assinante para emissão correta de faturas. | `[FACTO VERIFICADO]` |
| **Prefixos Telefónicos** | `+258` seguido de 9 dígitos: `84`/`85` (Vodacom), `86`/`87` (Movitel), `82`/`83` (Tmcel). | Normalizar e validar contactos nacionais `+258`, identificando automaticamente a operadora no checkout Mobile Money. | `[FACTO VERIFICADO]` |
| **Cultura de Atendimento** | Comunicação relacional em Português; forte preferência por áudios no WhatsApp e resposta rápida em horário comercial (08h00–17h30 CAT). | Transcrição automática de áudios de WhatsApp pela IA e configuração padrão de `TZ=Africa/Maputo`. | `[ESTIMATIVA]` |

---

## 4. Estratégia de Pagamentos — Mobile Money e Agregadores

Esta secção avalia individualmente as operadoras de moeda eletrónica e os agregadores disponíveis no mercado moçambicano.

### 4.1 M-Pesa — Vodacom Moçambique
* **Portal Oficial de Programadores:** `https://developer.mpesa.vm.co.mz/` `[FACTO VERIFICADO]` *(Confiança: ALTO)*.
* **Capacidades Técnicas da API:** Suporta transações **C2B** (*Customer to Business* — débito com prompt USSD no telemóvel do cliente), **B2C** (*Business to Customer* — reembolsos/pagamentos), **B2B**, **Reversal** (estorno) e **Query Transaction Status** (`TransactionID` / `ThirdPartyReference`) `[FACTO VERIFICADO]`.
* **Segurança:** Utiliza **API Key** e **Public Key (RSA)** fornecida pela Vodacom para encriptar o token de sessão nos pedidos HTTP `[FACTO VERIFICADO]`.
* **Requisitos Comerciais:** Conta empresarial M-Pesa (*Service Provider Code / Shortcode*), NUIT, Certidão Comercial e Alvará `[FACTO VERIFICADO]`.
* **Assinaturas SaaS:** O M-Pesa **não efetua débito automático silencioso recorrente** sem interação do utilizador; cada renovação mensal exige que o cliente introduza o seu **PIN no telemóvel** após receber o prompt USSD Push ou que pague via menu `*150#` `[FACTO VERIFICADO]`.
* **Taxas Diretas:** **A CONFIRMAR COM O FORNECEDOR** (definidas no contrato comercial B2B assinado com a Vodacom Moçambique).

### 4.2 e-Mola — Movitel
* **Operação:** Carteira móvel da operadora Movitel (prefixos `86` e `87`), com forte presença nacional e nas províncias `[FACTO VERIFICADO]`.
* **Disponibilidade de API:** A Movitel **não disponibiliza um portal público aberto self-service** equivalente ao da Vodacom; a integração direta exige contacto comercial B2B com a Movitel para adesão a conta *Merchant/VAS* e obtenção de documentação técnica (tipicamente REST/SOAP + USSD Push e callback) `[FACTO VERIFICADO]` *(Confiança: MÉDIO)*.
* **Confirmação e Reconciliação:** Suporta fluxo C2B com autorização por PIN no telemóvel e notificação assíncrona (*callback*) para o servidor, embora a disponibilidade e SLA do webhook direto dependam da homologação contratual `[NÃO CONFIRMADO — A CONFIRMAR COM O FORNECEDOR]`.
* **Taxas Diretas:** **A CONFIRMAR COM O FORNECEDOR**.

### 4.3 mKesh — Tmcel
* **Operação:** Carteira móvel gerida pela *Carteira Móvel, S.A.* (Tmcel, prefixos `82` e `83`), com base relevante entre funcionários públicos e utilizadores históricos Tmcel `[FACTO VERIFICADO]`.
* **Disponibilidade de API:** **Não possui portal público aberto de API** para programadores independentes; a integração direta requer contrato corporativo lento junto da Tmcel `[FACTO VERIFICADO]` *(Confiança: MÉDIO)*.
* **Via Recomendada:** A aceitação de mKesh em aplicações SaaS modernas é feita quase exclusivamente através de **agregadores de pagamento locais** que já possuem ponte técnica ativa com a Tmcel `[FACTO VERIFICADO]`.
* **Taxas Diretas:** **A CONFIRMAR COM O FORNECEDOR**.

### 4.4 Avaliação Comparativa de Agregadores e Gateways

> **Aviso de Rigor (§4.4):** Nem todos os fornecedores suportam M-Pesa, e-Mola e mKesh simultaneamente. Abaixo apresenta-se a verificação individual de cada fornecedor consultado em 03/12/2026.

| Fornecedor | Disponibilidade em Moçambique | Meios Suportados Confirmados | API Oficial & Docs Públicas | Taxas Publicadas (Consultadas em Dez/2026) | Condições de Adesão | Adequação a Assinaturas SaaS | Limitações |
|---|---|---|---|---|---|---|---|
| **PaySuite** (`paysuite.co.mz`) | **Sim** — Operação nacional; aprovado no Sandbox Regulatório do Banco de Moçambique `[FACTO VERIFICADO]` | **M-Pesa, e-Mola, mKesh**, Ponto24 e Visa/Mastercard `[FACTO VERIFICADO]` | **Sim** — API REST + Webhooks em tempo real (`paysuite.tech`) `[FACTO VERIFICADO]` | **Sem mensalidade.** Plataforma (3%) + Operador: **M-Pesa 6,00%**, **e-Mola 6,00%**, **mKesh 5,50%**, Cartões **7,00%** `[FACTO VERIFICADO]` | Obrigatório possuir **Conta de Empresa/Negócio** para acesso à API `[FACTO VERIFICADO]` | **Alta** — Único gateway local com taxas públicas transparentes para os 3 meios + webhooks. | Taxa total de 6% pesa em tickets altos na fase de escala; levantamentos têm custos próprios. |
| **NetShop** (`netshop.co.mz`) | **Sim** — Gateway local moçambicano `[FACTO VERIFICADO]` | **M-Pesa, e-Mola, mKesh** e cartões `[FACTO VERIFICADO]` | **Sim** — API REST unificada (`charges` endpoint + webhooks) `[FACTO VERIFICADO]` | **A CONFIRMAR COM O FORNECEDOR** (sem tabela pública aberta verificada) | Conta de comerciante / documentação empresarial `[FACTO VERIFICADO]` | **Média-Alta** — Suporta os 3 meios numa única API REST. | Menor transparência pública de taxas e SLAs antes do contacto comercial. |
| **Paytek** (`paytek-africa.com`) | **Sim** — Fintech moçambicana (ecossistema *i.Mali*, Sandbox BM) `[FACTO VERIFICADO]` | Carteiras móveis e infraestrutura digital bancária/fintech `[FACTO VERIFICADO]` | Orientada a parcerias B2B/institucionais; docs públicas limitadas `[NÃO CONFIRMADO]` | **A CONFIRMAR COM O FORNECEDOR** | Contrato corporativo B2B `[FACTO VERIFICADO]` | **Média** — Mais vocacionada a grandes integradores e instituições do que self-service SaaS. | Processo de onboarding mais longo para startups em fase inicial. |
| **Pay IZI** (Millennium bim) | **Sim** — Produto oficial do Millennium bim `[FACTO VERIFICADO]` | Millennium IZI, QR Code, M-Pesa e e-Mola `[FACTO VERIFICADO]` | Focado em app POS virtual para comerciantes; API aberta para SaaS **NÃO CONFIRMADA** `[NÃO CONFIRMADO]` | **A CONFIRMAR COM O FORNECEDOR** | Conta empresarial Millennium bim `[FACTO VERIFICADO]` | **Baixa para SaaS automatizado** (bom para cobrança assistida/manual). | Sem confirmação de API REST com webhooks self-service para SaaS. |
| **DPO Pay** (Network Int.) | **Sim** — Lista Moçambique como região operacional `[FACTO VERIFICADO]` | Cartões Visa/Mastercard e carteiras móveis regionais (suporte específico a e-Mola/mKesh em MZ **A CONFIRMAR**) `[NÃO CONFIRMADO]` | **Sim** — API bem documentada para parceiros aprovados `[FACTO VERIFICADO]` | **A CONFIRMAR COM O FORNECEDOR** (cotação sob consulta; MDR variável por volume) `[FACTO VERIFICADO]` | Processo rigoroso de KYC empresarial e volume mínimo `[ESTIMATIVA]` | **Média** — Excelente para cartões internacionais e turismo, menos ágil para e-Mola/mKesh local. | Onboarding burocrático; taxas e cobertura integral das 3 carteiras MZ por confirmar. |
| **Pesapal** (`pesapal.com`) | **Não recomendada para MZ doméstico** — Foco na África Oriental (Quénia, Uganda, Tanzânia, Ruanda, Zâmbia) `[FACTO VERIFICADO]` | M-Pesa Quénia/Tanzânia, Airtel Money, cartões `[FACTO VERIFICADO]` | Sim (África Oriental) | N/A para trilhos domésticos de Moçambique | Não suporta nativamente M-Pesa MZ / e-Mola / mKesh `[FACTO VERIFICADO]` | **Inadequada** para Moçambique doméstico. | Ausência de suporte nativo às carteiras móveis moçambicanas. |

### 4.5 Solução Recomendada e Estratégia em Duas Fases

1. **Solução Recomendada para Lançamento (Fase 1 — 0 a 100 clientes):**
   * Adotar o **PaySuite** (ou **NetShop**, caso ofereça taxa comercial mais competitiva após cotação) como **Agregador Unificado Inicial** `[ESTIMATIVA]`.
   * *Justificação:* Permite aceitar **M-Pesa, e-Mola e mKesh** simultaneamente desde o primeiro dia com uma única integração REST + Webhook, sem taxas fixas mensais e sem esperar meses por três contratos separados com Vodacom, Movitel e Tmcel.
2. **Alternativa / Evolução na Escala (Fase 2 — >100 clientes):**
   * Manter o agregador para **e-Mola**, **mKesh** e **Cartões**, mas integrar diretamente a **API Oficial do M-Pesa (Vodacom)** (`developer.mpesa.vm.co.mz`) `[FACTO VERIFICADO]`.
   * *Justificação:* Como o M-Pesa concentra a maior fatia do volume transacional urbano, a integração direta elimina a comissão de intermediação do agregador (3% no caso do PaySuite), aumentando a margem líquida à medida que o MRR cresce.

### Diagrama 2 — Fluxo de Pagamento Mobile Money (C2B Push + Webhook)

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Cliente SaaS (Gestor da Empresa)
    participant CRM as DeskcommCRM (Checkout / Painel)
    participant DB as PostgreSQL (cobranca_pagamentos)
    participant Agg as Agregador MZ (ex: PaySuite) ou M-Pesa API
    participant Telco as Operadora (Vodacom / Movitel / Tmcel)
    actor Tel as Telemóvel do Cliente

    Cliente->>CRM: Seleciona Plano (ex: Professional 7.500 MZN) e insere número (+258 84/86/82...)
    CRM->>CRM: Valida prefixo (+258) e gera idempotency_key única
    CRM->>DB: Registra intenção de pagamento (status: pending)
    CRM->>Agg: POST /charges (valor: 7500, moeda: MZN, telefone, referencia, callback_url)
    Agg->>Telco: Dispara pedido C2B USSD Push
    Telco-->>Agg: Pedido aceite em processamento
    Agg-->>CRM: HTTP 202 Accepted (transaction_ref)

    Telco->>Tel: Exibe Prompt USSD: "Autorizar pagamento de 7.500 MZN para [Marca SaaS]?"
    Cliente->>Tel: Introduz PIN do M-Pesa / e-Mola / mKesh
    Tel-->>Telco: Confirmação de PIN
    Telco-->>Agg: Liquidação concluída (ID Operadora)

    Agg->>CRM: POST /api/v1/webhooks/cobranca-mz (Assinatura HMAC + status: paid)
    CRM->>CRM: Valida assinatura + idempotência
    CRM->>Agg: GET /charges/{transaction_ref} (Releitura obrigatória na API — Padrão contrato.ts)
    Agg-->>CRM: Confirma status = paid e valor = 7500 MZN
    CRM->>DB: Atualiza cobranca_assinaturas = 'ativa' + estende validade (+30d)
    CRM->>Cliente: Notifica no ecrã e envia Recibo via WhatsApp
```

---

## 5. Modelo de Negócio — Planos SaaS por Assinatura (MZN)

Os preços abaixo são **`[HIPÓTESES]`** comerciais desenhadas para o poder de compra das empresas moçambicanas (câmbio de referência `1 USD ≈ 64,00 MZN` `[FACTO VERIFICADO]`), com **desconto de 2 meses grátis no pagamento anual** (10 mensalidades = 12 meses) para incentivar retenção e fluxo de caixa antecipado.

> **Nota Fiscal sobre Preços:** Recomenda-se apresentar os preços **acrescidos de IVA (16%)** para empresas sujeitas ao regime normal ou incluir o IVA explicitamente na fatura conforme enquadramento da empresa operadora junto da Autoridade Tributária. Nas tabelas abaixo os valores são **Preços Base (sem IVA)** `[HIPÓTESE]`.

| Atributo do Plano | **Starter** `[HIPÓTESE]` | **Professional** `[HIPÓTESE]` | **Business** `[HIPÓTESE]` | **Enterprise** `[HIPÓTESE]` |
|---|---|---|---|---|
| **Preço Mensal (MZN)** | **2.900 MZN / mês** | **6.900 MZN / mês** | **14.900 MZN / mês** | **Sob Consulta (a partir de 32.000 MZN/mês)** |
| **Preço Anual (MZN)** | **29.000 MZN / ano** *(equiv. 2.417/mês)* | **69.000 MZN / ano** *(equiv. 5.750/mês)* | **149.000 MZN / ano** *(equiv. 12.417/mês)* | **Contrato Anual Personalizado** |
| **Perfil de Empresa** | Microempresas, lojas de Instagram, consultórios individuais, pequenos prestadores. | Clínicas médicas/dentárias, imobiliárias, escolas privadas, farmácias, e-commerce ativo. | Empresas com equipas comerciais médias, concessionárias, redes de lojas, agências. | Grandes clínicas/hospitais, telecoms, universidades, seguradoras, grupos empresariais. |
| **Utilizadores / Atendentes** | Até **3** utilizadores | Até **8** utilizadores | Até **20** utilizadores | **Ilimitados** (ou pacote acordado) |
| **Canais WhatsApp (`max_canais`)** | **1** número WhatsApp | **2** números WhatsApp | **5** números WhatsApp | **10+** números + Web Chat + E-mail + VoIP |
| **Conversas / Contatos** | Até 1.000 contatos ativos/mês *(uso justo)* | Até 5.000 contatos ativos/mês | Até 20.000 contatos ativos/mês | Ilimitado |
| **Utilização de IA (`teto_ia_usd_cents`)** | **Sem Agente IA autônomo** *(apenas respostas rápidas e automações de regra)* | Teto de **$10 USD/mês** (~640 MZN) em tokens (~1.500–2.500 turnos com modelos econômicos) `[ESTIMATIVA]` | Teto de **$25 USD/mês** (~1.600 MZN) em tokens + RAG completo + análise de sentimento | Teto personalizado (**$60+ USD/mês**) + **Voice Agent (Asterisk)** opcional |
| **Funcionalidades Principais** | Inbox 3 painéis, Kanban de vendas, tags, respostas rápidas, relatórios básicos. | Tudo do Starter + Agente de IA + Base de Conhecimento (RAG) + Agenda + Automações visuais + Handoff. | Tudo do Professional + Rodízio de atendentes + Múltiplos funis + Cadências + Webhooks externos + MCP. | Tudo do Business + Telefonia Asterisk + Banco externo + SLA dedicado + Marca própria/Domínio. |
| **Armazenamento (Mídias/Docs)** | **5 GB** | **20 GB** | **50 GB** | **200 GB+** |
| **Nível de Suporte Técnico** | Suporte via WhatsApp e base de conhecimento (horário comercial CAT). | Suporte prioritário via WhatsApp + 1 sessão de onboarding (1h). | Gestor de onboarding + suporte rápido + formação da equipa (2h). | SLA contratual, suporte dedicado, formação presencial/remota e integração assistida. |
| **Custos Adicionais (Opcional)** | Utilizador extra: 600 MZN/mês | Pacote extra IA (+$10 USD): 950 MZN; Número extra: 1.500 MZN/mês | Número extra: 1.200 MZN/mês; Pacote extra IA | Integrações customizadas / setup VoIP sob orçamento. |

---

## 6. Arquitetura Funcional para Gestão Automática de Assinaturas

O DeskcommCRM já dispõe da estrutura base de cobrança em [`lib/cobranca/`](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/lib/cobranca/regua.ts) `[DADO DO PROJETO]`. Para adaptá-lo sem comprometer a arquitetura atual, recomenda-se seguir estritamente o padrão **`contrato.ts`** ("o provedor é insumo, não fonte de regra"):

### 6.1 Fluxo Ponta a Ponta (15 Processos Obrigatórios)

1. **Registo da Empresa:** Formulário simplificado em Português solicitando Nome da Empresa, **NUIT**, Província, Nome do Responsável, E-mail e Telefone `+258`.
2. **Escolha do Plano:** Seleção de plano (Starter / Professional / Business / Enterprise) e periodicidade (Mensal / Anual), gravada com intenção assinada (`intencao-assinada.ts` já existente no repo `[DADO DO PROJETO]`).
3. **Criação da Conta Empresarial:** Provisionamento do tenant em `organizations` com `status = 'active'` e criação do estado `trial` (ex: 7 ou 14 dias) ou `entradaPendente` conforme regra comercial.
4. **Geração da Cobrança:** Criação de um registo de fatura interna com `idempotency_key` única, valor em `MZN` (mais IVA se aplicável) e referência de pagamento.
5. **Pagamento via M-Pesa / e-Mola / mKesh:** Cliente escolhe a carteira móvel, confirma o número `+258`, recebe o USSD Push no telemóvel e introduz o PIN.
6. **Receção da Confirmação:** O agregador (ou M-Pesa Open API) envia um Webhook assinado para a rota `/api/v1/webhooks/cobranca-mz`.
7. **Ativação Automática:** Seguindo o princípio de segurança do projeto (`contrato.ts`), o webhook apenas acorda o sistema; o backend **relê o estado na API do provedor** antes de marcar `cobranca_assinaturas.estado = 'ativa'` `[DADO DO PROJETO]`.
8. **Controlo de Validade:** Cada assinatura guarda `proximo_vencimento` em UTC exibido ao utilizador em `Africa/Maputo`.
9. **Notificações de Vencimento:** O `scheduler` dispara avisos **via WhatsApp e E-mail** em `D-3` (3 dias antes), `D-0` (no dia) e durante o atraso. Em Moçambique, o **aviso via WhatsApp com link direto para pagamento M-Pesa/e-Mola** é crucial, pois e-mails têm menor taxa de abertura imediata entre PMEs `[ESTIMATIVA]`.
10. **Renovação Mensal ou Anual:** Como o Mobile Money exige PIN, a renovação funciona como **pagamento assistido por notificação ("Pagar em 1 clique")**: o cliente clica no link enviado no WhatsApp, confirma o número e digita o PIN no telemóvel.
11. **Período de Tolerância:** Manter o piso nativo do sistema de **5 dias** (`PISO_DA_TOLERANCIA_DIAS = 5` em `lib/cobranca/regua.ts`) `[DADO DO PROJETO]` após o vencimento antes de suspender, permitindo que o cliente resolva falhas temporárias de rede ou carregue a carteira.
12. **Suspensão Automática:** Finda a tolerância e passadas 48h do aviso final (`ESPERA_DEPOIS_DO_AVISO_FINAL_MS`), a régua altera `organizations.status = 'suspended'`, bloqueando disparos de IA, envios de mensagens e encaminhando o utilizador para `/account-suspended` com o botão de regularização imediata `[DADO DO PROJETO]`.
13. **Reativação Automática:** Assim que o pagamento em atraso é confirmado pelo webhook + releitura da API, `organizations.status` regressa atomicamente a `'active'` e os acessos são restaurados no mesmo segundo.
14. **Cancelamento:** O administrador da empresa pode solicitar cancelamento no fim do ciclo pago (`cancela_no_fim = true`), preservando o acesso até o último dia pago e garantindo exportação de dados.
15. **Histórico e Reconciliação Financeira:** Tabela append-only de transações registando `transaction_ref`, `operadora` (`mpesa`/`emola`/`mkesh`), `valor_bruto_mzn`, `taxa_gateway_mzn`, `valor_liquido_mzn` e estado, permitindo conciliação diária contra os extratos do agregador/banco.

### 6.2 Salvaguardas Críticas de Engenharia

* **Webhooks Idempotentes & Prevenção de Duplicidade:** Toda notificação recebida guarda o `evento_id` único do provedor com índice `UNIQUE` no PostgreSQL; eventos repetidos retornam `200 OK` sem creditar dias extras.
* **Prevenção de Pagamento Duplicado no Checkout:** Bloquear criação de nova cobrança C2B enquanto houver uma transação `pending` com menos de 90 segundos para a mesma fatura (evita dois prompts USSD simultâneos no telemóvel do cliente).
* **Falhas Temporárias das Operadoras:** Implementar *polling* de verificação (`Query Transaction Status`) aos 30s, 60s e 180s caso o webhook não chegue por instabilidade temporária da operadora.
* **Faturas, Recibos e Reembolsos:** Emissão automática de Recibo/Fatura em PDF com **NUIT**; reembolsos em M-Pesa/e-Mola podem ser tratados via API B2C/Reversal (quando suportado) ou transferência manual auditada com registo no histórico.

### Diagrama 3 — Ciclo de Vida de uma Assinatura

```mermaid
stateDiagram-v2
    [*] --> Trial: Registo da Empresa (7-14 dias)
    Trial --> Ativa: Pagamento Confirmado (M-Pesa / e-Mola / mKesh)
    Trial --> EmAtraso: Trial Expirado sem Pagamento

    Ativa --> Ativa: Renovação Mensal/Anual Confirmada
    Ativa --> EmAtraso: Vencimento Atingido sem Pagamento
    Ativa --> Cancelada: Cancelamento Solicitado pelo Cliente

    EmAtraso --> Ativa: Pagamento Regularizado (Durante Tolerância 5d)
    EmAtraso --> Suspensa: Tolerância Esgotada + 48h após Aviso Final
    
    Suspensa --> Ativa: Pagamento Confirmado (Reativação Imediata)
    Suspensa --> Cancelada: Inadimplência Prolongada (ex: > 30 dias)

    Cancelada --> [*]
```

### Diagrama 4 — Gestão de Empresas e Isolamento Multi-Tenant

```mermaid
flowchart LR
    subgraph AuthLayer ["Autenticação & Sessão"]
        User["Utilizador (Admin / Atendente)<br/>JWT Supabase Auth"]
    end

    subgraph AppLayer ["Camada de Aplicação (Next.js)"]
        Middleware["Verificação de Sessão + Papel (RBAC)<br/>+ Status da Organização"]
        PlanGuard["Guardas de Limite (fn_limite_do_plano)<br/>max_assentos | max_canais | teto_ia_usd_cents"]
    end

    subgraph DBLayer ["PostgreSQL com Row-Level Security (RLS)"]
        RLS["Política RLS Obrigatória:<br/>org_id = current_setting('app.current_org_id')"]
        Tenant1[("Dados Tenant 1 (Clínica Maputo)<br/>Leads, Conversas, RAG, Faturas")]
        Tenant2[("Dados Tenant 2 (Imobiliária Beira)<br/>Leads, Conversas, RAG, Faturas")]
    end

    User --> Middleware
    Middleware -->|Se status = suspended| Hub["Redireciona p/ /account-suspended<br/>(Checkout de Regularização)"]
    Middleware -->|Se status = active| PlanGuard
    PlanGuard --> RLS
    RLS --> Tenant1
    RLS --> Tenant2
```

### Diagrama 5 — Fluxo de Ativação e Suspensão de Contas

```mermaid
flowchart TD
    Cron["Scheduler Diário (Cron)"] --> Check["Executa Régua de Cobrança (regua.ts)"]
    Check --> Eval{"Assinatura Vencida?"}
    
    Eval -->|Não| Ok["Mantém Organização Ativa"]
    Eval -->|Sim, dentro de 5 dias| Warn["Envia Aviso via WhatsApp + E-mail<br/>com Link M-Pesa / e-Mola"]
    Eval -->|Sim, > 5 dias + 48h aviso final| Suspend["Executa Suspensão SQL:<br/>organizations.status = 'suspended'"]

    Suspend --> Block["Bloqueia Worker IA, Automações e Envios<br/>Tela /account-suspended ativa"]
    Block --> PayAttempt["Cliente clica 'Pagar Agora' e autoriza PIN"]
    PayAttempt --> Webhook["Webhook + Releitura na API confirmam pago"]
    Webhook --> Reactivate["Executa Reativação SQL:<br/>organizations.status = 'active'"]
    Reactivate --> Notify["Envia Recibo WhatsApp e libera sistema"]
```

### Diagrama 6 — Arquitetura de Faturação e Reconciliação

```mermaid
flowchart LR
    subgraph Emissao ["1. Emissão"]
        Fatura["Fatura Interna<br/>(Valor MZN + IVA 16% + NUIT)"]
        Checkout["Link / Checkout Mobile Money"]
    end

    subgraph Processamento ["2. Liquidação Externa"]
        Gateway["PaySuite / M-Pesa / e-Mola"]
        Webhook["Webhook Assinado + Releitura API"]
    end

    subgraph Reconciliacao ["3. Livro-Razão & Fiscalidade"]
        Ledger[("Tabela cobranca_movimentos<br/>Bruto | Taxa Gateway | Líquido | Ref. Telco")]
        PDF["Gerador de Fatura-Recibo PDF<br/>(Compatível requisitos AT)"]
        JobConcilia["Job Noturno de Reconciliação<br/>Compara Extrato Gateway vs Ledger"]
    end

    Fatura --> Checkout
    Checkout --> Gateway
    Gateway --> Webhook
    Webhook --> Ledger
    Ledger --> PDF
    Gateway -.->|Extrato Diário / API| JobConcilia
    JobConcilia <-->|Sinaliza divergências| Ledger
```

---

## 7. Estratégia de Localização e Experiência do Utilizador

> **Nota (§7):** As sugestões abaixo destinam-se exclusivamente a uma eventual evolução futura de localização, sem alteração do design atual do sistema.

1. **Idioma e Terminologia (Português de Moçambique):** Rever rótulos de negócio de variantes brasileiras para termos naturais em Moçambique (ex: *Telemóvel* em vez de *Celular*, *Fatura-Recibo*, *NUIT*, *Província*, *Código Postal/Bairro*, *Atendente* / *Gestor*).
2. **Formatação Monetária e Temporal:**
   * Valores apresentados como **`6.900,00 MZN`** ou **`6.900 MT`** (padrão local amplamente reconhecido).
   * Datas estritamente no formato **`DD/MM/AAAA`** e horas em formato **24h (`HH:mm`)**.
   * Fuso horário padrão **`Africa/Maputo` (UTC+2)** aplicado na exibição da Inbox, relatórios e regras de janela comercial.
3. **Contactos e Validação `+258`:**
   * Máscara de entrada automática com prefixo `+258` e validação de **9 dígitos** iniciados em `82`, `83`, `84`, `85`, `86` ou `87` para telemóveis, e `21`/`23`/`24`/`25`/`26`/`27`/`28`/`29` para telefones fixos.
4. **Identificação Fiscal (NUIT):** Campo validado para **9 dígitos numéricos** no perfil da empresa.
5. **Notificações Multicanal (Prioridade WhatsApp):**
   * Em Moçambique, muitos empreendedores não verificam o e-mail corporativo diariamente, mas leem o WhatsApp em minutos. Recomenda-se que avisos de vencimento, faturas em PDF e alertas de limite de IA sejam enviados prioritariamente por **WhatsApp institucional** e secundariamente por SMS/E-mail.
6. **Experiência Mobile-First e Baixo Consumo de Dados:**
   * A maioria dos proprietários de PMEs acompanha o atendimento a partir do **smartphone (PWA)** usando pacotes de dados móveis (Vodacom/Movitel).
   * Recomenda-se manter *lazy loading* de imagens/áudios na Inbox (carregar miniaturas leves e só descarregar ficheiros grandes mediante clique) e paginação enxuta no Kanban.

---

## 8. Inteligência Artificial e Sustentabilidade de Custos

O DeskcommCRM suporta OpenAI, Anthropic e Google Gemini, contabilizando os custos fracionados em cêntimos de USD (`teto_ia_usd_cents` e `lib/ai/cost.ts`) `[DADO DO PROJETO]`. Este é um ponto crítico de sustentabilidade financeira, pois **a receita entra em MZN e os tokens são pagos em USD**.

### 8.1 Preços Oficiais de Referência das APIs de IA (`[FACTO VERIFICADO]`, Dez/2026)

| Provedor / Modelo | Input / 1M Tokens | Cached Input / 1M | Output / 1M Tokens | Papel Recomendado no SaaS MZ |
|---|---|---|---|---|
| **OpenAI GPT-6 Luna** | $0,10 | $0,01 | $0,50 | Classificação, sentimento, triagem e respostas simples. |
| **OpenAI GPT-6.2 Sol** | $2,00 | $0,10 | $10,00 | Agentes comerciais com ferramentas MCP complexas. |
| **Anthropic Claude Haiku 5.5** | $0,10 | $0,01 | $0,50 | Triagem rápida, atendimento inicial de alto volume. |
| **Anthropic Claude Sonnet 5.5** | $2,00 | $0,10 | $10,00 | Agentes de vendas consultivas e raciocínio de catálogo. |
| **Google Gemini 2.5 Flash-Lite** | $0,10 | — | $0,40 | Alto volume, extração de dados, tarefas rotineiras. |
| **Google Gemini 3.8 Flash** | $0,75 *(transição p/ $1,50)* | — | $3,75 *(transição p/ $7,50)* | Equilíbrio custo/qualidade para atendimento geral. |

### 8.2 Mecanismos de Proteção Financeira e Cambial

1. **Roteamento Inteligente por Complexidade (Model Tiering):**
   * Utilizar modelos económicos (`GPT-6 Luna`, `Claude Haiku 5.5` ou `Gemini 2.5 Flash-Lite` a **$0,10 / 1M input** `[FACTO VERIFICADO]`) para classificação de sentimento, deteção de `STOP`, resumos e respostas simples de FAQ via RAG.
   * Reservar modelos intermediários (`Sonnet 5.5` / `GPT-6.2 Sol`) apenas para turnos que executam ferramentas MCP complexas (ex: negociação + agendamento).
2. **Prompt Caching Agressivo:**
   * Os 3 provedores reduzem o custo de leitura do *system prompt* e contexto repetido em **80% a 95%** via cache (`$0,01/1M` nos modelos económicos) `[FACTO VERIFICADO]`. Isto é vital para reduzir a fatura em USD de clientes com bases RAG extensas.
3. **Hard Cap (Teto Rígido) em USD por Plano (`teto_ia_usd_cents`):**
   * O banco de dados já impõe teto por organização `[DADO DO PROJETO]`.
   * *Regra de Ouro:* O teto em USD concedido ao cliente nunca deve exceder **15% a 20%** da receita líquida do plano convertido para USD `[ESTIMATIVA]`.
   * Exemplo: No plano **Professional (6.900 MZN ≈ $107,80 USD)**, fixar o teto de IA em **`$10 USD` (1000 cêntimos)** garante que, mesmo que o cliente atinja 100% do limite todos os meses, o custo de IA nunca comprometerá a margem do SaaS.
4. **Degradação Graciosa (Graceful Fallback):**
   * Ao atingir 80% do teto: notificar o gestor via WhatsApp oferecendo pacote adicional de créditos IA em MZN.
   * Ao atingir 100% do teto: pausar apenas as respostas automáticas da IA e encaminhar novas conversas diretamente para a fila humana (o CRM continua operacional, evitando quebra abrupta).
5. **Proteção Cambial (Buffer de 10–15%):**
   * Embora o Metical tenha apresentado estabilidade recente entre **63,50 e 64,50 MZN/USD** `[FACTO VERIFICADO]`, recomenda-se calcular os tetos internos usando uma taxa conservadora de **72,00 MZN/USD** `[HIPÓTESE]` e prever cláusula contratual de reajuste anual ou extraordinário em caso de desvalorização superior a 15%.

---

## 9. Infraestrutura e Hospedagem para Moçambique

### 9.1 Localização dos Servidores: África do Sul vs. Local vs. Europa

* **Recomendação Principal:** Hospedar na **África do Sul** — **AWS `af-south-1` (Cidade do Cabo)** ou **Microsoft Azure `South Africa North` (Joanesburgo)** `[FACTO VERIFICADO]`.
* **Justificação Técnica:**
  * **Latência:** Joanesburgo e Cidade do Cabo estão conectadas a Moçambique por fibra terrestre e cabos submarinos (SEACOM / 2Africa), proporcionando latências típicas entre **15 ms e 45 ms** para Maputo/Matola e **30 ms a 65 ms** para Beira/Nampula `[ESTIMATIVA]` — muito inferior aos 160–220 ms da Europa ou EUA.
  * **Custo Cloud:** Embora as regiões sul-africanas tenham um prémio regional de **10% a 30%** face a `us-east-1` ou `eu-west-1` `[FACTO VERIFICADO]`, ainda oferecem disponibilidade elétrica redundante, escalabilidade instantânea e custos inferiores a servidores dedicados em data centers moçambicanos.
  * **Alternativa Económica / Fase Piloto:** Provedores VPS com presença na África do Sul (ex: Hostinger/Hetzner parceiros locais ou DigitalOcean/Vultr Joanesburgo quando aplicável) para reduzir custos fixos iniciais antes de migrar para cluster gerido AWS/Azure.

### 9.2 Estimativa de Custos de Infraestrutura por Escala (`[ESTIMATIVA]` — Confiança: MÉDIO)

> **Nota (§9):** Os preços unitários exatos dependem da configuração selecionada nas calculadoras oficiais AWS (`af-south-1`) / Azure (`South Africa North`) `[FACTO VERIFICADO]`. Os valores abaixo são estimativas de arquitetura baseadas na stack real do DeskcommCRM (Next.js App + Worker + WAHA Noweb ~150MB/sessão + PostgreSQL + Redis + Storage), convertidas à taxa de `64,50 MZN/USD`.

| Escala (Empresas Ativas) | Topologia Recomendada (África do Sul) | Custo Estimado USD/mês | Equivalente Estimado MZN/mês | Observações Técnicas |
|---|---|---|---|---|
| **10 empresas** *(Piloto)* | 1 VPS/VM robusta (4 vCPU, 8 GB RAM) + Backups diários + Supabase/Postgres dedicado | $60 – $100 `[ESTIMATIVA]` | ~3.870 – 6.450 MZN | Comporta ~15–20 sessões WAHA Noweb com folga. |
| **50 empresas** | 1 Nó App/Worker (4 vCPU, 16 GB RAM) + 1 Nó WAHA dedicado (16 GB RAM) + DB Gerido (RDS/Supabase) | $180 – $280 `[ESTIMATIVA]` | ~11.610 – 18.060 MZN | Separação de WAHA evita que picos de mídia afetem a UI do CRM. |
| **100 empresas** | 2 Nós App/Worker (balanceados) + Cluster WAHA (2 instâncias) + DB Gerido + Redis + S3/Storage | $350 – $500 `[ESTIMATIVA]` | ~22.575 – 32.250 MZN | Alta disponibilidade básica; backups automatizados *point-in-time*. |
| **500 empresas** | Auto-scaling App/Workers + Pool de nós WAHA (sharding por tenant) + DB Multi-AZ + CDN/Storage | $1.200 – $1.800 `[ESTIMATIVA]` | ~77.400 – 116.100 MZN | Requer monitorização APM (Sentry/Prometheus) e replicação de leitura. |
| **1.000 empresas** | Cluster Kubernetes/ECS Multi-AZ (`af-south-1`) + Sharding WAHA + Read Replicas DB + Storage otimizado | $2.200 – $3.500 `[ESTIMATIVA]` | ~141.900 – 225.750 MZN | Custo unitário por empresa cai para ~$2,20–$3,50 USD/mês. |

---

## 10. Legislação e Conformidade em Moçambique

> **Ressalva Jurídica Obrigatória (§10):** As funcionalidades técnicas do DeskcommCRM (como RLS, criptografia ou auditoria) **não garantem por si só conformidade legal automática**; a conformidade exige validação jurídica formal por um advogado inscrito na Ordem dos Advogados de Moçambique (OAM), elaboração de contratos e cumprimento dos procedimentos administrativos aplicáveis.

### 10.1 Enquadramento Legal Verificado em Moçambique

| Área Jurídica | Diploma Legal Aplicável | Pontos Críticos para o SaaS | Classificação |
|---|---|---|---|
| **Privacidade Constitucional** | **Constituição da República de Moçambique (Artigo 71)** | Protege os cidadãos contra o uso abusivo de dados informáticos relativos a convicções, vida privada e dados sensíveis. | `[FACTO VERIFICADO]` |
| **Transações Eletrónicas & Dados** | **Lei n.º 3/2017, de 9 de Janeiro (Lei das Transacções Electrónicas — LTE)** e **Decreto n.º 59/2019 (SCDM)** | Exige exatidão dos dados, **informação prévia e clara ao titular** sobre a finalidade da recolha, medidas de segurança técnicas/organizativas e atribui validade jurídica a documentos e assinaturas eletrónicas. Supervisão pelo **INTIC**. | `[FACTO VERIFICADO]` |
| **Protecção de Dados Pessoais** | **Proposta de Lei de Protecção de Dados Pessoais** *(aprovada pelo Conselho de Ministros em 03/03/2026 e submetida à Assembleia da República)* | Alinha Moçambique à Convenção de Malabo (União Africana), reforçando obrigações de tratamento lícito por entidades privadas e públicas sob fiscalização do **INTIC**. | `[FACTO VERIFICADO]` |
| **Defesa do Consumidor** | **Lei n.º 22/2009, de 28 de Setembro** e **Decreto n.º 27/2016, de 18 de Julho** | Impõe informação clara em **Língua Portuguesa**, qualidade do serviço, **Livro de Reclamações** e **direito de retratação (7 dias úteis)** em contratos à distância/eletrónicos quando aplicável. | `[FACTO VERIFICADO]` |
| **Fiscalidade e Faturação** | **Autoridade Tributária de Moçambique (AT)** — Código do IVA | Taxa normal do **IVA é de 16%** (com taxas reduzidas/isenções específicas). Exige **NUIT** nas faturas e utilização de **software de faturação certificado/alinhado às normas da AT**. | `[FACTO VERIFICADO]` |
| **Pagamentos Móveis** | **Banco de Moçambique (Aviso n.º 7/GBM/2024 e normas IME)** | Define limites de saldo e transação por nível (ex: Nível III MPEs até 3.000.000 MT), obriga a conformidade BC/FT e promove interoperabilidade entre M-Pesa, e-Mola e mKesh. | `[FACTO VERIFICADO]` |

### 10.2 Recomendações Práticas de Conformidade para o Operador SaaS

1. **Papéis de Tratamento:** Definir claramente nos **Termos de Serviço (ToS)** que a empresa cliente é a *Responsável pelo Tratamento* dos dados dos seus clientes finais (leads no WhatsApp), enquanto a operadora do SaaS atua como *Subcontratante/Processadora*.
2. **Transferência Internacional de Dados:** Como a hospedagem recomendada fica na **África do Sul** (e as APIs de IA nos EUA/Europa), incluir cláusula explícita na **Política de Privacidade** e no **Acordo de Processamento de Dados (DPA)** informando o cliente sobre o alojamento transfronteiriço e as medidas de segurança (RLS, TLS, encriptação).
3. **Faturação Certificada pela AT:** Enquanto o módulo interno do DeskcommCRM gere a assinatura e emite recibos informativos, recomenda-se integrar a emissão da **Fatura Fiscal oficial** através de um software certificado pela Autoridade Tributária de Moçambique (ou submeter o módulo de faturação à certificação da AT) `[ESTIMATIVA]`.
4. **Política de Cancelamento e Reembolso:** Prever regras transparentes (ex: período experimental gratuito de 7–14 dias reduz pedidos de reembolso; cancelamento suspende renovações futuras sem penalização).

---

## 11. Mercados e Segmentos de Clientes Prioritários

| # | Segmento Empresarial | Dores Atuais | Como o DeskcommCRM Ajuda | Funcionalidades-Chave | Capacidade de Pagamento | Plano Recomendado | Estratégia de Aquisição |
|---|---|---|---|---|---|---|---|
| **1** | **Clínicas e Hospitais Privados** | Receção sobrecarregada, chamadas perdidas, demora para marcar consultas no WhatsApp. | IA atende 24/7, consulta disponibilidade e marca consultas automaticamente. | Agente IA, Agenda, Lembretes automáticos, LGPD/Auditoria. | **Alta** | **Professional / Business** | Demonstração presencial com simulação de marcação no WhatsApp. |
| **2** | **Farmácias** | Pedidos repetitivos de disponibilidade de medicamentos e receitas por foto. | Recebe fotos de receitas no Inbox, organiza fila de atendimento e entregas. | Inbox 3 painéis, Respostas rápidas, Catálogo, Etiquetas. | **Média** | **Starter / Professional** | Abordagem direta a redes de farmácias em Maputo/Matola. |
| **3** | **Imobiliárias** | Dezenas de leads de anúncios perguntando preço/localização; corretores sem CRM. | IA qualifica orçamento, zona e envia fotos; distribui por rodízio aos corretores. | Kanban multi-funil, Rodízio, Captura anúncios Facebook/WA. | **Alta** | **Professional / Business** | Anúncios Facebook/Instagram direcionados a gestores imobiliários. |
| **4** | **Escolas e Universidades Privadas** | Picos de matrícula com centenas de perguntas sobre propinas e requisitos. | IA responde dúvidas com base no regulamento (RAG) e encaminha matrículas. | RAG (Base de Conhecimento), Cadências, Tags por curso. | **Média-Alta** | **Professional / Business** | Campanhas sazonais (Novembro–Fevereiro) antes das matrículas. |
| **5** | **Empresas de Telecomunicações** | Elevado volume de suporte técnico e vendas de pacotes corporativos. | Triagem automática por IA, escalação com dossiê e integração Asterisk. | Asterisk VoIP, Handoff auditado, Múltiplos canais. | **Muito Alta** | **Enterprise** | Proposta comercial B2B direta e licitações/parcerias. |
| **6** | **Lojas e Supermercados** | Pedidos de entregas e catálogos desorganizados no WhatsApp pessoal. | Centraliza pedidos, apresenta catálogo e envia status de entrega. | Inbox multi-atendente, Catálogo, Etiquetas de estado. | **Média** | **Starter / Professional** | Parcerias com associações comerciais e marketing digital. |
| **7** | **Concessionárias Automóveis** | Leads caros desperdiçados por demora no acompanhamento pós-contacto. | Follow-up automático, qualificação de viatura/financiamento e agenda de test-drive. | Automações visuais, Kanban, Follow-up, Relatórios. | **Alta** | **Business** | Prospeção outbound B2B em stands de Maputo e Beira. |
| **8** | **Agências de Viagens** | Cotações de voos/hotéis lentas e atendimento fora de horas a viajantes. | Recolhe datas/destinos automaticamente pela IA e passa cotação pronta ao agente. | Agente IA, Propostas, Histórico Customer 360. | **Média** | **Professional** | Rede de contactos e demonstrações diretas. |
| **9** | **Empresas de Serviços** *(Limpeza, Manutenção, TI)* | Orçamentos perdidos e falta de controlo sobre visitas técnicas. | Qualifica pedido, agenda visita e envia orçamento no WhatsApp. | Kanban, Agenda, Tarefas, Mensagens rápidas. | **Média** | **Starter / Professional** | Grupos empresariais e tráfego pago local. |
| **10** | **Centros de Formação** | Dúvidas frequentes sobre horários, certificados e inscrições. | Funil de inscrição automatizado com envio de referências M-Pesa/e-Mola. | RAG, Automações, Cadências de inscrição. | **Média** | **Starter / Professional** | Tráfego pago (Meta Ads) para cursos e formações. |
| **11** | **Empresas de Marketing e Publicidade** | Gerem WhatsApp de vários clientes e precisam de provar ROI de anúncios. | Rastreia origem dos anúncios e permite gerir múltiplas organizações (White-Label). | Multi-tenant, Conversões de anúncios, Marca própria. | **Alta** | **Business / Enterprise (Parceiro)** | Programa de Parceiros / Agências Revendedoras. |
| **12** | **Pequenas e Médias Empresas (PMEs)** | Perda de histórico quando um vendedor sai da empresa usando WhatsApp próprio. | Centraliza toda a carteira da empresa num único painel auditável. | Inbox central, Histórico, Permissões RBAC. | **Média-Baixa** | **Starter** | Conteúdo educativo no Facebook/WhatsApp e teste grátis. |

---

## 12. Estratégia de Comercialização e Lançamento

### Plano de Lançamento Faseado (`[HIPÓTESE]` / `[ESTIMATIVA]`)

* **Primeiros 30 Dias (Validação & Piloto em Maputo/Matola):**
  * Lançar com 5 a 10 empresas-piloto (clínicas e imobiliárias em Maputo/Matola) com **teste gratuito de 14 dias**.
  * Realizar **demonstrações presenciais** de 30 minutos mostrando o Agente de IA a responder e agendar ao vivo no WhatsApp do cliente.
  * Recolher depoimentos reais e métricas de tempo de resposta economizado.
* **Primeiros 60 Dias (Tração Digital & Canal de Agências):**
  * Ativar campanhas pagas no **Facebook e Instagram** (os canais de maior alcance empresarial em Moçambique) com CTA direto para o **WhatsApp da equipa comercial** (usando o próprio DeskcommCRM como vitrine ao vivo!).
  * Fechar as primeiras **2 a 3 parcerias com agências de marketing digital** em Maputo (comissão recorrente de 15–20% por cliente indicado).
* **Primeiros 90 Dias (Consolidação & Programa de Indicação):**
  * Lançar **Programa de Indicação** ("Indique uma empresa e ganhe 1 mês grátis ou desconto em MZN na sua assinatura").
  * Estruturar sessões semanais de **formação online em Português** (onboarding em grupo) para reduzir o esforço de suporte individual.
* **Primeiros 12 Meses (Expansão Nacional & Retenção):**
  * Expandir aquisição digital e representantes comerciais para **Beira (Sofala)**, **Nampula**, **Tete** e **Pemba**.
  * Implementar ações de retenção: revisões trimestrais de desempenho do funil para contas *Business/Enterprise*, incentivos de migração para planos anuais (2 meses grátis) e notificações proativas de renovação no WhatsApp.

---

## 13. Análise Financeira e Viabilidade (10 a 500 Clientes)

### 13.1 Premissas Explícitas do Modelo (`[HIPÓTESE]`)

Para não inventar resultados nem confundir receita bruta com lucro, definem-se as seguintes premissas transparentes:
* **Câmbio de Referência:** `1 USD = 64,50 MZN` (`[FACTO VERIFICADO]` — venda BM Dez/2026).
* **Distribuição Hipotética por Planos (Cenário Moderado):**
  * 50% **Starter** (`2.900 MZN`) | 35% **Professional** (`6.900 MZN`) | 15% **Business** (`14.900 MZN`).
  * **ARPA Médio Ponderado (Receita Média por Conta):** `(0,50 × 2.900) + (0,35 × 6.900) + (0,15 × 14.900) = 6.100 MZN/mês` `[HIPÓTESE]`.
* **Taxas de Pagamento:** **6,00%** via agregador PaySuite (`[FACTO VERIFICADO]` para M-Pesa/e-Mola). *(Em escala >100 clientes, assume-se redução mista para ~3,5% caso haja integração direta parcial `[ESTIMATIVA]`)* .
* **Custo de IA Médio Ponderado:** Estimado em **$4,50 USD (~290 MZN)** por cliente/mês na média da carteira (Starter = $0; Professional/Business com uso médio controlado abaixo do teto via modelos de $0,10/1M) `[ESTIMATIVA]`.
* **Custos Fixos / Suporte / Administrativos:** Estimados de forma escalonada (iniciando com 1 operador/suporte até equipa dedicada em 250–500 clientes) `[ESTIMATIVA]`.
* **Separação Contabilística (§18.5):**
  * **Receita Bruta (MRR):** Valor total faturado em assinaturas antes de deduções.
  * **Receita Líquida (após taxas gateway):** Considera aqui o efeito direto antes de impostos sobre rendimento (IRPC/ISPC dependem do regime fiscal da empresa em Moçambique — **A CONFIRMAR COM CONTABILISTA**).
  * **Custos Operacionais:** Infraestrutura Cloud + Tokens IA + Taxas de Pagamento + Suporte + Administrativo.
  * **Resultado / Margem Operacional:** `(Receita Bruta - Custos Operacionais) / Receita Bruta` (antes de IRPC/IVA).

### 13.2 Cenário Moderado — Projeção Financeira por Escala (`[PROJEÇÃO]` — Confiança: MÉDIO)

| Indicador Financeiro (Mensal, exceto ARR) | **10 Clientes** | **25 Clientes** | **50 Clientes** | **100 Clientes** | **250 Clientes** | **500 Clientes** |
|---|---|---|---|---|---|---|
| **MRR — Receita Bruta (MZN)** | 61.000 | 152.500 | 305.000 | 610.000 | 1.525.000 | 3.050.000 |
| **ARR — Receita Anual Projetada (MZN)** | 732.000 | 1.830.000 | 3.660.000 | 7.320.000 | 18.300.000 | 36.600.000 |
| **Taxas de Pagamento (6% até 100; 4% após)** | -3.660 | -9.150 | -18.300 | -36.600 | -61.000 | -122.000 |
| **Custos de Infraestrutura Cloud (SA)** | -5.500 | -10.000 | -15.000 | -28.000 | -60.000 | -95.000 |
| **Custos de IA (Tokens LLM em USD→MZN)** | -2.900 | -7.250 | -14.500 | -29.000 | -72.500 | -145.000 |
| **Custos de Suporte Técnico** | -10.000 | -20.000 | -35.000 | -60.000 | -140.000 | -260.000 |
| **Custos Administrativos & Marketing** | -15.000 | -25.000 | -45.000 | -80.000 | -180.000 | -340.000 |
| **Total de Custos Operacionais (MZN)** | **-37.060** | **-71.400** | **-127.800** | **-233.600** | **-513.500** | **-962.000** |
| **Resultado Operacional (EBITDA est. MZN)** | **+23.940** | **+81.100** | **+177.200** | **+376.400** | **+1.011.500** | **+2.088.000** |
| **Margem Operacional Estimada (%)** | **39,2%** | **53,2%** | **58,1%** | **61,7%** | **66,3%** | **68,5%** |

### 13.3 Comparativo dos Três Cenários na Marca de 100 Clientes (`[PROJEÇÃO]`)

| Variável | **Cenário Conservador** | **Cenário Moderado** | **Cenário Otimista** |
|---|---|---|---|
| **Mix de Planos** | 75% Starter / 20% Pro / 5% Business | 50% Starter / 35% Pro / 15% Business | 30% Starter / 45% Pro / 25% Business |
| **ARPA (MZN/mês)** | 4.300 MZN | 6.100 MZN | 7.700 MZN |
| **MRR (100 clientes)** | 430.000 MZN | 610.000 MZN | 770.000 MZN |
| **Churn Mensal Assumido** `[HIPÓTESE]` | 6,0% ao mês | 4,0% ao mês | 2,5% ao mês |
| **CAC Estimado** `[HIPÓTESE]` | 3.500 MZN | 2.500 MZN | 1.800 MZN |
| **Break-even (Ponto de Equilíbrio)** | **~9 a 12 clientes** | **~6 a 8 clientes** | **~4 a 6 clientes** |

> **Nota de Fluxo de Caixa vs. Faturação:** Em Moçambique, faturas emitidas a empresas maiores podem sofrer atraso de 5 a 15 dias na liquidação efetiva, e o levantamento de saldos nos agregadores para a conta bancária pode levar D+1 a D+3. O fluxo de caixa disponível deve manter reserva equivalente a **2 meses de custos fixos em USD** (Cloud + APIs IA).

---

## 14. Roadmap de Implementação Futura

| Fase | Foco Principal | Entregáveis Chave | Dependências | Riscos Principais | Critérios de Conclusão |
|---|---|---|---|---|---|
| **Fase 1: Preparação Comercial** *(Semanas 1–2)* | Planos, Preços, Contratos e Marca | Tabela de preços MZN, ToS/DPA alinhados à Lei 3/2017 e Lei 22/2009, NUIT empresarial. | Validação jurídica/fiscal local. | Demora na abertura/regularização fiscal ou conta bancária. | Contratos prontos e identidade visual definida. |
| **Fase 2: Pagamentos** *(Semanas 3–5)* | Parceiro e Integração Mobile Money | Conta empresarial no PaySuite (ou NetShop), adaptador no padrão `contrato.ts`, webhooks idempotentes. | Conta empresarial ativa e documentação KYC aprovada pelo gateway. | Aprovação lenta do KYC ou instabilidade no ambiente sandbox. | Pagamento real de teste aprovado em M-Pesa e e-Mola com webhook verificado. |
| **Fase 3: Gestão SaaS** *(Semanas 6–7)* | Planos, Limites e Régua | Inclusão de `MZN` em `MOEDAS`, ativação da régua de 5 dias, suspensão/reativação automática e recibo PDF. | Fase 2 concluída. | Quebra de invariantes de banco existentes se não respeitar o `baseline.sql`. | `pnpm gov:verify` e testes de invariantes 100% verdes. |
| **Fase 4: Localização** *(Semana 8)* | Adaptação Moçambicana | Máscara `+258`, campo `NUIT`, fuso `Africa/Maputo`, textos comerciais e notificações WhatsApp de cobrança. | Fase 3 concluída. | Regressão de validações de contacto em clientes fora de MZ. | Fluxo completo de registo e fatura testado com dados reais de MZ. |
| **Fase 5: Lançamento** *(Semanas 9–12)* | Piloto, Monitorização e Expansão | 5–10 empresas-piloto em Maputo/Matola, monitorização de latência e custos IA, início de Meta Ads. | Infraestrutura na África do Sul operacional. | Saturação de sessões WAHA ou consumo inesperado de tokens IA. | Primeiras renovações pagas do mês 2 confirmadas automaticamente. |

---

## 15. Matriz de Riscos e Mitigações

| Risco Identificado | Probabilidade | Impacto | Mitigação Recomendada |
|---|---|---|---|
| **Instabilidade de rede ou falhas nos webhooks das operadoras MZ** | Alta | Alto | Implementar releitura ativa (*polling* de confirmação em 30s/60s/180s) além do webhook; manter régua de tolerância mínima de 5 dias (`PISO_DA_TOLERANCIA_DIAS`). |
| **Bloqueio de números WhatsApp por envio em massa abusivo pelos clientes** | Média | Alto | Utilizar a proteção anti-banimento nativa do DeskcommCRM (throttle, jitter, janela de horário `Africa/Maputo`, detecção de `STOP`) e educar clientes nas boas práticas. |
| **Desvalorização cambial do Metical face ao Dólar (Custos Cloud/IA em USD)** | Média | Médio-Alto | Embutir buffer cambial de 10–15% na precificação em MZN; fixar tetos rígidos `teto_ia_usd_cents` por plano; priorizar modelos económicos ($0,10/1M tokens). |
| **Não renovação por esquecimento (ausência de débito automático no Mobile Money)** | Alta | Médio | Enviar lembretes automatizados via **WhatsApp** em D-3, D-0 e D+2 com link direto de pagamento em 1 clique (USSD Push). |
| **Incumprimento fiscal perante a Autoridade Tributária (AT)** | Baixa-Média | Alto | Emitir faturas oficiais através de software certificado pela AT ou integrar a emissão fiscal oficial com NUIT e IVA (16%) corretos. |
| **Consumo excessivo de tokens de IA por um único cliente** | Média | Médio | Ativar o hard-cap nativo `teto_ia_usd_cents`, usar *Prompt Caching* e degradar graciosamente para fila humana aos 100%. |

---

## 16. Conclusões e Quadro de Decisão

O **DeskcommCRM** possui uma arquitetura técnica extraordinariamente preparada para ser comercializada como SaaS em Moçambique: o motor multi-tenant com RLS, a régua de cobrança com tolerância de 5 dias, o controle de tetos de IA em USD e a arquitetura desacoplada de provedores de pagamento reduzem drasticamente o esforço de adaptação futura.

### Quadro Síntese de Decisão (§18.7)

| **Factos Confirmados** (`[FACTO VERIFICADO]` / `[DADO DO PROJETO]`) | **Estimativas** (`[ESTIMATIVA]` / `[HIPÓTESE]`) | **Informações por Confirmar** (`[NÃO CONFIRMADO]` — Ação Necessária) |
|---|---|---|
| • O DeskcommCRM já possui motor de cobrança multi-tenant (`lib/cobranca/`), régua de 5 dias e suspensão automática.<br>• M-Pesa tem portal oficial (`developer.mpesa.vm.co.mz`) com API C2B/B2C e segurança RSA.<br>• PaySuite opera em Moçambique (Sandbox BM) cobrando 6% (M-Pesa/e-Mola) e 5,5% (mKesh) sem mensalidade.<br>• Câmbio BM ronda ~63,5–64,5 MZN/USD (Dez/2026).<br>• IVA normal em Moçambique é de 16%; Lei n.º 3/2017 (LTE), Lei n.º 22/2009 e Proposta de Lei de Protecção de Dados Pessoais (Mar/2026) regem o setor.<br>• Modelos económicos de IA custam $0,10/1M tokens input. | • Planos comerciais sugeridos entre 2.900 MZN e 14.900+ MZN/mês.<br>• Custo de infraestrutura na África do Sul estimado entre $60–$100 (10 clientes) e $350–$500 (100 clientes).<br>• Break-even operacional estimado entre 6 e 12 clientes no cenário moderado.<br>• Margem operacional projetada entre 58% e 68% entre 50 e 500 clientes. | • Taxas comerciais exatas para integração direta com Vodacom M-Pesa, Movitel e-Mola e Tmcel mKesh (**A CONFIRMAR COM OS FORNECEDORES**).<br>• Tabela exata de taxas da NetShop, Paytek e DPO Pay para Moçambique (**A CONFIRMAR COM OS FORNECEDORES**).<br>• Regime fiscal exato (ISPC vs. IVA Normal) da empresa operadora junto da AT e certificação do módulo de faturação (**A CONFIRMAR COM CONTABILISTA**).<br>• Texto final promulgado da Lei de Protecção de Dados Pessoais após votação na Assembleia da República. |

### Decisões Imediatas Que Podem Ser Tomadas Hoje:
1. **Avançar com a estruturação empresarial e abertura de conta no agregador PaySuite (ou cotação paralela na NetShop)** para validar o fluxo C2B de M-Pesa, e-Mola e mKesh em ambiente real.
2. **Provisionar infraestrutura piloto na África do Sul** (`af-south-1` ou Joanesburgo) para garantir latência < 45 ms em Maputo.
3. **Adotar a tabela de planos proposta** como base para validação comercial com 5 a 10 empresas-piloto em Maputo/Matola antes de escrever qualquer linha de código de cobrança local.

---

## 17. Referências e Fontes Consultadas

*(Todas as fontes digitais foram consultadas em **03 de Dezembro de 2026**)*

1. **Banco de Moçambique (Taxas de Câmbio e Normativos IME / Aviso n.º 7/GBM/2024):** [bancomoc.mz](https://www.bancomoc.mz/) | Cobertura de limites IME: [amb.co.mz](https://www.amb.co.mz/)
2. **Vodacom M-Pesa Moçambique — Portal Oficial de Programadores:** [developer.mpesa.vm.co.mz](https://developer.mpesa.vm.co.mz/)
3. **PaySuite Moçambique (Taxas, API REST e Sandbox BM):** [paysuite.co.mz](https://paysuite.co.mz/) | Documentação técnica: [paysuite.tech](https://paysuite.tech/)
4. **NetShop Moçambique (API Unificada M-Pesa, e-Mola, mKesh):** [netshop.co.mz](https://netshop.co.mz/)
5. **Paytek Africa (Fintech & Ecossistema i.Mali):** [paytek-africa.com](https://paytek-africa.com/)
6. **Millennium bim — Pay IZI:** [millenniumbim.co.mz](https://www.millenniumbim.co.mz/)
7. **DPO Pay (Network International):** [dpopay.com](https://dpopay.com/)
8. **Autoridade Tributária de Moçambique (IVA 16%, NUIT e Faturação):** [at.gov.mz](https://www.at.gov.mz/)
9. **INTIC — Instituto Nacional de Tecnologias de Informação e Comunicação (Lei n.º 3/2017 e Proposta de Lei de Protecção de Dados Pessoais, Março 2026):** [intic.gov.mz](https://www.intic.gov.mz/) | DataGuidance: [dataguidance.com](https://www.dataguidance.com/)
10. **Lei de Defesa do Consumidor (Lei n.º 22/2009 e Decreto n.º 27/2016):** Análise jurídica PLMJ / MDR Advogados.
11. **Preços de APIs de Inteligência Artificial (OpenAI, Anthropic, Google Gemini):** Documentação oficial de preços por 1M de tokens (Google Gemini, OpenAI, Anthropic, Dez/2026).
12. **Infraestrutura Cloud África do Sul (AWS `af-south-1` Cape Town e Azure `South Africa North`):** Documentação regional AWS e Microsoft Azure.
13. **Código-fonte e Documentação Interna do DeskcommCRM:** [`VISION.md`](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/VISION.md), [`docs/adr/0004-cobranca-do-revendedor.md`](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/docs/adr/0004-cobranca-do-revendedor.md), [`lib/cobranca/vocabulario.ts`](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/lib/cobranca/vocabulario.ts), [`lib/cobranca/regua.ts`](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/lib/cobranca/regua.ts), [`lib/cobranca/provedores/contrato.ts`](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/lib/cobranca/provedores/contrato.ts), [`lib/ai/cost.ts`](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/lib/ai/cost.ts).
