import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, ".env") });

export function isModoBanco() {
  return process.env.DB_MODE === "sqlserver";
}

export const modoBanco = isModoBanco();

let pool;

const DRIVERS_ODBC = [
  "ODBC Driver 18 for SQL Server",
  "ODBC Driver 17 for SQL Server",
  "SQL Server"
];

async function conectarWindows(sql) {
  const sim = (v) => (v ? "Yes" : "No");
  let ultimoErro;

  for (const driver of DRIVERS_ODBC) {
    const connectionString =
      `Driver={${driver}};` +
      `Server=${process.env.DB_SERVER};` +
      `Database=${process.env.DB_DATABASE};` +
      `Trusted_Connection=Yes;` +
      `Encrypt=${sim(process.env.DB_ENCRYPT !== "false")};` +
      `TrustServerCertificate=${sim(process.env.DB_TRUST_CERT === "true")};`;

    try {
      const conexao = await new sql.ConnectionPool({ connectionString }).connect();
      console.log(`Conectado ao SQL Server (Windows) usando o driver: ${driver}`);
      return conexao;
    } catch (erro) {
      ultimoErro = erro;
      console.error(`Driver "${driver}" falhou: ${erro.message}`);
    }
  }

  throw ultimoErro;
}

export async function conectarBanco() {
  if (!pool) {
    const usarWindowsAuth = process.env.DB_TRUSTED_CONNECTION === "true";

    const { default: sql } = usarWindowsAuth
      ? await import("mssql/msnodesqlv8.js")
      : await import("mssql");

    pool = (
      usarWindowsAuth
        ? conectarWindows(sql)
        : new sql.ConnectionPool({
            server: process.env.DB_SERVER,
            database: process.env.DB_DATABASE,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            port: Number(process.env.DB_PORT || 1433),
            options: {
              encrypt: process.env.DB_ENCRYPT !== "false",
              trustServerCertificate: process.env.DB_TRUST_CERT === "true"
            }
          }).connect()
    ).catch((erro) => {
      pool = null;
      throw erro;
    });
  }

  return pool;
}

export async function executar(query, dados = {}) {
  const usarWindowsAuth = process.env.DB_TRUSTED_CONNECTION === "true";

  const { default: sql } = usarWindowsAuth
    ? await import("mssql/msnodesqlv8.js")
    : await import("mssql");

  const conexao = await conectarBanco();
  const request = conexao.request();

   const tipos = {
    id_cliente: sql.Int,
    nome: sql.VarChar(100),
    cpf: sql.VarChar(11),
    telefone: sql.VarChar(15),
    email: sql.VarChar(150),
    endereco: sql.VarChar(150),
    // 'AAAA-MM-DD' converte para date sem risco de fuso horário
    data_nascimento: sql.VarChar(10)
  };

  for (const [chave, valor] of Object.entries(dados)) {
    if (!tipos[chave]) continue; // ignora campos que não existem na tabela
    request.input(chave, tipos[chave], valor);
  }

  const resultado = await request.query(query);
  return resultado.recordset;
}