/**
 * Adaptador PaySuite Moçambique (M-Pesa, e-Mola, mKesh, Ponto24 e Cartões).
 *
 * Implementa `AdaptadorDeCobranca` para a moeda MZN usando a API REST do
 * PaySuite (`https://paysuite.tech/api/v1`). O provedor é insumo, não fonte
 * de regra: a confirmação da assinatura vem sempre da releitura na API após
 * o webhook acordar o fluxo (`SinalDoWebhook`).
 */
import { createHmac, timingSafeEqual } from "node:crypto";

import {
  ErroDoProvedor,
  type AdaptadorDeCobranca,
  type Modo,
  type PlanoParaProvedor,
  type ResultadoDoTesteDaChave,
  type SinalDoWebhook,
  type Situacao,
} from "./contrato";

const BASE_PRODUCAO = "https://paysuite.tech/api/v1";

export function modoDaChavePaysuite(chave: string): Modo | null {
  const c = chave.trim();
  if (c.length < 10) return null;
  if (c.startsWith("test_") || c.startsWith("sandbox_")) return "teste";
  return "producao";
}

function assinaturaValida(corpoCru: string, cabecalho: string, segredo: string): boolean {
  if (!cabecalho || !segredo) return false;
  const esperado = createHmac("sha256", segredo).update(corpoCru, "utf8").digest("hex");
  const recebido = cabecalho.replace(/^sha256=/i, "").trim().toLowerCase();
  if (esperado.length !== recebido.length) return false;
  return timingSafeEqual(Buffer.from(esperado, "utf8"), Buffer.from(recebido, "utf8"));
}

export function criarAdaptadorPaysuite(opcoes: {
  lerChave: () => Promise<string | null>;
  fetch?: typeof fetch;
  baseUrl?: string;
  urlPublica?: string | null;
  lerSegredo?: () => Promise<string | null>;
}): AdaptadorDeCobranca {
  const fetcher = opcoes.fetch ?? fetch;
  const baseUrl = (opcoes.baseUrl ?? BASE_PRODUCAO).replace(/\/+$/, "");

  async function requisitar<T>(
    caminho: string,
    init: RequestInit = {},
  ): Promise<{ status: number; body: T }> {
    const chave = await opcoes.lerChave();
    if (!chave) throw new ErroDoProvedor(null, "credencial_ausente", false, true);

    let res: Response;
    try {
      res = await fetcher(`${baseUrl}${caminho}`, {
        ...init,
        headers: {
          Authorization: `Bearer ${chave}`,
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(init.headers ?? {}),
        },
      });
    } catch {
      throw new ErroDoProvedor(null, "rede_indisponivel", true, false);
    }

    const texto = await res.text();
    let json: unknown = null;
    try {
      json = texto ? JSON.parse(texto) : null;
    } catch {
      json = null;
    }

    if (res.status === 401 || res.status === 403) {
      throw new ErroDoProvedor(res.status, "credencial_invalida", false, true);
    }
    if (res.status === 429 || res.status >= 500) {
      throw new ErroDoProvedor(res.status, "provedor_indisponivel", true, false);
    }
    if (!res.ok) {
      throw new ErroDoProvedor(res.status, `http_${res.status}`, false, false);
    }

    return { status: res.status, body: json as T };
  }

  return {
    id: "paysuite",

    async testarChave(opts): Promise<ResultadoDoTesteDaChave> {
      const chave = await opcoes.lerChave();
      if (!chave) return { ok: false, motivo: "chave_invalida" };
      const modo = modoDaChavePaysuite(chave);
      if (!modo) return { ok: false, motivo: "chave_invalida" };
      if (opts?.modoExigido && opts.modoExigido !== modo) {
        return { ok: false, motivo: "modo_divergente", modo };
      }

      try {
        await requisitar("/payments?per_page=1", { method: "GET" });
        return { ok: true, modo };
      } catch (e) {
        if (e instanceof ErroDoProvedor) {
          if (e.credencialInvalida) return { ok: false, motivo: "chave_invalida" };
          if (e.transitorio) return { ok: false, motivo: "provedor_fora" };
        }
        return { ok: false, motivo: "chave_invalida" };
      }
    },

    async prepararWebhook(url: string) {
      const segredo = opcoes.lerSegredo ? await opcoes.lerSegredo() : null;
      return {
        manual: {
          url,
          segredo: segredo ?? "configure-no-painel-paysuite",
          eventos: ["payment.success", "payment.failed"],
        },
      };
    },

    async removerWebhooks() {
      return 0;
    },

    async clienteExiste(clienteRef: string): Promise<boolean> {
      return clienteRef.trim().length > 0;
    },

    verificarWebhook(corpoCru: string, headers: Headers, segredo: string): SinalDoWebhook | null {
      const sig = headers.get("x-webhook-signature") ?? headers.get("x-paysuite-signature") ?? "";
      if (segredo && sig && !assinaturaValida(corpoCru, sig, segredo)) {
        return null;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(corpoCru) as Record<string, unknown>;
      } catch {
        return null;
      }

      const data = (parsed.data ?? parsed) as Record<string, unknown>;
      const eventoId = String(parsed.id ?? data.id ?? data.transaction_id ?? "");
      const tipo = String(parsed.event ?? parsed.type ?? "payment.updated");
      const clienteRef = data.reference ? String(data.reference) : null;
      if (!eventoId) return null;

      return { eventoId, tipo, clienteRef };
    },

    async garantirCliente(org): Promise<string> {
      return `mz_${org.id}`;
    },

    async iniciarAssinatura(p) {
      if (p.plano.moeda !== "MZN") {
        throw new ErroDoProvedor(422, "paysuite_suporta_apenas_mzn", false, false);
      }

      const callbackBase = opcoes.urlPublica?.replace(/\/+$/, "") ?? "";
      const reference = `SUB-${p.orgId.slice(0, 8)}-${Date.now()}`;
      const payload = {
        amount: Number((p.plano.precoCents / 100).toFixed(2)),
        reference,
        description: `Assinatura ${p.plano.nome} (${p.plano.intervalo})`,
        return_url: p.urlDeVolta,
        callback_url: callbackBase ? `${callbackBase}/api/v1/webhooks/cobranca/paysuite` : p.urlDeVolta,
      };

      const { body } = await requisitar<{ data?: { id?: string; checkout_url?: string } }>("/payments", {
        method: "POST",
        headers: { "Idempotency-Key": p.chaveIdempotencia },
        body: JSON.stringify(payload),
      });

      const checkoutUrl = body?.data?.checkout_url;
      const paymentId = body?.data?.id ?? reference;
      if (!checkoutUrl) {
        throw new ErroDoProvedor(502, "paysuite_sem_checkout_url", true, false);
      }

      return {
        url: checkoutUrl,
        expiraEm: new Date(Date.now() + 24 * 60 * 60 * 1000),
        assinaturaRef: paymentId,
        sessaoId: paymentId,
      };
    },

    async iniciarAjusteProporcional(p) {
      if (p.plano.moeda !== "MZN") {
        throw new ErroDoProvedor(422, "paysuite_suporta_apenas_mzn", false, false);
      }
      const reference = `UPG-${p.orgId.slice(0, 8)}-${Date.now()}`;
      const { body } = await requisitar<{ data?: { id?: string; checkout_url?: string } }>("/payments", {
        method: "POST",
        headers: { "Idempotency-Key": p.chaveIdempotencia },
        body: JSON.stringify({
          amount: Number((p.valorCents / 100).toFixed(2)),
          reference,
          description: `Ajuste proporcional — ${p.plano.nome}`,
          return_url: p.urlDeVolta,
        }),
      });
      const checkoutUrl = body?.data?.checkout_url;
      const id = body?.data?.id ?? reference;
      if (!checkoutUrl) throw new ErroDoProvedor(502, "paysuite_sem_checkout_url", true, false);
      return { pagamentoRef: id, url: checkoutUrl };
    },

    async lerPagamentoProporcional(pagamentoRef: string) {
      const { body } = await requisitar<{ data?: { status?: string } }>(`/payments/${encodeURIComponent(pagamentoRef)}`, {
        method: "GET",
      });
      const st = (body?.data?.status ?? "").toLowerCase();
      if (st === "paid" || st === "completed" || st === "success") return "pago";
      if (st === "failed" || st === "cancelled" || st === "expired") return "encerrado";
      return "pendente";
    },

    async lerSituacao(p): Promise<Situacao> {
      if (!p.assinaturaRef) {
        return {
          assinaturaRef: null,
          existe: false,
          assinaturasVivas: 0,
          cancelada: false,
          cancelaNoFim: false,
          emAtraso: false,
          vencidaDesde: null,
          proximoVencimento: null,
          jaPagou: false,
          emTesteNoProvedorAte: null,
          pagamentoSemAssinaturaViva: false,
          linkDePagamento: null,
          precoCents: null,
          statusBruto: "sem_assinatura",
        };
      }

      const { body } = await requisitar<{
        data?: { id?: string; status?: string; amount?: number; checkout_url?: string; paid_at?: string };
      }>(`/payments/${encodeURIComponent(p.assinaturaRef)}`, { method: "GET" });

      const st = (body?.data?.status ?? "pending").toLowerCase();
      const pago = st === "paid" || st === "completed" || st === "success";
      const falhou = st === "failed" || st === "cancelled" || st === "expired";
      const amountCents = typeof body?.data?.amount === "number" ? Math.round(body.data.amount * 100) : null;
      const paidAt = body?.data?.paid_at ? new Date(body.data.paid_at) : null;
      const proximoVencimento = pago
        ? new Date((paidAt ?? new Date()).getTime() + 30 * 24 * 60 * 60 * 1000)
        : null;

      return {
        assinaturaRef: body?.data?.id ?? p.assinaturaRef,
        existe: pago,
        assinaturasVivas: falhou ? 0 : 1,
        cancelada: falhou,
        cancelaNoFim: false,
        emAtraso: false,
        vencidaDesde: null,
        proximoVencimento,
        periodoPagoDesde: paidAt,
        jaPagou: pago,
        emTesteNoProvedorAte: null,
        pagamentoSemAssinaturaViva: false,
        linkDePagamento: pago ? null : (body?.data?.checkout_url ?? null),
        precoCents: amountCents,
        statusBruto: st,
      };
    },

    async trocarPlano() {
      // PaySuite opera por cobrança por ciclo (M-Pesa/e-Mola exige PIN do cliente a cada pagamento).
    },

    async expirarSessao() {
      // Sessão de checkout expira automaticamente no PaySuite.
    },

    async cancelarNoFim() {
      // Sem renovação automática silenciosa no Mobile Money; o cancelamento impede novas cobranças locais.
    },

    async urlDeGerenciar() {
      return null;
    },
  };
}
