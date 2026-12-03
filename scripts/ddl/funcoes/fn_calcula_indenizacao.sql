-- a função calcula quanto a seguradora deve indenizar em um sinistro, seguindo as regras do plano contratado:
-- a data da ocorrência precisa estar dentro da vigência do contrato (senão retorna 0,00)
-- o teto da indenização é o percentual do aparelho coberto pelo plano: celular.valor_aparelho x plano_seguro.percentual_cobertura / 100
-- a indenização é o MENOR valor entre o prejuízo declarado (sinistro.valor_prejuizo) e esse teto.
-- usada pelo trigger tg_analise_sinistro (preenche o valor aprovado) e pela consulta Q5 (indenização estimada).

CREATE OR ALTER FUNCTION fn_calcula_indenizacao (
    @id_sinistro INT
)
RETURNS DECIMAL(10,2)
AS
BEGIN
    DECLARE @valor_prejuizo DECIMAL(10,2),
            @data_ocorrencia DATE,
            @data_inicio DATE,
            @data_fim DATE,
            @teto_aparelho DECIMAL(10,2);

    SELECT @valor_prejuizo = s.valor_prejuizo,
           @data_ocorrencia = s.data_ocorrencia,
           @data_inicio = c.data_inicio,
           @data_fim = c.data_fim,
           @teto_aparelho = ROUND(ce.valor_aparelho * p.percentual_cobertura / 100, 2)
    FROM sinistro s
    JOIN contrato c
        ON c.id_contrato = s.id_contrato
    JOIN celular ce
        ON ce.id_celular = c.id_celular
    JOIN plano_seguro p
        ON p.id_plano = c.id_plano
    WHERE s.id_sinistro = @id_sinistro;

    IF @valor_prejuizo IS NULL
       OR @data_ocorrencia < @data_inicio
       OR @data_ocorrencia > @data_fim
        RETURN 0;

    RETURN CASE
        WHEN @valor_prejuizo < @teto_aparelho
            THEN @valor_prejuizo
        ELSE @teto_aparelho
    END;
END;
GO
