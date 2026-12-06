package com.luchersol.gestorgastos.informe;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@Validated
@RestController
@RequestMapping("/api/informes/plantillas")
public class PlantillaInformeController {

    private final PlantillaInformeService service;

    public PlantillaInformeController(PlantillaInformeService service) {
        this.service = service;
    }

    @GetMapping
    public List<PlantillaInformeDTO> obtenerTodas() {
        return service.obtenerTodas();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlantillaInformeDTO crear(
        @Valid @RequestBody CrearPlantillaInformeDTO solicitud
    ) {
        return service.crear(solicitud);
    }

    @PatchMapping("/{id}")
    public PlantillaInformeDTO actualizarEstado(
        @PathVariable Long id,
        @Valid @RequestBody EstadoPlantillaInformeDTO solicitud
    ) {
        return service.actualizarEstado(id, solicitud);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }
}
