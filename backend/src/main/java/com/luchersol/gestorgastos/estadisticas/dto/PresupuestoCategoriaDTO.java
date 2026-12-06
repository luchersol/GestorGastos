package com.luchersol.gestorgastos.estadisticas.dto;

import java.math.BigDecimal;

public record PresupuestoCategoriaDTO(
    Long categoriaId,
    String nombre,
    String color,
    BigDecimal limiteMensual,
    BigDecimal gastoMes,
    BigDecimal disponible,
    BigDecimal excedido
) {

    public PresupuestoCategoriaDTO(
        Long categoriaId,
        String nombre,
        String color,
        BigDecimal limiteMensual,
        BigDecimal gastoMes
    ) {
        this(
            categoriaId,
            nombre,
            color,
            limiteMensual,
            gastoMes,
            limiteMensual.subtract(gastoMes).max(BigDecimal.ZERO),
            gastoMes.subtract(limiteMensual).max(BigDecimal.ZERO)
        );
    }
}
