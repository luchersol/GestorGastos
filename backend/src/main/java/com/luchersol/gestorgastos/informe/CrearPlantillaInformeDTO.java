package com.luchersol.gestorgastos.informe;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CrearPlantillaInformeDTO(
    @NotBlank @Size(max = 50) String nombre,
    @NotNull @Valid ConfiguracionPlantillaInformeDTO configuracion
) {
}
