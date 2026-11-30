import "dotenv/config";

export const modoBanco =
  process.env.DB_MODE === "sqlserver";

let pool;

// Conectar ao SQL Server
export async function conectarBanco() {

  if (!pool) {

    const { default: sql } = await import("mssql");

    const config = {
      server: process.env.DB_SERVER,
      database: process.env.DB_DATABASE,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,

      port: Number(process.env.DB_PORT || 1433),

      options: {
        encrypt: process.env.DB_ENCRYPT !== "false",

        trustServerCertificate:
          process.env.DB_TRUST_CERT === "true"
      }
    };

    pool = new sql.ConnectionPool(config)
      .connect()
      .catch(erro => {
        pool = null;
        throw erro;
      });
  }

  return pool;
}

// Executar consultas parametrizadas
export async function executar(query, dados = {}) {

  const { default: sql } = await import("mssql");

  const conexao = await conectarBanco();

  const request = conexao.request();

  const tipos = {
    id_cliente: sql.Int,
    nome: sql.VarChar(100),
    telefone: sql.VarChar(11),
    email: sql.VarChar(100),
    endereco: sql.VarChar(150),
    cidade: sql.VarChar(60),
    uf: sql.Char(2),
    cep: sql.Char(8),
    cpf: sql.Char(11),
    data_nascimento: sql.Date
  };

  for (const [chave, valor] of Object.entries(dados)) {

    request.input(
      chave,
      tipos[chave],

      chave === "data_nascimento"
        ? new Date(valor + "T00:00:00Z")
        : valor
    );
  }

  const resultado = await request.query(query);

  return resultado.recordset;
}