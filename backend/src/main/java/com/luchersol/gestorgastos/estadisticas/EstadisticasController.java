package com.luchersol.gestorgastos.estadisticas;

import java.time.YearMonth;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.luchersol.gestorgastos.estadisticas.dto.EstadisticasDTO;
import com.luchersol.gestorgastos.estadisticas.dto.EstadisticasMensualesDTO;
import com.luchersol.gestorgastos.estadisticas.dto.GastoDiarioDTO;
import com.luchersol.gestorgastos.estadisticas.dto.GastoPorCategoriaDTO;
import com.luchersol.gestorgastos.estadisticas.dto.PresupuestoCategoriaDTO;
import com.luchersol.gestorgastos.estadisticas.dto.ResumenFinancieroDTO;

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

    @GetMapping("/resumen")
    public ResumenFinancieroDTO obtenerResumenFinanciero() {
        return service.obtenerResumenFinanciero();
    }

    @GetMapping("/gastos-por-categoria")
    public List<GastoPorCategoriaDTO> obtenerGastosPorCategoria() {
        return service.obtenerGastosPorCategoria();
    }

    @GetMapping("/gastos-diarios")
    public List<GastoDiarioDTO> obtenerGastosDiarios(
        @RequestParam("mes")
        @DateTimeFormat(pattern = "yyyy-MM") YearMonth mes
    ) {
        return service.obtenerGastosDiarios(mes);
    }

    @GetMapping("/mes")
    public EstadisticasMensualesDTO obtenerEstadisticasMensuales(
        @RequestParam("mes")
        @DateTimeFormat(pattern = "yyyy-MM") YearMonth mes
    ) {
        return service.obtenerEstadisticasMensuales(mes);
    }

    @GetMapping("/presupuestos")
    public List<PresupuestoCategoriaDTO> obtenerPresupuestosPorMes(
        @RequestParam("mes")
        @DateTimeFormat(pattern = "yyyy-MM") YearMonth mes
    ) {
        return service.obtenerPresupuestosPorMes(mes);
    }
}
