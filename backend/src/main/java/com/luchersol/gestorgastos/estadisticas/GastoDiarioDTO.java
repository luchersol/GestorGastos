package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;

public record GastoDiarioDTO(
    String fecha,
    BigDecimal importe
) {
}
