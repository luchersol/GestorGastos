package com.luchersol.gestorgastos.estadisticas.dto;

import java.math.BigDecimal;

public record GastoDiarioDTO(
    String fecha,
    BigDecimal importe
) {
}
