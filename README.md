# Trabalho Final - Banco de Dados II

## Sistema de Seguro para Celulares

Projeto desenvolvido para a disciplina de Banco de Dados II.

O **SeguraCel** é um sistema para gerenciamento de seguros de celulares, envolvendo clientes, aparelhos, planos, contratos, pagamentos, sinistros e demais informações relacionadas ao seguro.

## Tecnologias

- SQL Server
- SQL
- React
- Vite
- Node.js
- Express
- GitHub

## Estrutura do projeto

```text
Trabalho-final-banco-de-dados-II/
├── crud/
├── dicionario_dados/
├── modelo_fisico/
├── relatorio_final/
├── scripts/
├── LICENSE
└── README.md
```

## Banco de dados

O banco foi desenvolvido em SQL Server e possui as seguintes tabelas:

- seguradora
- plano_seguro
- cobertura
- plano_cobertura
- cliente
- celular
- contrato
- pagamento
- tipo_sinistro
- sinistro
- analise_sinistro
- reparo
- reclamacao

O projeto utiliza PK, FK, CHECK, DEFAULT e índices para organizar e garantir a integridade dos dados.

## Objetos utilizados

### Function

`fn_calcula_indenizacao`

Calcula o valor da indenização de acordo com o sinistro e o plano contratado.

### Stored Procedure

`pr_contratar_seguro`

Realiza a contratação de um seguro e gera os pagamentos do contrato.

### Trigger

Utilizada na tabela `analise_sinistro` para atualizar informações relacionadas à análise do sinistro.

### Índices

Foram criados índices para auxiliar nas consultas utilizadas nas perguntas de negócio.

## Perguntas de negócio

1. Quais clientes possuem celulares segurados e qual plano de seguro foi contratado?
2. Quais contratos ativos estão próximos do vencimento?
3. Quais sinistros possuem prejuízo acima da média dos prejuízos registrados?
4. Qual é o ranking dos clientes que possuem mais contratos de seguro?
5. Qual é o valor da indenização calculada para cada sinistro aprovado?
6. Como é realizada a contratação de um novo seguro e quais pagamentos são gerados?

Nas consultas foram utilizados JOIN, CTE, subconsulta, função de janela, function e stored procedure.

## CRUD

O projeto possui um CRUD desenvolvido com React, Vite, Node.js e Express.

O CRUD foi feito para a tabela de clientes e permite:

- Adicionar clientes
- Consultar clientes
- Editar clientes
- Excluir clientes

## Scripts

Os scripts SQL estão organizados na pasta `scripts`.

Entre eles estão:

- `popula_tabelas.sql`
- `select.sql`
- `teste_objetos.sql`

## Documentação

- `dicionario_dados/` - dicionário de dados
- `modelo_fisico/` - modelo físico
- `relatorio_final/` - relatório final

## Integrantes

- Katrini
- Filipi
- Susane
- Aldo

## Referências

Adicionar aqui as referências utilizadas no desenvolvimento do projeto.

---

**SeguraCel © 2026 - Banco de Dados II**