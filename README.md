# Santa Arte — Catálogo Web

Projeto de portfólio desenvolvido para um ateliê de Santa Catarina que produz peças artesanais em gesso e impressão 3D. O sistema apresenta o catálogo de produtos, permite a personalização de cores, a montagem de uma sacola de pedidos, o cálculo de frete e o envio do pedido para fechamento pelo WhatsApp.

O projeto foi conduzido com foco em três frentes: **análise de requisitos**, **estruturação de dados** e **validação funcional (QA)**.

Site publicado: https://vitriacorrea.github.io/santa-arte/

## Contexto e problema

O ateliê atendia clientes por mensagens, sem um catálogo organizado. Fotos, preços e opções de cor eram enviados manualmente a cada atendimento, o que gerava retrabalho, informações inconsistentes e dificuldade para o cliente montar um pedido.

A solução centraliza catálogo, personalização, sacola, formas de recebimento e pagamento em uma página responsiva, publicada no GitHub Pages. Os produtos ficam em um arquivo de dados separado (`produtos.json`), atualizado por uma página administrativa própria, sem edição manual de código.

## Análise de requisitos

Os requisitos foram levantados a partir da rotina de atendimento do ateliê e organizados antes da implementação.

### Requisitos funcionais

| ID | Requisito |
| --- | --- |
| RF01 | Exibir catálogo com 12 produtos, foto, descrição, tamanho e preço |
| RF02 | Permitir cor fixa, escolha de uma cor ou de duas cores, conforme o produto |
| RF03 | Adicionar e remover itens da sacola, com ajuste de quantidades |
| RF04 | Manter sacola, CEP e escolhas do cliente após recarregar a página |
| RF05 | Calcular frete real por CEP, com transportadora, valor e prazo |
| RF06 | Oferecer envio, entrega local na Grande Florianópolis e retirada combinada em São José |
| RF07 | Permitir a escolha entre Pix e crédito por link, com pagamento total antes da produção |
| RF08 | Enviar o pedido estruturado para o WhatsApp, com itens, cores, valores e forma de recebimento |
| RF09 | Permitir à proprietária editar produtos, preços, fotos, cores e dados de envio pela página administrativa |
| RF10 | Publicar as alterações do catálogo no GitHub e refletir no site |

### Requisitos não funcionais

| ID | Requisito |
| --- | --- |
| RNF01 | Ser utilizável em celular e computador (layout responsivo) |
| RNF02 | Manter textos, preços e cores consistentes em toda a página |
| RNF03 | Permitir atualização do catálogo sem alteração de código |
| RNF04 | Não expor credenciais de serviços externos no código público |
| RNF05 | Invalidar a cotação de frete quando a sacola ou o CEP mudar |
| RNF06 | Registrar o histórico de alterações com commits descritivos |

## Estrutura de dados

Os dados do catálogo foram modelados de forma estruturada, com entidades e atributos definidos, seguindo a lógica de um modelo relacional:

| Entidade | Atributos principais |
| --- | --- |
| Produto | nome, descrição, preço, foto, categoria, material, tamanho |
| Cor | modo de cor do produto, cor fixa ou cores selecionáveis e padrões |
| Item da sacola | produto, cores selecionadas, quantidade, subtotal |
| Pedido | itens, forma de recebimento, CEP ou bairro/cidade, frete, forma de pagamento, total |
| Dados de envio | peso embalado, dimensões da caixa e indicador de medida provisória |

Na versão atual, os produtos ficam em `produtos.json` e a sacola é mantida no navegador do cliente. A modelagem foi pensada para migração futura para um banco de dados relacional (por exemplo, PostgreSQL ou MySQL), com tabelas correspondentes às entidades acima e relacionamentos entre produto, cor e itens do pedido.

## Funcionalidades entregues

- Catálogo com 12 produtos em gesso e impressão 3D, com fotos, descrições, tamanhos e preços;
- Seleção de cor por produto, incluindo produtos com duas cores configuráveis;
- Sacola persistente, com inclusão, remoção, ajuste de quantidades e opção de continuar escolhendo peças;
- Cálculo de frete por CEP com opções de transportadoras, valores e prazos;
- Formas de recebimento: envio, entrega local e retirada combinada;
- Escolha de pagamento entre Pix e crédito por link, com pagamento total antes do início da produção;
- Prazo de produção de até 14 dias corridos após a confirmação do pagamento, sem contar o envio;
- Envio do pedido estruturado pelo WhatsApp, além das opções de e-mail e cópia do pedido;
- Página administrativa para a proprietária atualizar o catálogo sem depender de edição de código;
- Interface da sacola adaptada ao uso no celular, com alça para expandir e recolher e gesto para retornar ao site.

## Integração de frete

O cálculo de frete usa a API da SuperFrete por meio de um Cloudflare Worker (`frete-worker/`). O Worker recebe o CEP de destino e os itens da sacola, consulta os dados de envio no catálogo publicado e retorna as opções normalizadas e ordenadas por preço.

Essa separação mantém a credencial da SuperFrete fora do código público: ela fica armazenada como segredo no Cloudflare. A operação e a atualização do serviço estão documentadas em `frete-worker/README.md`.

## Validação e QA

A entrega foi validada com testes funcionais manuais no site publicado, cobrindo os fluxos principais e casos de borda:

| Cenário | Resultado esperado |
| --- | --- |
| Adicionar produto à sacola | Item aparece na sacola com cores e preço corretos |
| Alterar quantidade | Subtotal e total recalculados |
| Remover item | Item sai da sacola e o total é atualizado |
| Trocar as cores do produto | Cores selecionadas refletidas no item do pedido |
| Recarregar a página | Sacola, CEP e escolhas mantidos |
| Calcular frete por CEP | Opções exibidas com transportadora, valor e prazo |
| Alterar sacola ou CEP após cotar | Cotação anterior invalidada e novo cálculo solicitado |
| Selecionar retirada | Campo de CEP oculto e frete zerado no resumo |
| Selecionar entrega local | Bairro e cidade solicitados e registrados no pedido |
| Escolher forma de pagamento | Escolha registrada no texto do pedido |
| Atualizar produto no administrativo | Catálogo publicado e alteração refletida no site |
| Acesso pelo celular | Layout legível, sacola utilizável e botões acessíveis |

Também foram conferidos consistência de preços entre catálogo e sacola, ortografia dos textos e comportamento dos links de contato.

## Tecnologias

- HTML, CSS e JavaScript;
- GitHub Pages para publicação do site;
- Arquivo JSON como fonte de dados do catálogo;
- Cloudflare Workers para a integração de frete;
- API da SuperFrete para cotação de envios;
- Git e GitHub para versionamento, com histórico de commits descritivos;
- Documentação em Markdown.

## Como executar

Acesse o site publicado em https://vitriacorrea.github.io/santa-arte/ ou sirva a pasta do repositório com um servidor estático local e abra `index.html` no navegador. O cálculo de frete depende do Worker publicado.

## Estrutura do repositório

```text
santa-arte/
├── index.html       # Loja: catálogo, cores, sacola, frete e pedido
├── admin.html       # Administração do catálogo pela proprietária
├── produtos.json    # Dados dos produtos e de envio
├── logo.png         # Identidade visual
├── fotos/           # Fotos dos produtos
├── frete-worker/    # Integração de frete com a SuperFrete
└── README.md        # Documentação do projeto
```

## Competências demonstradas

- Levantamento e documentação de requisitos funcionais e não funcionais;
- Modelagem de dados e organização de catálogo de produtos;
- Planejamento e execução de testes funcionais (QA);
- Integração com API externa com proteção de credenciais;
- Versionamento com Git e GitHub;
- Documentação técnica objetiva.

## Contato

- GitHub: @Vitriacorrea
- E-mail do ateliê: santaartesc2025@gmail.com
- Instagram do ateliê: @santa_artesc
