import express from "express";

import {
  modoBanco,
  executar
} from "./database.js";

import * as consultas from "./consultas.js";

const router = express.Router();

// Armazenamento temporário para testes
let clientes = [];
let proximoId = 1;

// Validação dos dados
function validarCliente(dados) {

  const cliente = {
    nome: String(dados.nome || "").trim(),

    cpf: String(dados.cpf || "")
      .replace(/\D/g, ""),

    telefone: String(dados.telefone || "")
      .replace(/\D/g, ""),

    email: String(dados.email || "")
      .trim()
      .toLowerCase(),

    endereco: String(dados.endereco || "")
      .trim() || null,

    cidade: String(dados.cidade || "").trim(),

    uf: String(dados.uf || "")
      .trim()
      .toUpperCase(),

    cep: String(dados.cep || "")
      .replace(/\D/g, "") || null,

    data_nascimento: String(
      dados.data_nascimento || ""
    )
  };

  if (
    !cliente.nome ||
    !cliente.cpf ||
    !cliente.telefone ||
    !cliente.email ||
    !cliente.cidade ||
    !cliente.uf ||
    !cliente.data_nascimento
  ) {
    throw new Error(
      "Preencha todos os campos obrigatórios."
    );
  }

  if (cliente.nome.length > 100) {
    throw new Error("Nome muito longo.");
  }

  if (!/^\d{11}$/.test(cliente.cpf)) {
    throw new Error("CPF deve possuir 11 números.");
  }

  if (!/^\d{10,11}$/.test(cliente.telefone)) {
    throw new Error("Telefone inválido.");
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.email) ||
    cliente.email.length > 100
  ) {
    throw new Error("E-mail inválido.");
  }

  if ((cliente.endereco || "").length > 150) {
    throw new Error("Endereço muito longo.");
  }

  if (cliente.cidade.length > 60) {
    throw new Error("Cidade muito longa.");
  }

  if (!/^[A-Z]{2}$/.test(cliente.uf)) {
    throw new Error("UF inválida.");
  }

  if (cliente.cep && !/^\d{8}$/.test(cliente.cep)) {
    throw new Error("CEP deve possuir 8 números.");
  }

  const nascimento = new Date(
    cliente.data_nascimento + "T00:00:00Z"
  );

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(cliente.data_nascimento) ||
    isNaN(nascimento.getTime()) ||
    nascimento.toISOString().slice(0, 10) !==
      cliente.data_nascimento ||
    cliente.data_nascimento < "1900-01-01" ||
    nascimento > new Date()
  ) {
    throw new Error("Data de nascimento inválida.");
  }

  return cliente;
}

// Tratamento de erros
function tratarErro(erro, res) {

  if ([2601, 2627].includes(erro.number)) {
    return res.status(409).json({
      erro: "CPF ou e-mail já cadastrado."
    });
  }

  if (erro.number === 547) {
    return res.status(409).json({
      erro: "Operação impedida por uma restrição do banco ou registro vinculado."
    });
  }

  if (erro.number === 50001) {
    return res.status(404).json({
      erro: "Cliente não encontrado."
    });
  }

  console.error(erro.code || erro.number || erro.message);

  return res.status(503).json({
    erro: "Não foi possível executar a operação no banco."
  });
}

// READ - Listar clientes
router.get("/", async (req, res) => {

  try {

    if (modoBanco) {

      const lista = await executar(
        consultas.listarClientes
      );

      return res.json(lista);
    }

    const lista = [...clientes].sort(
      (a, b) => a.nome.localeCompare(b.nome, "pt-BR")
    );

    res.json(lista);

  } catch (erro) {
    tratarErro(erro, res);
  }
});

// Validar identificador
router.param("id", (req, res, next, valor) => {

  const id = Number(valor);

  if (
    !/^\d+$/.test(valor) ||
    !Number.isInteger(id) ||
    id <= 0 ||
    id > 2147483647
  ) {
    return res.status(400).json({
      erro: "ID inválido."
    });
  }

  next();
});

// READ - Visualizar cliente
router.get("/:id", async (req, res) => {

  try {

    const id = Number(req.params.id);

    let cliente;

    if (modoBanco) {

      const resultado = await executar(
        consultas.visualizarCliente,
        { id_cliente: id }
      );

      cliente = resultado[0];

    } else {

      cliente = clientes.find(
        c => c.id_cliente === id
      );
    }

    if (!cliente) {
      return res.status(404).json({
        erro: "Cliente não encontrado."
      });
    }

    res.json(cliente);

  } catch (erro) {
    tratarErro(erro, res);
  }
});

// CREATE - Cadastrar cliente
router.post("/", async (req, res) => {

  let dados;

  try {
    dados = validarCliente(req.body || {});
  } catch (erro) {
    return res.status(400).json({
      erro: erro.message
    });
  }

  try {

    if (modoBanco) {

      const resultado = await executar(
        consultas.adicionarCliente,
        dados
      );

      return res.status(201).json({
        mensagem: "Cliente cadastrado com sucesso!",
        cliente: {
          id_cliente: resultado[0].id_cliente,
          ...dados
        }
      });
    }

    if (clientes.some(c => c.cpf === dados.cpf)) {
      return res.status(409).json({
        erro: "CPF já cadastrado."
      });
    }

    if (clientes.some(c => c.email === dados.email)) {
      return res.status(409).json({
        erro: "E-mail já cadastrado."
      });
    }

    const cliente = {
      id_cliente: proximoId++,
      ...dados
    };

    clientes.push(cliente);

    res.status(201).json({
      mensagem: "Cliente cadastrado com sucesso!",
      cliente
    });

  } catch (erro) {
    tratarErro(erro, res);
  }
});

// UPDATE - Editar cliente
router.put("/:id", async (req, res) => {

  const id = Number(req.params.id);

  let dados;

  try {
    dados = validarCliente(req.body || {});
  } catch (erro) {
    return res.status(400).json({
      erro: erro.message
    });
  }

  try {

    if (modoBanco) {

      await executar(
        consultas.atualizarCliente,
        {
          id_cliente: id,
          ...dados
        }
      );

      return res.json({
        mensagem: "Cliente atualizado com sucesso!"
      });
    }

    const indice = clientes.findIndex(
      c => c.id_cliente === id
    );

    if (indice === -1) {
      return res.status(404).json({
        erro: "Cliente não encontrado."
      });
    }

    const duplicado = clientes.some(
      c => c.id_cliente !== id &&
      (
        c.cpf === dados.cpf ||
        c.email === dados.email
      )
    );

    if (duplicado) {
      return res.status(409).json({
        erro: "CPF ou e-mail já cadastrado."
      });
    }

    clientes[indice] = {
      id_cliente: id,
      ...dados
    };

    res.json({
      mensagem: "Cliente atualizado com sucesso!",
      cliente: clientes[indice]
    });

  } catch (erro) {
    tratarErro(erro, res);
  }
});

// DELETE - Excluir cliente
router.delete("/:id", async (req, res) => {

  const id = Number(req.params.id);

  try {

    if (modoBanco) {

      await executar(
        consultas.excluirCliente,
        { id_cliente: id }
      );

      return res.json({
        mensagem: "Cliente excluído com sucesso!"
      });
    }

    const cliente = clientes.find(
      c => c.id_cliente === id
    );

    if (!cliente) {
      return res.status(404).json({
        erro: "Cliente não encontrado."
      });
    }

    clientes = clientes.filter(
      c => c.id_cliente !== id
    );

    res.json({
      mensagem: "Cliente excluído com sucesso!"
    });

  } catch (erro) {
    tratarErro(erro, res);
  }
});

export default router;