package com.luchersol.gestorgastos.estadisticas.dto;

import java.math.BigDecimal;

public record BalanceMensualDTO(
    String mes,
    BigDecimal balance
) {
}
