package com.luchersol.gestorgastos.estadisticas.dto;

import java.util.List;

public record EstadisticasDTO(
    List<ComparacionMensualDTO> comparacionMensual,
    List<GastoPorCategoriaDTO> gastosPorCategoria,
    List<BalanceMensualDTO> evolucionBalance,
    List<BalanceDiarioDTO> evolucionDiariaBalance,
    ResumenGastosDTO resumenGastos,
    ResumenAhorroDTO resumenAhorro,
    List<AhorroMensualDTO> evolucionAhorro
) {
}
