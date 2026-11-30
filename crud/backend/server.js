import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import {
  modoBanco,
  conectarBanco
} from "./database.js";

import clientes from "./clientes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Rotas dos clientes
app.use("/api/clientes", clientes);

// Verificar funcionamento da API
app.get("/api/status", async (req, res) => {

  let banco = "Memória temporária";

  if (modoBanco) {

    try {
      await conectarBanco();
      banco = "Conectado";

    } catch {
      banco = "Indisponível";
    }
  }

  res.json({
    sistema: "SeguraCel",
    api: "Funcionando",
    modo: modoBanco ? "SQL Server" : "Teste",
    banco
  });
});

const PORT = Number(process.env.PORT || 3001);

app.listen(PORT, "127.0.0.1", () => {

  console.log("==============================");
  console.log("Servidor SeguraCel iniciado!");
  console.log(`http://127.0.0.1:${PORT}`);

  console.log(
    modoBanco
      ? "Modo SQL Server"
      : "Modo de teste - sem banco"
  );

  console.log("==============================");
});