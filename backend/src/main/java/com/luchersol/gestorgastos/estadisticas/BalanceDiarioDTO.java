package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;

public record BalanceDiarioDTO(
    String fecha,
    BigDecimal balance
) {
}
