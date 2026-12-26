# Santa Arte — Catálogo Web

Projeto de portfólio desenvolvido para um ateliê de Santa Catarina que produz peças artesanais em gesso e impressão 3D. O site apresenta o catálogo de produtos, permite a escolha de cores, a montagem de uma sacola de pedidos e o contato para encomendas personalizadas.

O projeto foi conduzido com foco em três frentes: **análise de requisitos**, **estruturação de dados** e **validação funcional (QA)**.

## Contexto e problema

O ateliê atendia clientes por mensagens, sem um catálogo organizado. Fotos, preços e opções de cor eram enviados manualmente a cada atendimento, o que gerava retrabalho, informações inconsistentes e dificuldade para o cliente montar um pedido.

A solução foi uma página única e autossuficiente (`index.html`), sem dependência de servidor ou instalação, que centraliza catálogo, personalização, sacola e contato.

## Análise de requisitos

Os requisitos foram levantados a partir da rotina de atendimento do ateliê e organizados antes da implementação.

### Requisitos funcionais

| ID | Requisito |
|---|---|
| RF01 | Exibir catálogo com 12 produtos, foto, descrição e preço |
| RF02 | Permitir a escolha de cor por produto |
| RF03 | Adicionar e remover itens da sacola, com ajuste de quantidades |
| RF04 | Calcular e exibir o resumo do pedido |
| RF05 | Apresentar seção de peças personalizadas e encomendas |
| RF06 | Disponibilizar canais de contato para fechamento do pedido |

### Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF01 | Funcionar em um único arquivo, sem servidor e sem instalação |
| RNF02 | Ser utilizável em celular e computador (layout responsivo) |
| RNF03 | Manter textos, preços e cores consistentes em toda a página |
| RNF04 | Permitir atualização do catálogo com alteração mínima de código |

## Estrutura de dados

Os dados do catálogo foram modelados de forma estruturada, com entidades e atributos definidos, seguindo a lógica de um modelo relacional:

| Entidade | Atributos principais |
|---|---|
| Produto | nome, descrição, preço, foto, categoria |
| Cor | nome, código hexadecimal, disponibilidade por produto |
| Item da sacola | produto, cor selecionada, quantidade, subtotal |
| Pedido | itens, valor total, dados de contato do cliente |

Na versão atual, os registros ficam estruturados na própria página. A modelagem foi pensada para migração futura para um banco de dados relacional (por exemplo, PostgreSQL ou MySQL), com tabelas correspondentes às entidades acima e relacionamentos entre produto, cor e itens do pedido.

## Funcionalidades entregues

- Catálogo com 12 produtos, fotos, descrições e preços;
- Seleção de cores por produto;
- Sacola com inclusão, remoção e ajuste de quantidades;
- Resumo do pedido com cálculo de valores;
- Seção de peças personalizadas;
- Contato direto por e-mail e Instagram.

## Validação e QA

A entrega foi validada com testes funcionais manuais, cobrindo os fluxos principais e casos de borda:

| Cenário | Resultado esperado |
|---|---|
| Adicionar produto à sacola | Item aparece na sacola com cor e preço corretos |
| Alterar quantidade | Subtotal e total recalculados |
| Remover item | Item sai da sacola e o total é atualizado |
| Trocar a cor do produto | Cor selecionada refletida no item do pedido |
| Sacola vazia | Resumo exibido sem valores incorretos |
| Acesso pelo celular | Layout legível e botões utilizáveis |
| Links de contato | E-mail e Instagram abrem nos destinos corretos |

Também foram conferidos consistência de preços entre catálogo e sacola, ortografia dos textos e comportamento da página sem conexão, já que o arquivo é autossuficiente.

## Tecnologias

- HTML, CSS e JavaScript em arquivo único;
- Git e GitHub para versionamento, com histórico de commits descritivos;
- Documentação em Markdown.

## Como executar

Baixe o arquivo [`index.html`](index.html) e abra no navegador. Não é necessário instalar dependências nem configurar servidor.

## Estrutura do repositório

```text
santa-arte/
├── index.html   # Página completa: catálogo, cores, sacola e contato
└── README.md    # Documentação do projeto
```

## Competências demonstradas

- Levantamento e documentação de requisitos funcionais e não funcionais;
- Modelagem de dados e organização de catálogo de produtos;
- Planejamento e execução de testes funcionais (QA);
- Versionamento com Git e GitHub;
- Documentação técnica objetiva.

## Contato

- GitHub: [@Vitriacorrea](https://github.com/Vitriacorrea)
- E-mail do ateliê: santaartesc2025@gmail.com
- Instagram do ateliê: [@santa_artesc](https://www.instagram.com/santa_artesc)
