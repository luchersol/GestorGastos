package com.luchersol.gestorgastos.informe;

public record PlantillaInformeDTO(
    Long id,
    String nombre,
    ConfiguracionPlantillaInformeDTO configuracion,
    boolean archivada,
    boolean personalizada
) {
}
