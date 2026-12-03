# CRUD - SeguraCel

CRUD desenvolvido para o projeto final da disciplina de Banco de Dados II.

O CRUD utiliza **React, Vite, Node.js e Express** e foi desenvolvido para realizar o gerenciamento de clientes do sistema SeguraCel.

## Funcionalidades

O sistema permite:

- Adicionar clientes
- Consultar clientes
- Editar clientes
- Excluir clientes
- Pesquisar clientes pelo nome

## Tecnologias

- React
- Vite
- Node.js
- Express
- JavaScript
- CSS

## Estrutura

```text
crud/
├── backend/
├── src/
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

## Dados do cliente

O CRUD trabalha com a tabela `cliente`, utilizando os seguintes campos:

- `id_cliente`
- `nome`
- `cpf`
- `telefone`
- `email`
- `endereco`
- `data_nascimento`

## Como executar

Na pasta `crud`, instale as dependências:

```bash
npm install
```

Depois, execute o projeto:

```bash
npm start
```

O projeto inicia o backend e o frontend.

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://127.0.0.1:3001
```

## Banco de dados

O CRUD possui integração preparada para SQL Server. Para desenvolvimento e testes locais, o projeto também possui um modo de memória, permitindo executar o CRUD sem conexão com o banco.

A configuração do banco é feita pelo arquivo `.env`.

## Objetivo

O CRUD faz parte do sistema **SeguraCel — Sistema de Seguro para Celulares** e foi desenvolvido para atender ao requisito de operações de **Create, Read, Update e Delete** sobre a tabela de clientes.
