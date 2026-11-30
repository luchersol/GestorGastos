package com.luchersol.gestorgastos.informe;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record ConfiguracionPlantillaInformeDTO(
    @NotEmpty List<
        @Pattern(regexp = "resumen|movimientos|categorias|estadisticas")
        String
    > secciones,
    @NotNull List<
        @Pattern(
            regexp = "evolucionDiaria|comparacionMensual|mediaGasto|"
                + "diaMayorGasto|gastosPorCategoria"
        )
        String
    > estadisticas,
    boolean incluirGastos,
    boolean incluirIngresos,
    @NotNull @Pattern(regexp = "conjunto|separado") String formato
) {
}
