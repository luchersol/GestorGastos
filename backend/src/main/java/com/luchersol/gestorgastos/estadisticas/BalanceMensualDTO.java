package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;

public record BalanceMensualDTO(
    String mes,
    BigDecimal balance
) {
}
