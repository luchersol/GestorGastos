package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;
import java.util.List;

public record EstadisticasDTO(
    List<ComparacionMensualDTO> comparacionMensual,
    List<GastoPorCategoriaDTO> gastosPorCategoria,
    List<BalanceMensualDTO> evolucionBalance,
    List<BalanceDiarioDTO> evolucionDiariaBalance,
    ResumenGastosDTO resumenGastos
) {
}
