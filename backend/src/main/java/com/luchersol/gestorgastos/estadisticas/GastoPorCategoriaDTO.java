package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;

public record GastoPorCategoriaDTO(
    String nombre,
    String color,
    BigDecimal importe
) {
}
