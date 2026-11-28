package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;

public record ResumenGastosDTO(
    BigDecimal totalGastos,
    long numeroGastos,
    BigDecimal gastoMedioPorMovimiento,
    BigDecimal gastoMedioMensual,
    String mesMayorGasto,
    BigDecimal importeMesMayorGasto
) {
}
