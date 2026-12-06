package com.luchersol.gestorgastos.estadisticas.dto;

import java.util.List;

public record EstadisticasMensualesDTO(
    List<GastoDiarioDTO> gastosDiarios,
    List<PresupuestoCategoriaDTO> presupuestos
) {
}
