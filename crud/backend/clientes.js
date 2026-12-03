import express from "express";

import {
  modoBanco,
  executar
} from "./database.js";

import * as consultas from "./consultas.js";

const router = express.Router();

let clientes = [];
let proximoId = 1;

function cpfValido(cpf) {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  for (const k of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < k; i++) soma += Number(cpf[i]) * (k + 1 - i);
    if (((soma * 10) % 11) % 10 !== Number(cpf[k])) return false;
  }
  return true;
}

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

    data_nascimento: String(
      dados.data_nascimento || ""
    ).slice(0, 10)
  };

  if (
    !cliente.nome ||
    !cliente.cpf ||
    !cliente.telefone ||
    !cliente.email ||
    !cliente.data_nascimento
  ) {
    throw new Error(
      "Preencha todos os campos obrigatórios."
    );
  }

  if (cliente.nome.length > 100) {
    throw new Error("Nome muito longo.");
  }

  if (!cpfValido(cliente.cpf)) {
    throw new Error("CPF inválido.");
  }

  if (!/^\d{10,15}$/.test(cliente.telefone)) {
    throw new Error("Telefone inválido (DDD + número).");
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.email) ||
    cliente.email.length > 150
  ) {
    throw new Error("E-mail inválido.");
  }

  if ((cliente.endereco || "").length > 150) {
    throw new Error("Endereço muito longo.");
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

function tratarErro(erro, res) {

  if ([2601, 2627].includes(erro.number)) {
    return res.status(409).json({
      erro: "CPF ou e-mail já cadastrado."
    });
  }

  if (erro.number === 547) {
    return res.status(409).json({
      erro: /REFERENCE|FOREIGN KEY/i.test(erro.message)
        ? "Este cliente possui celular, contrato ou reclamação vinculados e não pode ser excluído."
        : "Os dados não passaram nas regras do banco (CHECK)."
    });
  }

  if (erro.number === 50001) {
    return res.status(404).json({
      erro: "Cliente não encontrado."
    });
  }

  console.error("ERRO SQL:", erro.number, erro.code, erro.message);

  return res.status(503).json({
    erro: "Não foi possível executar a operação no banco."
  });
}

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