package com.luchersol.gestorgastos.estadisticas;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/estadisticas")
public class EstadisticasController {

    private final EstadisticasService service;

    public EstadisticasController(EstadisticasService service) {
        this.service = service;
    }

    @GetMapping
    public EstadisticasDTO obtenerEstadisticas() {
        return service.obtenerEstadisticas();
    }

    @GetMapping("/gastos-por-categoria")
    public List<GastoPorCategoriaDTO> obtenerGastosPorCategoria() {
        return service.obtenerGastosPorCategoria();
    }
}
