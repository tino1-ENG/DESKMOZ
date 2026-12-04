# 🇲🇿 Guia Estratégico e Recomendações: DeskcommCRM como SaaS em Moçambique

> **Documento de Recomendações Técnicas, Operacionais e de Negócio**  
> **Foco:** Monetização por Assinatura B2B (*Software as a Service*), Pagamentos Móveis Nacionais (**M-Pesa**, **e-Mola**, **mKesh**) e Localização de Mercado.  
> **Status:** Documento Consultivo (sem alteração de código-fonte).

---

## 1. Sumário Executivo e A Oportunidade em Moçambique

Moçambique possui um ecossistema comercial único e altamente receptivo ao modelo do DeskcommCRM:

1. **A Soberania Absoluta do WhatsApp:** Em Moçambique, o WhatsApp é o principal canal de vendas e suporte tanto para PMEs quanto para grandes empresas. Praticamente todo o ciclo de negociação comercial de clínicas, imobiliárias, concessionárias, agências, instituições de ensino e lojas de comércio eletrônico (Instagram/Facebook) ocorre no WhatsApp.
2. **A Realidade do Mobile Money:** A penetração de cartões bancários de crédito internacionais (Visa/Mastercard) em Moçambique é restrita a uma fatia minoritária da população e do tecido empresarial. Mais de **90% das transações digitais cotidianas são feitas via carteiras móveis (Mobile Money)**:
   * **M-Pesa** (Vodacom Moçambique): Líder indiscutível de mercado em volume e liquidez.
   * **e-Mola** (Movitel): Fortíssima adesão nacional, principalmente nas províncias e com tarifas altamente competitivas.
   * **mKesh** (Tmcel): Operadora nacional, com presença institucional e corporativa.
   * **SIMO Rede / Ponto 24:** Rede interbancária nacional para referências bancárias locais em Meticais (MZN).
3. **O Modelo SaaS (*Cobrança por Assinatura*):** Transformar o DeskcommCRM em um SaaS nacional onde você atua como o provedor da plataforma e cobra mensalidades ou anuidades em **Meticais (MZN)** das empresas moçambicanas, aproveitando a arquitetura nativa multi-tenant do sistema ([ADR-0004](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/docs/adr/0004-cobranca-do-revendedor.md)).

---

## 2. O Desafio Técnico do Mobile Money em Assinaturas Recorrentes

Diferente do Stripe ou cartões de crédito convencionais (que debitam o cartão do cliente de forma silenciosa e automática a cada 30 dias), as carteiras de Mobile Money operam sob o princípio de **autorização explícita do usuário (PIN no telemóvel)** por razões de segurança e regulação do Banco de Moçambique.

### Comparativo de Mecanismos de Cobrança

```
┌─────────────────────────────────┬─────────────────────────────────┬─────────────────────────────────┐
│     Cartão Internacional        │       C2B Push (USSD Prompt)    │   Referência / Número de Negócio │
├─────────────────────────────────┼─────────────────────────────────┼─────────────────────────────────┤
│ • Débito automático silencioso  │ • O sistema envia alerta no cel │ • O cliente entra no menu *150# │
│ • Baixíssima adesão em MZ       │ • Cliente digita PIN no telemóvel│   ou *898# e digita o código     │
│ • Risco de recusas bancárias    │ • Confirmação em 5 a 15 segundos │ • Excelente para planos anuais   │
│ • Custo em USD com taxas cambiais│ • 100% aderente a M-Pesa/e-Mola │ • Liquidação garantida em MZN   │
└─────────────────────────────────┴─────────────────────────────────┴─────────────────────────────────┘
```

### O Fluxo Ideal de Assinatura para Moçambique

```mermaid
sequenceDiagram
    autonumber
    actor Dono as Cliente do SaaS (Dono da Empresa)
    participant SaaS as Plataforma DeskcommCRM SaaS
    participant Gateway as Gateway / Agregador MZ (M-Pesa / e-Mola)
    participant Telco as Operadora (Vodacom / Movitel)
    participant Celular as Telemóvel do Cliente (*150# / Push)

    Note over SaaS: 3 dias antes do vencimento
    SaaS->>Dono: Envia lembrete no WhatsApp com botão de renovação em MZN
    
    alt Pagamento por USSD Push (C2B Instantâneo)
        Dono->>SaaS: Clica em "Pagar Mensalidade com M-Pesa / e-Mola"
        SaaS->>Gateway: Solicita C2B Push (Valor em MZN + Número 84/85/86/87)
        Gateway->>Telco: Inicia chamada USSD Push
        Telco->>Celular: Pop-up na tela: "Autorizar pagamento de X MZN para Deskcomm?"
        Dono->>Celular: Digita o PIN secreto
        Celular-->>Telco: PIN autenticado
        Telco-->>Gateway: Transação autorizada (ID da Transação M-Pesa/e-Mola)
        Gateway->>SaaS: Webhook com confirmação imediata
        SaaS->>SaaS: Renova assinatura do tenant por +30 dias
        SaaS->>Dono: Mensagem WhatsApp: "Mensalidade confirmada! Obrigado."
    else Pagamento por Referência / Depósito
        Dono->>Celular: Paga via menu Pagamentos com o Código de Serviço do SaaS
        Gateway->>SaaS: Webhook informando referência paga
        SaaS->>SaaS: Renova automaticamente o acesso da organização
    end
```

---

## 3. Estratégia de Integração de Pagamentos: M-Pesa, e-Mola e mKesh

Para implementar o recebimento de assinaturas em Moçambique, existem **dois caminhos técnicos**:

### Opção 1: Agregador de Pagamentos Unificado Moçambicano (⭐ ALTAMENTE RECOMENDADO)

Em vez de assinar contratos e integrar três APIs distintas (Vodacom, Movitel e Tmcel), a melhor abordagem é integrar através de um **Agregador / Gateway Moçambicano**.

#### Vantagens:
* **Um único contrato comercial** e conta bancária vinculada.
* **Uma única integração de API e Webhook** que cobre simultaneamente:
  * Vodacom M-Pesa
  * Movitel e-Mola
  * Tmcel mKesh
  * Cartões Nacionais e Internacionais (SIMO Rede / Ponto 24, Visa/Mastercard)
* **Menor tempo de colocação no mercado (*Time-to-Market*):** O lançamento pode ser feito em dias em vez de meses.

#### Gateways e Agregadores Ativos em Moçambique:
1. **Paytek / IZYPay Moçambique:** Plataforma moçambicana especializada em agregação de carteiras móveis (M-Pesa, e-Mola) e pagamentos bancários.
2. **DPO Pay (Network International Moçambique):** Muito consolidada, aceita M-Pesa e cartões de débito/crédito em Meticais (MZN).
3. **Pesapal Moçambique:** Gateway pan-africano com suporte direto a M-Pesa moçambicano e liquidação em contas de bancos locais (Standard Bank, BCI, Millennium BIM).
4. **Pagamais / ExpressPay:** Especialistas em pagamentos B2B e interfaces simplificadas de checkout.

### Opção 2: Integração Direta com as Operadoras (Fase de Escala)

Quando a sua base atingir dezenas ou centenas de empresas assinantes, você pode integrar diretamente com cada operadora para reduzir as taxas percentuais de intermediação:

1. **Vodacom M-Pesa Open API (Daraja / Developer Portal):**
   * *Requisitos:* Conta empresarial de M-Pesa (*Shortcode / C2B Paybill*), NUIT da empresa, Certidão Comercial e Alvará.
   * *Protocolo:* REST API com autenticação OAuth 2.0 / Bearer Tokens e criptografia RSA nos payloads.
2. **Movitel e-Mola Corporate API:**
   * *Requisitos:* Conta corporativa de serviços de valor acrescentado (VAS) junto à Movitel Moçambique.
   * *Protocolo:* Web Services REST/SOAP para disparo de débito e recebimento de notificações.
3. **Tmcel mKesh API:**
   * *Requisitos:* Parceria comercial B2B com o departamento corporativo da Tmcel.

---

## 4. Como o DeskcommCRM Recebe um Provedor Moçambicano

O DeskcommCRM foi desenhado com uma arquitetura de pagamentos desacoplada ([`lib/cobranca/provedores/contrato.ts`](file:///c:/Users/Tino%20Eduardo/Desktop/VM/Desk/DeskcommCRM/lib/cobranca/provedores/contrato.ts)).

Para plugar M-Pesa/e-Mola, não é necessário modificar o core do CRM. Basta implementar um adaptador que respeite a interface `ProvedorDeCobranca`:

```
┌────────────────────────────────────────────────────────┐
│             lib/cobranca/provedores/contrato.ts         │
├────────────────────────────────────────────────────────┤
│  • criarCliente(...)                                   │
│  • criarAssinatura(...)                                │
│  • lerSituacao(...)  <── Relê estado na API em tempo real│
│  • processarWebhook(...) <── Recebe callback M-Pesa    │
└────────────────────────────────────────────────────────┘
                           ▲
                           │ Implementa a interface
        ┌──────────────────┴──────────────────┐
        │                                     │
   asaas.ts / stripe.ts              mpesa-emola-gateway.ts
  (Provedores existentes)            (Novo Adaptador Moçambique)
```

### Regras de Negócio Já Nativas no DeskcommCRM que Atendem Moçambique:
* **Régua de Atraso e Tolerância (`regua.ts`):** O sistema já possui tolerância configurável (ex: 3 a 5 dias após a data de vencimento antes de suspender a organização). Isso é vital para a realidade local, onde o cliente pode precisar de um ou dois dias para carregar o saldo na conta M-Pesa.
* **Desbloqueio Atômico Automático:** Quando o webhook do M-Pesa/e-Mola confirma o pagamento, o status da organização em `organizations.status` muda de `suspended` para `active` imediatamente, restaurando na hora o acesso da empresa e dos atendentes.
* **Isolamento de Erros:** Qualquer falha na rede de telecomunicações (ex: lentidão no gateway da Vodacom ou Movitel) é tratada sem travar as rotas principais do sistema.

---

## 5. Localização para o Mercado Moçambicano

Para adaptar o posicionamento e uso do sistema à realidade de Moçambique, recomenda-se adotar os seguintes parâmetros:

### 5.1. Moeda e Preços (MZN - Meticais)
* Os planos de assinatura e limites de carteira devem ser cotados estritamente em **Meticais (MZN)**.
* Como o custo de APIs de inteligência artificial (OpenAI, Anthropic, Google) é precificado em Dólares Americanos (USD), a margem de precificação em MZN deve contemplar uma margem de segurança cambial para flutuações do Metical frente ao Dólar.

### 5.2. Formatação Telefônica e Validação (+258)
* Código de país: `+258`
* Comprimento: 9 dígitos
* Identificação automática de operadora:
  * **Vodacom:** `84` e `85` (público de M-Pesa)
  * **Movitel:** `86` e `87` (público de e-Mola)
  * **Tmcel:** `82` e `83` (público de mKesh)

### 5.3. Fuso Horário e Agendamento
* Fuso Horário Nacional: **`Africa/Maputo` (CAT - Central Africa Time, UTC+2)**.
* Esse fuso horário deve ser configurado no `.env` (`TZ=Africa/Maputo`) para que os horários de disparo das cadências, follow-ups de agentes e lembretes de agenda correspondam com exatidão à rotina comercial moçambicana (geralmente das 08h00 às 17h00 / 18h00).

### 5.4. Documentação Fiscal e Identificação de Clientes
* No Brasil usa-se CPF/CNPJ; em Moçambique a identificação fiscal oficial de pessoas coletivas e singulares é o **NUIT** (Número Único de Identificação Tributária - composto por 9 dígitos).
* Nos cadastros de empresas assinantes, solicite:
  * Nome / Razão Social da Empresa
  * NUIT
  * Província / Cidade (ex: Maputo Cidade, Matola, Beira, Nampula)
  * Contacto WhatsApp do Responsável Financeiro

### 5.5. Conformidade Legal e Dados Pessoais
* **Lei de Protecção de Dados Pessoais de Moçambique (Lei n.º 12/2024):** Moçambique aprovou recentemente o seu marco regulatório de proteção de dados pessoais, com princípios muito alinhados à LGPD e GDPR.
* O DeskcommCRM já possui arquitetura *LGPD by-design* nativa (isolamento multi-tenant com RLS, logs de auditoria imutáveis, rotinas de anonimização e exportação de dados). Isso é um enorme diferencial competitivo ao vender o SaaS para hospitais, clínicas privadas e seguradoras em Moçambique.

---

## 6. Infraestrutura Recomendada: Onde Hospedar?

Para garantir velocidade e fluidez aos atendentes e à IA em Moçambique:

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             OPÇÃO RECOMENDADA:                                   │
│            VPS em Data Center na África do Sul (Cidade do Cabo / Joanesburgo)    │
│            (Ex: AWS af-south-1, Hetzner South Africa, ou DigitalOcean SA)        │
├──────────────────────────────────────────────────────────────────────────────────┤
│  • Latência para Maputo / Matola: apenas 15ms a 35ms (extremamente rápida!)     │
│  • Latência para Beira / Nampula: 30ms a 50ms                                    │
│  • Custo mensal: Muito mais barato que servidores locais moçambicanos            │
│  • Alta disponibilidade: Conexões de fibra submarina estáveis (SEACOM / 2Africa) │
│  • Redundância elétrica: Proteção contra apagões e oscilações locais             │
└──────────────────────────────────────────────────────────────────────────────────┘
```

> **Alternativa Local:** Se houver exigência governamental ou bancária de que os dados não saiam das fronteiras moçambicanas, a stack pode rodar diretamente em provedores locais (ex: Data Centers TDM/Tmcel, Vodacom Business ou provedores de Maputo).

---

## 7. Sugestão de Planos Comerciais e Preços (Tabela de Mercado MZN)

Com base no poder de compra e ticket médio das empresas moçambicanas, sugere-se a seguinte estrutura de planos:

| Plano | Preço Sugerido (MZN/mês) | Público-Alvo | Recursos Chave |
|---|---|---|---|
| **Pequeno Negócio (Starter)** | **2.500 a 3.500 MZN** | Lojas de Instagram, consultórios individuais, pequenas agências | 1 Número WhatsApp, 2 Atendentes, Kanban de Vendas, Respostas Rápidas, sem agente de IA autônomo. |
| **Comercial Pro (Com IA)** | **6.500 a 8.500 MZN** | Clínicas médicas, imobiliárias, escolas, e-commerce ativo | 2 Números WhatsApp, Atendentes ilimitados, Agente de IA para qualificação e agendamento (RAG), 1.000 mensagens de IA inclusas. |
| **Empresarial / Saúde** | **15.000 a 25.000 MZN** | Grandes clínicas, hospitais privados, concessionárias de viaturas | Múltiplos canais, telefonia integrada (Asterisk), Agente de Voz IA, relatórios de produtividade e suporte prioritário. |

### Cálculo da Margem de Lucro por Assinante
* **Custo médio de infraestrutura e servidor por cliente:** ~200 a 400 MZN/mês.
* **Custo de consumo de API de IA (GPT-4o mini / Claude 3.5 Haiku / Gemini Flash):** ~300 a 700 MZN por 1.000 atendimentos qualificados.
* **Taxa de processamento Mobile Money (Gateway):** ~1,5% a 2,5% do valor da assinatura.
* **Margem Líquida Estimada:** **70% a 85% de margem operacional** por cliente ativo.

---

## 8. Principais Nichos de Alto Retorno em Moçambique

Para iniciar as vendas do SaaS com tração acelerada, foque nos segmentos que mais sofrem com atendimento manual desorganizado no WhatsApp:

1. **Clínicas Médicas, Dentárias e de Estética (Maputo, Matola, Beira):**
   * *A dor:* Telefones ocupados, recepção sobrecarregada, perda de pacientes por demora na marcação de consultas.
   * *A solução Deskcomm:* O agente de IA consulta a agenda e marca consultas 24 horas por dia pelo WhatsApp.
2. **Imobiliárias e Corretores de Imóveis:**
   * *A dor:* Centenas de leads do Facebook e anúncios perguntando "Preço e Localização" de casas e apartamentos; corretores demoram horas para responder.
   * *A solução Deskcomm:* IA qualifica o perfil do comprador (renda, localização de interesse) e move o card no Kanban.
3. **Escolas Privadas, Institutos Médios e Faculdades:**
   * *A dor:* Épocas de matrícula com centenas de pedidos de propinas, cursos e requisitos.
   * *A solução Deskcomm:* Atendimento automático com a base de conhecimento (RAG) da instituição.
4. **Venda de Peças e Viaturas (Concessionárias e Stands de Carros):**
   * *A dor:* Clientes querem saber disponibilidade de modelos, preços e condições de financiamento.

---

## 9. Roteiro de Implementação Sugerido (Passo a Passo)

Para transformar o DeskcommCRM em uma operação SaaS lucrativa em Moçambique sem riscos:

```
ETAPA 1: Formalização e Conta Bancária
├── 1. Obter NUIT empresarial e conta em banco moçambicano (Millennium BIM, BCI ou Standard Bank)
└── 2. Credenciar-se em um agregador de pagamentos (Paytek, IZYPay, DPO ou Pesapal)

ETAPA 2: Configuração de Infraestrutura e Marca Própria
├── 3. Subir o DeskcommCRM em uma VPS na África do Sul (baixa latência)
├── 4. Configurar domínio próprio (ex: suaempresa.co.mz) com SSL automático no Caddy
├── 5. Ativar a Marca Própria (White-Label) com logotipo e cores da sua empresa SaaS
└── 6. Ajustar Timezone no servidor para `Africa/Maputo` e moeda dos planos para `MZN`

ETAPA 3: Integração do Adaptador de Pagamento
├── 7. Criar o adaptador de cobrança que conecta os webhooks do agregador ao DeskcommCRM
└── 8. Testar o fluxo completo de pagamento via M-Pesa e e-Mola em ambiente de sandbox

ETAPA 4: Lançamento Piloto e Aquisição de Primeiros Clientes
├── 9. Convidar 3 a 5 clínicas ou empresas parceiras para um teste piloto de 14 dias gratuitos
└── 10. Coletar feedbacks, ajustar as instruções dos agentes de IA e iniciar a expansão comercial
```

---

## 10. Conclusão

O DeskcommCRM reúne todos os requisitos técnicos de ponta (multi-tenancy real, segurança RLS, protocolo MCP e IA nativa) para se tornar **o principal CRM SaaS de Moçambique**. 

Aliando a força do **WhatsApp** à conveniência massiva do **M-Pesa e e-Mola**, o modelo de cobrança por assinatura em Meticais cria uma máquina de receita recorrente sólida, moderna e perfeitamente ajustada à realidade econômica nacional.
