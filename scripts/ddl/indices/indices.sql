-- FK + trigger
DROP INDEX IF EXISTS idx_analise_id_sinistro ON analise_sinistro
GO

CREATE NONCLUSTERED INDEX idx_analise_id_sinistro
    ON analise_sinistro (id_sinistro)
    INCLUDE (resultado, valor_aprovado)
GO

-- Q5
DROP INDEX IF EXISTS idx_analise_resultado ON analise_sinistro
GO

CREATE NONCLUSTERED INDEX idx_analise_resultado
    ON analise_sinistro (resultado)
    INCLUDE (id_sinistro, valor_aprovado)
GO

-- FK + Q1
DROP INDEX IF EXISTS idx_celular_id_cliente ON celular
GO

CREATE NONCLUSTERED INDEX idx_celular_id_cliente
    ON celular (id_cliente)
GO

-- Ordenação e busca do CRUD por nome
DROP INDEX IF EXISTS idx_cliente_nome ON cliente
GO

CREATE NONCLUSTERED INDEX idx_cliente_nome
    ON cliente (nome)
GO

-- FK + Q1 + Q6
DROP INDEX IF EXISTS idx_contrato_id_celular ON contrato
GO

CREATE NONCLUSTERED INDEX idx_contrato_id_celular
    ON contrato (id_celular)
    INCLUDE (status)
GO

-- FK + Q1 + Q4
DROP INDEX IF EXISTS idx_contrato_id_cliente ON contrato
GO

CREATE NONCLUSTERED INDEX idx_contrato_id_cliente
    ON contrato (id_cliente)
GO

-- FK + Q1
DROP INDEX IF EXISTS idx_contrato_id_plano ON contrato
GO

CREATE NONCLUSTERED INDEX idx_contrato_id_plano
    ON contrato (id_plano)
GO

-- Q2
DROP INDEX IF EXISTS idx_contrato_vencimento_ativo ON contrato
GO

CREATE NONCLUSTERED INDEX idx_contrato_vencimento_ativo
    ON contrato (data_fim)
    INCLUDE (
        id_cliente,
        id_celular,
        id_plano,
        numero_apolice,
        status
    )
    WHERE status = 'ATIVO'
GO

-- Q3
DROP INDEX IF EXISTS idx_sinistro_valor_prejuizo ON sinistro
GO

CREATE NONCLUSTERED INDEX idx_sinistro_valor_prejuizo
    ON sinistro (valor_prejuizo)
    INCLUDE (
        id_contrato,
        id_tipo_sinistro,
        numero_protocolo,
        status
    )
GO

-- Q6
DROP INDEX IF EXISTS idx_pagamento_pago ON pagamento
GO

CREATE NONCLUSTERED INDEX idx_pagamento_pago
    ON pagamento (id_contrato)
    INCLUDE (valor, status)
    WHERE status = 'PAGO'
GO

-- Q6
DROP INDEX IF EXISTS idx_pagamento_pendente ON pagamento
GO

CREATE NONCLUSTERED INDEX idx_pagamento_pendente
    ON pagamento (id_contrato)
    INCLUDE (
        data_vencimento,
        valor,
        forma_pagamento,
        status
    )
    WHERE status = 'PENDENTE'
GO