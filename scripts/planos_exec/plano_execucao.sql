-- PLANO DE EXECUÇÃO REAL - SeguraCel (slide 11 da apresentação)
--
-- COMO USAR NO SSMS:
-- 1. Rode antes, na ordem, todos os scripts do README (drop, tabelas, função,
--    procedure, trigger, índices e popula_tabelas).
-- 2. Abra este arquivo no SSMS, com o banco do projeto selecionado.
-- 3. Ative "Include Actual Execution Plan": Ctrl+M (ou o ícone na barra de ferramentas).
-- 4. Execute tudo (F5).
-- 5. Abra a aba "Execution plan", ao lado de "Results" e "Messages". Aparece um plano
--    para cada consulta.
-- 6. Tire o print de cada plano. Passe o mouse sobre o operador principal (Index Seek
--    ou Index Scan) para ver índice, predicados e custo, que são os itens do slide 11.
-- 7. Na aba "Messages" aparecem as leituras (STATISTICS IO) e o tempo (STATISTICS TIME)
--    de cada consulta.
--
-- A Pergunta 6 roda dentro de BEGIN TRAN ... ROLLBACK: o plano é gerado,
-- mas o contrato de teste NÃO fica gravado no banco. Dá para rodar quantas vezes quiser.
-- Se o select.sql já tiver sido rodado hoje, a Pergunta 6 dá o erro 50005 (o celular 50
-- já tem contrato). Nesse caso, recrie o banco (passo 1) antes de rodar este arquivo.

SET STATISTICS IO ON;
SET STATISTICS TIME ON;
GO

-- Pergunta 1: Quais clientes possuem celulares segurados e qual plano de seguro foi contratado?
-- Recurso: JOIN

SELECT
    c.id_cliente,
    c.nome AS cliente,
    cel.marca,
    cel.modelo,
    ps.nome_plano,
    ps.valor_mensal,
    ct.numero_apolice,
    ct.status
FROM cliente AS c
INNER JOIN celular AS cel
    ON cel.id_cliente = c.id_cliente
INNER JOIN contrato AS ct
    ON ct.id_cliente = c.id_cliente
    AND ct.id_celular = cel.id_celular
INNER JOIN plano_seguro AS ps
    ON ps.id_plano = ct.id_plano
WHERE ct.status = 'ATIVO'
ORDER BY c.nome;
GO

-- Pergunta 2: Quais contratos ativos estão próximos do vencimento?
-- Recurso: CTE

WITH contratos_proximos_vencimento AS (
    SELECT
        ct.id_contrato,
        ct.numero_apolice,
        c.nome AS cliente,
        ps.nome_plano,
        ct.data_inicio,
        ct.data_fim,
        DATEDIFF(DAY, GETDATE(), ct.data_fim) AS dias_para_vencer
    FROM contrato AS ct
    INNER JOIN cliente AS c
        ON c.id_cliente = ct.id_cliente
    INNER JOIN plano_seguro AS ps
        ON ps.id_plano = ct.id_plano
    WHERE ct.status = 'ATIVO'
)
SELECT
    id_contrato,
    numero_apolice,
    cliente,
    nome_plano,
    data_inicio,
    data_fim,
    dias_para_vencer
FROM contratos_proximos_vencimento
WHERE dias_para_vencer BETWEEN 0 AND 30
ORDER BY dias_para_vencer;
GO

-- Pergunta 3: Quais sinistros possuem prejuízo acima da média dos prejuízos registrados?
-- Recurso: SUBCONSULTA

SELECT
    c.id_cliente,
    c.nome AS cliente,
    s.numero_protocolo,
    ts.nome AS tipo_sinistro,
    s.valor_prejuizo,
    s.status
FROM cliente AS c
INNER JOIN contrato AS ct
    ON ct.id_cliente = c.id_cliente
INNER JOIN sinistro AS s
    ON s.id_contrato = ct.id_contrato
INNER JOIN tipo_sinistro AS ts
    ON ts.id_tipo_sinistro = s.id_tipo_sinistro
WHERE s.valor_prejuizo > (
    SELECT AVG(valor_prejuizo)
    FROM sinistro
)
ORDER BY s.valor_prejuizo DESC;
GO

-- Pergunta 4: Qual é o ranking dos clientes que possuem mais contratos de seguro?
-- Recurso: FUNÇÃO DE JANELA

SELECT
    id_cliente,
    cliente,
    quantidade_contratos,
    RANK() OVER (
        ORDER BY quantidade_contratos DESC
    ) AS ranking
FROM (
    SELECT
        c.id_cliente,
        c.nome AS cliente,
        COUNT(ct.id_contrato) AS quantidade_contratos
    FROM cliente AS c
    INNER JOIN contrato AS ct
        ON ct.id_cliente = c.id_cliente
    GROUP BY
        c.id_cliente,
        c.nome
) AS clientes_contratos
ORDER BY ranking;
GO

-- Pergunta 5: Qual é o valor da indenização calculada para cada sinistro aprovado?
-- Recurso: FUNCTION

SELECT
    s.numero_protocolo,
    c.nome AS cliente,
    ts.nome AS tipo_sinistro,
    s.valor_prejuizo,
    dbo.fn_calcula_indenizacao(s.id_sinistro) AS valor_indenizacao
FROM sinistro AS s
INNER JOIN contrato AS ct
    ON ct.id_contrato = s.id_contrato
INNER JOIN cliente AS c
    ON c.id_cliente = ct.id_cliente
INNER JOIN tipo_sinistro AS ts
    ON ts.id_tipo_sinistro = s.id_tipo_sinistro
INNER JOIN analise_sinistro AS a
    ON a.id_sinistro = s.id_sinistro
WHERE a.resultado = 'APROVADO'
ORDER BY valor_indenizacao DESC;
GO

-- Pergunta 6: Como é realizada a contratação de um novo seguro e quais pagamentos são gerados?
-- Recurso: STORED PROCEDURE

BEGIN TRAN;

DECLARE @novo_contrato INT;

EXEC pr_contratar_seguro
     @id_celular = 50,
     @id_plano = 2,
     @forma_pagamento = 'PIX',
     @qt_meses = 12,
     @id_contrato = @novo_contrato OUTPUT;

SELECT
    ct.id_contrato,
    ct.numero_apolice,
    ct.id_cliente,
    ct.id_celular,
    ct.id_plano,
    ct.data_inicio,
    ct.data_fim,
    ct.status
FROM contrato AS ct
WHERE ct.id_contrato = @novo_contrato;

SELECT
    p.id_pagamento,
    p.id_contrato,
    p.data_vencimento,
    p.valor,
    p.forma_pagamento,
    p.status
FROM pagamento AS p
WHERE p.id_contrato = @novo_contrato
ORDER BY p.data_vencimento;

ROLLBACK TRAN;  -- desfaz o contrato de teste
GO

SET STATISTICS IO OFF;
SET STATISTICS TIME OFF;
GO
