package com.luchersol.gestorgastos.estadisticas.dto;

import java.math.BigDecimal;

public record ComparacionMensualDTO(
    String mes,
    BigDecimal ingresos,
    BigDecimal gastos
) {
}
