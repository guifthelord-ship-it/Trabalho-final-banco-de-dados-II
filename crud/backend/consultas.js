const consultaBase = `
  SELECT
    c.id_cliente,
    c.nome,
    c.telefone,
    c.email,
    c.endereco,
    c.cidade,
    c.uf,
    c.cep,
    pf.cpf,
    pf.data_nascimento,
    c.data_cadastro
  FROM dbo.cliente c
  INNER JOIN dbo.cliente_pf pf
    ON c.id_cliente = pf.id_cliente
  WHERE c.tipo_pessoa = 'F'
`;

// READ - Listar clientes
export const listarClientes = `
  ${consultaBase}
  ORDER BY c.nome;
`;

// READ - Visualizar cliente
export const visualizarCliente = `
  ${consultaBase}
  AND c.id_cliente = @id_cliente;
`;

// CREATE - Cadastrar cliente
export const adicionarCliente = `
  SET XACT_ABORT ON;

  BEGIN TRY
    BEGIN TRANSACTION;

    INSERT INTO dbo.cliente (
      tipo_pessoa,
      nome,
      telefone,
      email,
      endereco,
      cidade,
      uf,
      cep
    )
    VALUES (
      'F',
      @nome,
      @telefone,
      @email,
      @endereco,
      @cidade,
      @uf,
      @cep
    );

    DECLARE @novo_id INT = SCOPE_IDENTITY();

    INSERT INTO dbo.cliente_pf (
      id_cliente,
      cpf,
      data_nascimento
    )
    VALUES (
      @novo_id,
      @cpf,
      @data_nascimento
    );

    COMMIT TRANSACTION;

    SELECT @novo_id AS id_cliente;

  END TRY
  BEGIN CATCH
    IF @@TRANCOUNT > 0
      ROLLBACK TRANSACTION;
    THROW;
  END CATCH;
`;

// UPDATE - Editar cliente
export const atualizarCliente = `
  SET XACT_ABORT ON;

  BEGIN TRY
    BEGIN TRANSACTION;

    UPDATE dbo.cliente
    SET
      nome = @nome,
      telefone = @telefone,
      email = @email,
      endereco = @endereco,
      cidade = @cidade,
      uf = @uf,
      cep = @cep
    WHERE id_cliente = @id_cliente
      AND tipo_pessoa = 'F';

    IF @@ROWCOUNT = 0
      THROW 50001, 'Cliente não encontrado.', 1;

    UPDATE dbo.cliente_pf
    SET
      cpf = @cpf,
      data_nascimento = @data_nascimento
    WHERE id_cliente = @id_cliente;

    IF @@ROWCOUNT = 0
      THROW 50001, 'Cliente não encontrado.', 1;

    COMMIT TRANSACTION;

  END TRY
  BEGIN CATCH
    IF @@TRANCOUNT > 0
      ROLLBACK TRANSACTION;
    THROW;
  END CATCH;
`;

// DELETE - Excluir cliente
export const excluirCliente = `
  SET XACT_ABORT ON;

  BEGIN TRY
    BEGIN TRANSACTION;

    DELETE pf
    FROM dbo.cliente_pf pf
    INNER JOIN dbo.cliente c
      ON c.id_cliente = pf.id_cliente
    WHERE c.tipo_pessoa = 'F'
      AND c.id_cliente = @id_cliente;

    IF @@ROWCOUNT = 0
      THROW 50001, 'Cliente não encontrado.', 1;

    DELETE FROM dbo.cliente
    WHERE id_cliente = @id_cliente
      AND tipo_pessoa = 'F';

    COMMIT TRANSACTION;

  END TRY
  BEGIN CATCH
    IF @@TRANCOUNT > 0
      ROLLBACK TRANSACTION;
    THROW;
  END CATCH;
`;