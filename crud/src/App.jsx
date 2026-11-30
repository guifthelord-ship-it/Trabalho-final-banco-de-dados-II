import React, { useState, useEffect } from "react";
import "./style.css";

const API = "http://127.0.0.1:3001/api/clientes";

const formularioVazio = {
  nome: "",
  cpf: "",
  telefone: "",
  email: "",
  endereco: "",
  cidade: "",
  uf: "",
  cep: "",
  data_nascimento: ""
};

const campos = [
  ["nome", "Nome completo", "text", 100],
  ["cpf", "CPF", "text", 14],
  ["telefone", "Telefone", "text", 15],
  ["email", "E-mail", "email", 100],
  ["endereco", "Endereço completo", "text", 150],
  ["cidade", "Cidade", "text", 60],
  ["uf", "UF", "text", 2],
  ["cep", "CEP", "text", 9],
  ["data_nascimento", "Data de nascimento", "date"]
];

// Formatar CPF
function formatarCPF(valor) {
  return String(valor || "")
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

// Formatar telefone
function formatarTelefone(valor) {

  return String(valor || "")
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{4,5})(\d{4})$/, "$1-$2");
}

// Formatar CEP
function formatarCEP(valor) {

  return String(valor || "")
    .replace(/\D/g, "")
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, "$1-$2");
}

// Formatar data
function formatarData(valor) {

  if (!valor) return "Não informado";

  return valor
    .slice(0, 10)
    .split("-")
    .reverse()
    .join("/");
}

export default function App() {

  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState(formularioVazio);
  const [tela, setTela] = useState("lista");
  const [busca, setBusca] = useState("");
  const [selecionado, setSelecionado] = useState(null);
  const [remover, setRemover] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [erroConexao, setErroConexao] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [ambiente, setAmbiente] = useState("Verificando");
  const [banco, setBanco] = useState("Não verificado");

  // READ - Listar clientes
  async function carregarClientes() {

    try {

      setCarregando(true);

      const resposta = await fetch(API);

      if (!resposta.ok) {
        throw new Error("Erro ao consultar clientes.");
      }

      const dados = await resposta.json();

      setClientes(dados);
      setErroConexao("");

    } catch {

      setErroConexao(
        "Não foi possível consultar a API. Verifique o backend e o banco."
      );

    } finally {
      setCarregando(false);
    }
  }

  // Verificar ambiente
  async function verificarAmbiente() {

    try {

      const resposta = await fetch(
        "http://127.0.0.1:3001/api/status"
      );

      if (!resposta.ok) {
        throw new Error();
      }

      const dados = await resposta.json();

      setAmbiente(dados.modo);
      setBanco(dados.banco);

    } catch {

      setAmbiente("Indisponível");
      setBanco("API não conectada");
    }
  }

  useEffect(() => {
    carregarClientes();
    verificarAmbiente();
  }, []);

  // Abrir formulário
  function abrirFormulario(cliente = null) {

    setErro("");
    setMensagem("");

    if (cliente) {

      setForm({
        ...cliente,
        nome: cliente.nome || "",
        cpf: formatarCPF(cliente.cpf),
        telefone: formatarTelefone(cliente.telefone),
        email: cliente.email || "",
        endereco: cliente.endereco || "",
        cidade: cliente.cidade || "",
        uf: cliente.uf || "",
        cep: formatarCEP(cliente.cep),
        data_nascimento:
          cliente.data_nascimento?.slice(0, 10) || ""
      });

      setTela("editar");

    } else {

      setForm({ ...formularioVazio });
      setTela("novo");
    }
  }

  // Alterar campos
  function alterarCampo(campo, valor) {

    if (campo === "cpf") {
      valor = formatarCPF(valor);
    }

    if (campo === "telefone") {
      valor = formatarTelefone(valor);
    }

    if (campo === "cep") {
      valor = formatarCEP(valor);
    }

    if (campo === "uf") {
      valor = valor.toUpperCase();
    }

    setForm(anterior => ({
      ...anterior,
      [campo]: valor
    }));
  }

  // CREATE e UPDATE
  async function salvarCliente(evento) {

    evento.preventDefault();

    setErro("");
    setSalvando(true);

    try {

      const editando = tela === "editar";

      const url = editando
        ? `${API}/${form.id_cliente}`
        : API;

      const resposta = await fetch(url, {

        method: editando ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify(form)
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro);
      }

      await carregarClientes();

      setMensagem(dados.mensagem);
      setBusca("");
      setTela("lista");

    } catch (erro) {

      setErro(erro.message);

    } finally {

      setSalvando(false);
    }
  }

  // READ - Visualizar cliente
  async function visualizarCliente(cliente) {

    setErro("");
    setMensagem("");

    try {

      const resposta = await fetch(
        `${API}/${cliente.id_cliente}`
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro);
      }

      setSelecionado(dados);
      setTela("visualizar");

    } catch (erro) {

      setErro(erro.message);
    }
  }

  // DELETE - Excluir cliente
  async function excluirCliente() {

    setErro("");
    setSalvando(true);

    try {

      const resposta = await fetch(
        `${API}/${remover.id_cliente}`,
        {
          method: "DELETE"
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro);
      }

      await carregarClientes();

      setRemover(null);
      setTela("lista");
      setMensagem(dados.mensagem);

    } catch (erro) {

      setErro(erro.message);

    } finally {

      setSalvando(false);
    }
  }

  // Pesquisa por nome, CPF ou e-mail
  const lista = clientes.filter(cliente => {

    const termo = busca.trim().toLowerCase();

    const cpfBusca = termo.replace(/\D/g, "");

    return (
      String(cliente.nome || "")
        .toLowerCase()
        .includes(termo) ||

      String(cliente.email || "")
        .toLowerCase()
        .includes(termo) ||

      (
        cpfBusca !== "" &&
        String(cliente.cpf || "")
          .replace(/\D/g, "")
          .includes(cpfBusca)
      )
    );
  });

  function voltar() {

    setErro("");
    setTela("lista");
  }

  return (
    <>

      <header className="cabecalho">

        <div className="marca">

          <h2>SeguraCel</h2>

          <span>
            Sistema de seguro para celulares
          </span>

        </div>

      </header>

      <main className="container">

        {erroConexao && (

          <div className="erro">

            {erroConexao}

            <button onClick={() => {
              carregarClientes();
              verificarAmbiente();
            }}>
              Tentar novamente
            </button>

          </div>

        )}

        {mensagem && (

          <div className="sucesso">

            {mensagem}

            <button onClick={() => setMensagem("")}>
              ×
            </button>

          </div>

        )}

        {/* TELA DE LISTAGEM */}

        {tela === "lista" && (

          <>

            <div className="titulo-pagina">

              <div>

                <small>GESTÃO DE CLIENTES</small>

                <h1>Clientes</h1>

                <p>
                  Gerencie os clientes do SeguraCel.
                </p>

              </div>

              <button onClick={() => abrirFormulario()}>
                + Adicionar cliente
              </button>

            </div>

            <div className="indicadores">

              <div className="indicador">

                <span>Total de clientes</span>

                <strong>{clientes.length}</strong>

                <small>
                  {clientes.length} registro(s) cadastrado(s)
                </small>

              </div>

              <div className="indicador">

                <span>Ambiente</span>

                <strong>{ambiente}</strong>

                <small>{banco}</small>

              </div>

            </div>

            <section className="painel">

              <h2>Clientes cadastrados</h2>

              <input
                className="pesquisa"
                placeholder="Pesquisar nome, CPF ou e-mail..."
                value={busca}
                onChange={e => setBusca(e.target.value)}
              />

              {erro && (
                <p className="erro">{erro}</p>
              )}

              <p className="quantidade">
                {lista.length} cliente(s) encontrado(s)
              </p>

              {carregando && (
                <p>Carregando clientes...</p>
              )}

              <div className="lista-clientes">

                {lista.map(cliente => (

                  <article
                    className="cliente-card"
                    key={cliente.id_cliente}
                  >

                    <div className="cliente-info">

                      <div className="avatar">

                        {(cliente.nome || "?")
                          .charAt(0)
                          .toUpperCase()}

                      </div>

                      <div>

                        <h3>{cliente.nome}</h3>

                        <p>ID: {cliente.id_cliente}</p>

                        <p>
                          CPF: {formatarCPF(cliente.cpf)}
                        </p>

                        <p>{cliente.email}</p>

                        <p>
                          {formatarTelefone(cliente.telefone)}
                        </p>

                      </div>

                    </div>

                    <div className="acoes">

                      <button
                        className="visualizar"
                        onClick={() =>
                          visualizarCliente(cliente)
                        }
                      >
                        Visualizar
                      </button>

                      <button
                        className="editar"
                        onClick={() =>
                          abrirFormulario(cliente)
                        }
                      >
                        Editar
                      </button>

                      <button
                        className="excluir"
                        onClick={() => {
                          setErro("");
                          setRemover(cliente);
                        }}
                      >
                        Excluir
                      </button>

                    </div>

                  </article>

                ))}

                {!carregando &&
                  !erroConexao &&
                  lista.length === 0 && (

                    <div className="vazio">
                      Nenhum cliente encontrado.
                    </div>

                )}

              </div>

            </section>

          </>

        )}

        {/* TELA DE CADASTRO E EDIÇÃO */}

        {(tela === "novo" || tela === "editar") && (

          <section className="painel">

            <button
              className="voltar"
              onClick={voltar}
              disabled={salvando}
            >
              ← Voltar para clientes
            </button>

            <h1>

              {tela === "editar"
                ? "Editar cliente"
                : "Cadastrar cliente"}

            </h1>

            <p>Preencha os dados do cliente.</p>

            <form onSubmit={salvarCliente}>

              <div className="campos">

                {campos.map(
                  ([campo, label, tipo, max]) => {

                    const obrigatorio =
                      !["endereco", "cep"].includes(campo);

                    return (

                      <label key={campo}>

                        {label}
                        {obrigatorio ? " *" : " (opcional)"}

                        <input
                          type={tipo}
                          maxLength={max}
                          required={obrigatorio}
                          disabled={salvando}
                          min={
                            tipo === "date"
                              ? "1900-01-01"
                              : undefined
                          }
                          value={form[campo] || ""}
                          onChange={e =>
                            alterarCampo(
                              campo,
                              e.target.value
                            )
                          }
                        />

                      </label>

                    );
                  }
                )}

              </div>

              {erro && (
                <p className="erro">{erro}</p>
              )}

              <div className="acoes formulario-acoes">

                <button
                  type="button"
                  className="secundario"
                  onClick={voltar}
                  disabled={salvando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={salvando}
                >

                  {salvando
                    ? "Salvando..."
                    : "Salvar cliente"}

                </button>

              </div>

            </form>

          </section>

        )}

        {/* TELA DE VISUALIZAÇÃO */}

        {tela === "visualizar" && selecionado && (

          <section className="painel">

            <button
              className="voltar"
              onClick={voltar}
            >
              ← Voltar para clientes
            </button>

            <h1>Dados do cliente</h1>

            <p>Informações completas do cadastro.</p>

            <div className="detalhes">

              {[

                ["ID", selecionado.id_cliente],

                ["Nome completo", selecionado.nome],

                ["CPF", formatarCPF(selecionado.cpf)],

                ["Telefone",
                  formatarTelefone(selecionado.telefone)],

                ["E-mail", selecionado.email],

                ["Endereço", selecionado.endereco],

                ["Cidade", selecionado.cidade],

                ["UF", selecionado.uf],

                ["CEP", formatarCEP(selecionado.cep)],

                ["Data de nascimento",
                  formatarData(selecionado.data_nascimento)]

              ].map(([label, valor]) => (

                <div className="detalhe" key={label}>

                  <span>{label}</span>

                  <strong>
                    {valor || "Não informado"}
                  </strong>

                </div>

              ))}

            </div>

            <div className="acoes formulario-acoes">

              <button
                className="editar"
                onClick={() =>
                  abrirFormulario(selecionado)
                }
              >
                Editar cliente
              </button>

              <button
                className="excluir"
                onClick={() => {
                  setErro("");
                  setRemover(selecionado);
                }}
              >
                Excluir cliente
              </button>

            </div>

          </section>

        )}

      </main>

      {/* CONFIRMAÇÃO DE EXCLUSÃO */}

      {remover && (

        <div className="overlay">

          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-exclusao"
          >

            <div className="alerta-icone">!</div>

            <h2 id="titulo-exclusao">
              Excluir cliente?
            </h2>

            <p>
              Deseja realmente excluir
              <strong> {remover.nome}</strong>?
            </p>

            <p>
              Esta ação não poderá ser desfeita.
            </p>

            {erro && (
              <p className="erro">{erro}</p>
            )}

            <div className="acoes">

              <button
                className="secundario"
                disabled={salvando}
                onClick={() => {
                  setRemover(null);
                  setErro("");
                }}
              >
                Cancelar
              </button>

              <button
                className="excluir"
                disabled={salvando}
                onClick={excluirCliente}
              >

                {salvando
                  ? "Excluindo..."
                  : "Confirmar exclusão"}

              </button>

            </div>

          </section>

        </div>

      )}

      <footer>
        SeguraCel © 2026 — Banco de Dados II
      </footer>

    </>
  );
}