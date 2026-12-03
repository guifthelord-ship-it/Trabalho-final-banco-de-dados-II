// Consultas da tabela cliente (modelo do grupo: 13 tabelas)
// Colunas: id_cliente, nome, cpf, telefone, email, endereco, data_nascimento

const consultaBase = `
  SELECT
    c.id_cliente,
    c.nome,
    c.cpf,
    c.telefone,
    c.email,
    c.endereco,
    CONVERT(char(10), c.data_nascimento, 23) AS data_nascimento
  FROM dbo.cliente c
`;

// READ - Listar clientes
export const listarClientes = `
  ${consultaBase}
  ORDER BY c.nome;
`;

// READ - Visualizar cliente
export const visualizarCliente = `
  ${consultaBase}
  WHERE c.id_cliente = @id_cliente;
`;

// CREATE - Cadastrar cliente
export const adicionarCliente = `
  INSERT INTO dbo.cliente (nome, cpf, telefone, email, endereco, data_nascimento)
  OUTPUT inserted.id_cliente
  VALUES (@nome, @cpf, @telefone, @email, @endereco, @data_nascimento);
`;

// UPDATE - Editar cliente
export const atualizarCliente = `
  UPDATE dbo.cliente
     SET nome            = @nome,
         cpf             = @cpf,
         telefone        = @telefone,
         email           = @email,
         endereco        = @endereco,
         data_nascimento = @data_nascimento
   WHERE id_cliente = @id_cliente;

  IF @@ROWCOUNT = 0
    THROW 50001, 'Cliente não encontrado.', 1;
`;

export const excluirCliente = `
  DELETE FROM dbo.cliente
   WHERE id_cliente = @id_cliente;

  IF @@ROWCOUNT = 0
    THROW 50001, 'Cliente não encontrado.', 1;
`;