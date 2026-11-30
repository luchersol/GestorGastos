package com.luchersol.gestorgastos.estadisticas;

import java.util.List;

public record EstadisticasMensualesDTO(
    List<GastoDiarioDTO> gastosDiarios,
    List<PresupuestoCategoriaDTO> presupuestos
) {
}
