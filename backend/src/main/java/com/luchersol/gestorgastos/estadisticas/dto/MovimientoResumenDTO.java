package com.luchersol.gestorgastos.estadisticas.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MovimientoResumenDTO(
    Long id,
    String concepto,
    BigDecimal importe,
    LocalDate fecha,
    Long categoriaId,
    String categoriaNombre,
    String tipo
) {
}
