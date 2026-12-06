package com.luchersol.gestorgastos.estadisticas.dto;

import java.math.BigDecimal;
import java.util.List;

public record ResumenFinancieroDTO(
    BigDecimal totalIngresos,
    BigDecimal totalGastos,
    BigDecimal balance,
    List<MovimientoResumenDTO> movimientosRecientes
) {
}
