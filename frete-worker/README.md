# Cálculo de frete da Santa Arte

Serviço em Cloudflare Workers responsável por consultar a SuperFrete sem expor o token no site.

## Fluxo

1. O site envia CEP de destino, identificadores dos produtos e quantidades para `POST /frete`.
2. O Worker lê o catálogo público para obter preço, peso embalado e dimensões da caixa.
3. O Worker consulta PAC, SEDEX, Mini Envios, Jadlog e Loggi na SuperFrete.
4. O site apresenta as opções válidas ordenadas por preço e inclui a opção escolhida no pedido.

O navegador não envia preço, peso ou dimensões. Esses dados são lidos do catálogo pelo Worker.

## Configuração

Variáveis comuns:

- `CATALOGO_URL`: endereço público de `produtos.json`.
- `SUPERFRETE_AMBIENTE`: `producao` ou `sandbox`.
- `PERMITIR_MEDIDAS_PROVISORIAS`: manter `false` em produção. Com `false`, produtos marcados como provisórios no admin não geram cotação pública.
- `CEP_ORIGEM`: CEP de postagem, configurado no painel da Cloudflare.

Secret:

- `SUPERFRETE_TOKEN`: token da integração SuperFrete, configurado como secret na Cloudflare. Não registrar o valor no repositório.

## Publicação

```bash
npm install
npx wrangler login
npx wrangler secret put SUPERFRETE_TOKEN
npm run deploy
```

Depois da publicação, informar a URL do Worker seguida de `/frete` na constante `FRETE_API_URL` do `index.html`.

## Testes

```bash
npm test
```

Os testes cobrem montagem da cotação, conversão de gramas para quilos, valor segurado, normalização das opções e bloqueio de origem não permitida.
