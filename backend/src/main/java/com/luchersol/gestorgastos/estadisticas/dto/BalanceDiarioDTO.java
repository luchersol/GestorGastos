package com.luchersol.gestorgastos.estadisticas.dto;

import java.math.BigDecimal;

public record BalanceDiarioDTO(
    String fecha,
    BigDecimal balance
) {
}
