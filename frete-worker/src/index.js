const ORIGENS_PERMITIDAS = new Set([
  "https://vitriacorrea.github.io",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
]);

const SERVICOS = "1,2,17,3,31";
const cacheCotacoes = new Map();

function cabecalhosCors(origem) {
  return {
    "Access-Control-Allow-Origin": origem,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function respostaJson(origem, status, dados) {
  return new Response(JSON.stringify(dados), {
    status,
    headers: {
      ...cabecalhosCors(origem),
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function somenteDigitos(valor) {
  return String(valor || "").replace(/\D/g, "");
}

function numeroPositivo(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 ? numero : null;
}

export function montarCotacao({ cepOrigem, cepDestino, itens, produtos }) {
  const porId = new Map(produtos.map((produto) => [produto.id, produto]));
  let subtotal = 0;
  let medidasProvisorias = false;

  const produtosCotacao = itens.map((item) => {
    const produto = porId.get(item.id);
    if (!produto) throw new Error("Produto não encontrado.");

    const envio = produto.envio || {};
    const pesoGramas = numeroPositivo(envio.pesoGramas);
    const comprimento = numeroPositivo(envio.comprimentoCm);
    const largura = numeroPositivo(envio.larguraCm);
    const altura = numeroPositivo(envio.alturaCm);
    const preco = numeroPositivo(produto.preco);

    if (!pesoGramas || !comprimento || !largura || !altura || !preco) {
      throw new Error("Produto sem dados completos para envio.");
    }

    if (envio.provisorio !== false) medidasProvisorias = true;
    subtotal += preco * item.qtd;

    return {
      quantity: item.qtd,
      weight: pesoGramas / 1000,
      length: comprimento,
      width: largura,
      height: altura,
    };
  });

  return {
    medidasProvisorias,
    subtotal,
    payload: {
      from: { postal_code: cepOrigem },
      to: { postal_code: cepDestino },
      services: SERVICOS,
      options: {
        own_hand: false,
        receipt: false,
        insurance_value: Number(subtotal.toFixed(2)),
        use_insurance_value: true,
      },
      products: produtosCotacao,
    },
  };
}

export function normalizarOpcoes(dados) {
  if (!Array.isArray(dados)) return [];

  return dados
    .filter((opcao) => opcao && !opcao.has_error && !opcao.error)
    .map((opcao) => {
      const preco = Number(opcao.price);
      if (!Number.isFinite(preco) || preco < 0) return null;

      const empresa = String(opcao.company?.name || "").trim();
      const servico = String(opcao.name || "Envio").trim();
      const nome =
        empresa && !servico.toLowerCase().includes(empresa.toLowerCase())
          ? `${empresa} · ${servico}`
          : servico;

      return {
        id: Number(opcao.id),
        nome,
        preco,
        prazo: Number(opcao.delivery_time) || null,
        prazoMinimo: Number(opcao.delivery_range?.min) || null,
        prazoMaximo: Number(opcao.delivery_range?.max) || null,
        pacote: opcao.packages?.[0] || null,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.preco - b.preco || (a.prazoMaximo || 999) - (b.prazoMaximo || 999));
}

async function carregarProdutos(env) {
  const url =
    env.CATALOGO_URL ||
    "https://vitriacorrea.github.io/santa-arte/produtos.json";
  const resposta = await fetch(url, {
    headers: { Accept: "application/json" },
    cf: { cacheTtl: 300, cacheEverything: true },
  });
  if (!resposta.ok) {
    console.error("Falha ao carregar catálogo", { status: resposta.status });
    throw new Error("Catálogo indisponível.");
  }
  const dados = await resposta.json();
  const produtos = Array.isArray(dados) ? dados : dados?.produtos;
  if (!Array.isArray(produtos)) {
    console.error("Falha ao carregar catálogo", {
      status: resposta.status,
      formato: "inválido",
    });
    throw new Error("Catálogo inválido.");
  }
  return produtos;
}

export async function handleRequest(request, env) {
  const origem = request.headers.get("Origin") || "";
  if (!ORIGENS_PERMITIDAS.has(origem)) {
    return respostaJson(origem || "null", 403, { erro: "Origem não permitida." });
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cabecalhosCors(origem) });
  }

  const url = new URL(request.url);
  if (request.method !== "POST" || url.pathname !== "/frete") {
    return respostaJson(origem, 404, { erro: "Rota não encontrada." });
  }

  const cepOrigem = somenteDigitos(env.CEP_ORIGEM);
  const cepDestinoBruto = await request.json().catch(() => null);
  const cepDestino = somenteDigitos(cepDestinoBruto?.cepDestino);
  const itensBrutos = cepDestinoBruto?.itens;

  if (cepOrigem.length !== 8 || !env.SUPERFRETE_TOKEN) {
    return respostaJson(origem, 503, { erro: "Cálculo de frete em ativação." });
  }
  if (cepDestino.length !== 8) {
    return respostaJson(origem, 400, { erro: "CEP de destino inválido." });
  }
  if (!Array.isArray(itensBrutos) || itensBrutos.length === 0 || itensBrutos.length > 30) {
    return respostaJson(origem, 400, { erro: "Sacola inválida." });
  }

  const itens = [];
  for (const item of itensBrutos) {
    const id = typeof item?.id === "string" ? item.id : "";
    const qtd = Number(item?.qtd);
    if (!id || !Number.isInteger(qtd) || qtd < 1 || qtd > 20) {
      return respostaJson(origem, 400, { erro: "Item inválido na sacola." });
    }
    itens.push({ id, qtd });
  }

  try {
    const produtos = await carregarProdutos(env);
    const cotacao = montarCotacao({ cepOrigem, cepDestino, itens, produtos });

    if (
      cotacao.medidasProvisorias &&
      env.PERMITIR_MEDIDAS_PROVISORIAS !== "true"
    ) {
      return respostaJson(origem, 503, {
        erro: "Cálculo de frete em ativação.",
      });
    }

    const chaveCache = JSON.stringify([cepDestino, itens, cotacao.subtotal]);
    const cache = cacheCotacoes.get(chaveCache);
    if (cache && Date.now() - cache.criadoEm < 5 * 60 * 1000) {
      return respostaJson(origem, 200, cache.dados);
    }

    const base =
      env.SUPERFRETE_AMBIENTE === "sandbox"
        ? "https://sandbox.superfrete.com"
        : "https://api.superfrete.com";

    const resposta = await fetch(`${base}/api/v0/calculator`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.SUPERFRETE_TOKEN}`,
        "User-Agent": "SantaArte/1.0 (santaartesc2025@gmail.com)",
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(cotacao.payload),
    });

    const dados = await resposta.json().catch(() => null);
    if (!resposta.ok) {
      console.error("SuperFrete recusou a cotação", {
        status: resposta.status,
        mensagem:
          dados?.message || dados?.error || dados?.errors || "sem mensagem",
      });
      return respostaJson(origem, 502, {
        erro: "Não foi possível consultar as transportadoras agora.",
      });
    }

    const resultado = { opcoes: normalizarOpcoes(dados) };
    if (cacheCotacoes.size >= 200) cacheCotacoes.clear();
    cacheCotacoes.set(chaveCache, { criadoEm: Date.now(), dados: resultado });
    return respostaJson(origem, 200, resultado);
  } catch (erro) {
    console.error("Falha interna no cálculo de frete", {
      nome: erro?.name || "Error",
      mensagem: erro?.message || "sem mensagem",
    });
    return respostaJson(origem, 502, {
      erro: "Não foi possível calcular o frete agora.",
    });
  }
}

export default {
  fetch(request, env) {
    return handleRequest(request, env);
  },
};
