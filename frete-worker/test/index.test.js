import test from "node:test";
import assert from "node:assert/strict";
import { handleRequest, montarCotacao, normalizarOpcoes } from "../src/index.js";

const produtos = [
  {
    id: "bandeja",
    preco: 49.9,
    envio: {
      pesoGramas: 600,
      comprimentoCm: 25,
      larguraCm: 19,
      alturaCm: 6,
      provisorio: true,
    },
  },
];

test("monta cotação com peso em quilos e valor segurado", () => {
  const cotacao = montarCotacao({
    cepOrigem: "88100000",
    cepDestino: "20020050",
    itens: [{ id: "bandeja", qtd: 2 }],
    produtos,
  });

  assert.equal(cotacao.medidasProvisorias, true);
  assert.equal(cotacao.subtotal, 99.8);
  assert.deepEqual(cotacao.payload.products, [
    { quantity: 2, weight: 0.6, length: 25, width: 19, height: 6 },
  ]);
  assert.equal(cotacao.payload.options.insurance_value, 99.8);
  assert.equal(cotacao.payload.services, "1,2,17,3,31");
});

test("normaliza e ordena opções válidas", () => {
  const opcoes = normalizarOpcoes([
    {
      id: 2,
      name: "SEDEX",
      price: 30,
      delivery_time: 2,
      delivery_range: { min: 2, max: 3 },
      company: { name: "Correios" },
      has_error: false,
    },
    {
      id: 1,
      name: "PAC",
      price: 20,
      delivery_time: 5,
      delivery_range: { min: 5, max: 5 },
      company: { name: "Correios" },
      has_error: false,
    },
    { id: 31, name: "Loggi", error: "Indisponível", company: { name: "Loggi" } },
  ]);

  assert.deepEqual(
    opcoes.map((opcao) => [opcao.transportadora, opcao.servico, opcao.prazoMinimoDias, opcao.prazoMaximoDias]),
    [
      ["Correios", "PAC", 5, 5],
      ["Correios", "SEDEX", 2, 3],
    ],
  );
});

test("bloqueia origem não permitida", async () => {
  const resposta = await handleRequest(
    new Request("https://worker.example/frete", {
      method: "POST",
      headers: { Origin: "https://example.com", "Content-Type": "application/json" },
      body: JSON.stringify({ cepDestino: "20020050", itens: [{ id: "bandeja", qtd: 1 }] }),
    }),
    {},
  );

  assert.equal(resposta.status, 403);
});
