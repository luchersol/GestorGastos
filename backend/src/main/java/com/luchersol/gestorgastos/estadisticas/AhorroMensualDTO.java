package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;

public record AhorroMensualDTO(
    String mes,
    BigDecimal ahorro
) {
}
