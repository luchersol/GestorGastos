package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MovimientoEstadisticoDTO(
    LocalDate fecha,
    BigDecimal importe
) {
}
