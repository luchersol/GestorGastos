package com.luchersol.gestorgastos.estadisticas.dto;

import java.math.BigDecimal;

public record ResumenAhorroDTO(
    BigDecimal ahorroTotal,
    BigDecimal tasaAhorro,
    BigDecimal ahorroMedioMensual,
    String mejorMesAhorro,
    BigDecimal importeMejorMesAhorro,
    String peorMesAhorro,
    BigDecimal importePeorMesAhorro,
    int mesesConAhorro,
    int mesesConDeficit,
    int rachaMesesAhorro
) {
}
