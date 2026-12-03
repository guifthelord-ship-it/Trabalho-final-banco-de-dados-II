-- contrata o seguro de um celular: cria o contrato (apólice) e gera todas as mensalidades em uma única transação. Se qualquer passo falhar, nada é gravado.
-- validações:
-- quantidade de meses entre 1 e 24 e forma de pagamento válida
-- celular e plano precisam existir (o cliente do contrato é buscado no celular)
-- o celular não pode ter outro contrato ATIVO ou SUSPENSO no mesmo período
-- número da apólice: APL-AAAAMMDD-<id do celular com 6 dígitos> (ex.: APL-20261120-000050)
-- mensalidades: uma por mês, a partir da data de início, no valor mensal do plano.

CREATE OR ALTER PROCEDURE pr_contratar_seguro
    @id_celular      INT,
    @id_plano        INT,
    @forma_pagamento VARCHAR(30),
    @data_inicio     DATE = NULL,
    @qt_meses        TINYINT = 12,
    @id_contrato     INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @valor_mensal DECIMAL(10,2),
            @id_cliente INT,
            @data_fim DATE,
            @numero_apolice VARCHAR(30),
            @n TINYINT = 1;

    SET @data_inicio = ISNULL(@data_inicio, CAST(GETDATE() AS DATE));
    SET @id_contrato = NULL;

    IF @qt_meses IS NULL OR @qt_meses NOT BETWEEN 1 AND 24
        THROW 50001, 'A quantidade de meses deve estar entre 1 e 24.', 1;

    IF @forma_pagamento IS NULL OR @forma_pagamento NOT IN ('BOLETO','CARTAO','PIX','DEBITO')
        THROW 50002, 'Forma de pagamento inválida (use BOLETO, CARTAO, PIX ou DEBITO).', 1;

    SELECT @id_cliente = id_cliente
    FROM celular
    WHERE id_celular = @id_celular;

    IF @id_cliente IS NULL
        THROW 50003, 'Celular não encontrado.', 1;

    SELECT @valor_mensal = valor_mensal
    FROM plano_seguro
    WHERE id_plano = @id_plano;

    IF @valor_mensal IS NULL
        THROW 50004, 'Plano de seguro não encontrado.', 1;

    SET @data_fim = DATEADD(MONTH, @qt_meses, @data_inicio);

    IF EXISTS (
        SELECT 1
        FROM contrato
        WHERE id_celular = @id_celular
          AND status IN ('ATIVO','SUSPENSO')
          AND data_inicio < @data_fim
          AND data_fim > @data_inicio
    )
        THROW 50005, 'Este celular já possui contrato vigente no período.', 1;

    SET @numero_apolice = 'APL-' + CONVERT(CHAR(8), @data_inicio, 112) + '-'
                        + RIGHT('000000' + CAST(@id_celular AS VARCHAR(10)), 6);

    BEGIN TRANSACTION;

    INSERT INTO contrato (
        id_cliente,
        id_celular,
        id_plano,
        numero_apolice,
        data_inicio,
        data_fim,
        status
    )
    VALUES (
        @id_cliente,
        @id_celular,
        @id_plano,
        @numero_apolice,
        @data_inicio,
        @data_fim,
        'ATIVO'
    );

    SET @id_contrato = CONVERT(INT, SCOPE_IDENTITY());

    WHILE @n <= @qt_meses
    BEGIN
        INSERT INTO pagamento (
            id_contrato,
            data_vencimento,
            valor,
            forma_pagamento,
            status
        )
        VALUES (
            @id_contrato,
            DATEADD(MONTH, @n - 1, @data_inicio),
            @valor_mensal,
            @forma_pagamento,
            'PENDENTE'
        );

        SET @n += 1;
    END;

    COMMIT TRANSACTION;
END;
GO
