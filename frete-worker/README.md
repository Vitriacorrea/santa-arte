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
- `PERMITIR_MEDIDAS_PROVISORIAS`: em 26/12/2026 ficou `true` por decisão da Vi, porque os pesos embalados ainda são estimados. Depois de pesar as peças embaladas e atualizar o admin, trocar para `false` e desmarcar “medidas provisórias” nos produtos conferidos.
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


## Atualização dos produtos

Preço, foto, cor, peso embalado e dimensões da caixa são atualizados no admin da loja. O admin publica `produtos.json` no GitHub e o Worker lê esse catálogo a cada cotação. Não é necessário alterar o Worker para atualizar produtos.

## Contas e acessos

- GitHub: repositório `Vitriacorrea/santa-arte`, com site, admin, catálogo, fotos e código do Worker.
- Cloudflare: Worker `santa-arte-frete`, variáveis de produção e secret `SUPERFRETE_TOKEN`.
- SuperFrete: integração API, endereço de postagem e transportadoras ativas.
- Notion: links da loja e do admin, produtos, tarefas e operação da Santa Arte.

Tokens e senhas não ficam no GitHub nem no Notion.
