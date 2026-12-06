package com.luchersol.gestorgastos.estadisticas.dto;

import java.math.BigDecimal;

public record AhorroMensualDTO(
    String mes,
    BigDecimal ahorro
) {
}
