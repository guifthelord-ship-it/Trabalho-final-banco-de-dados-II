# SeguraCel — CRUD de Clientes

## Sobre o projeto

Sistema de gerenciamento de seguros para celulares,
desenvolvido para a disciplina de Banco de Dados II
do curso de Engenharia de Software.

Este módulo é responsável pelo gerenciamento
de clientes pessoa física.

## Funcionalidades

- Cadastro de clientes.
- Listagem de clientes.
- Visualização dos dados.
- Edição de clientes.
- Exclusão com confirmação.
- Pesquisa por nome, CPF e e-mail.
- Validação dos campos obrigatórios.
- Verificação de CPF e e-mail duplicados.
- Formatação de CPF, telefone e CEP.
- Mensagens de sucesso e erro.
- Interface responsiva.

## Tecnologias utilizadas

- React
- Vite
- JavaScript
- HTML5
- CSS3
- Node.js
- Express
- CORS
- Dotenv
- SQL Server
- MSSQL
- Concurrently
- Git e GitHub

## Banco de dados

O CRUD utiliza duas tabelas:

cliente:
- id_cliente
- tipo_pessoa
- nome
- telefone
- email
- endereco
- cidade
- uf
- cep
- data_cadastro

cliente_pf:
- id_cliente
- cpf
- data_nascimento

As tabelas possuem relacionamento 1:1.

O módulo trabalha exclusivamente com pessoas físicas.

## Operações CRUD

CREATE - POST - INSERT
READ - GET - SELECT
UPDATE - PUT - UPDATE
DELETE - DELETE - DELETE

As operações de cadastro, edição e exclusão
utilizam transações no modo SQL Server.

## Rotas da API

GET /api/status
GET /api/clientes
GET /api/clientes/:id
POST /api/clientes
PUT /api/clientes/:id
DELETE /api/clientes/:id

## Como executar

Abra a pasta principal do projeto no VS Code.

Utilize Node.js 20 ou superior.

Execute:

npm install

Depois:

npm start

## Endereços

Front-end:
http://localhost:5173

Backend:
http://127.0.0.1:3001

API:
http://127.0.0.1:3001/api/clientes

Status:
http://127.0.0.1:3001/api/status

## Modo de teste

DB_MODE=memory

Os dados são armazenados temporariamente
na memória do backend.

Os registros são perdidos ao reiniciar o servidor.

Não é necessário instalar o SQL Server
para executar o modo de teste.

## Modo SQL Server

DB_MODE=sqlserver

Preencher as credenciais no arquivo .env.

O banco de dados do grupo deve estar criado
e acessível ao backend.

O arquivo .env não deve ser publicado no GitHub.

## Segurança e integridade

- Consultas SQL parametrizadas.
- Transações nas operações de escrita.
- Validação dos dados recebidos.
- Verificação de duplicidade.
- Confirmação antes da exclusão.
- Separação das credenciais do banco.
- Separação entre frontend e backend.

A validação do CPF verifica o formato,
não os dígitos verificadores.

A API é destinada ao ambiente acadêmico local
e não possui autenticação.

## Status do projeto

- Telas do CRUD implementadas.
- Rotas da API implementadas.
- Consultas SQL preparadas.
- Conexão com SQL Server implementada no código.
- Configuração do banco real pendente.
- Testes finais de integração pendentes.

## Finalidade acadêmica

Banco de Dados II
Engenharia de Software
UNISATC

SeguraCel - 2026.