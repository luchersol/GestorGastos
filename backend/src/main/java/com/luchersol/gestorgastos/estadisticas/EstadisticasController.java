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

/** Expone las consultas de estadísticas de la aplicación bajo {@code /api}. */
@RestController
@RequestMapping("/api/estadisticas")
public class EstadisticasController {

    private final EstadisticasService service;

    public EstadisticasController(EstadisticasService service) {
        this.service = service;
    }

    /** Devuelve comparativas, balances y resúmenes generales. */
    @GetMapping
    public EstadisticasDTO obtenerEstadisticas() {
        return service.obtenerEstadisticas();
    }

    /** Devuelve el balance financiero global y los movimientos recientes. */
    @GetMapping("/resumen")
    public ResumenFinancieroDTO obtenerResumenFinanciero() {
        return service.obtenerResumenFinanciero();
    }

    /** Devuelve los gastos agrupados por categoría. */
    @GetMapping("/gastos-por-categoria")
    public List<GastoPorCategoriaDTO> obtenerGastosPorCategoria() {
        return service.obtenerGastosPorCategoria();
    }

    /** Devuelve los importes diarios del mes indicado como {@code yyyy-MM}. */
    @GetMapping("/gastos-diarios")
    public List<GastoDiarioDTO> obtenerGastosDiarios(
        @RequestParam("mes")
        @DateTimeFormat(pattern = "yyyy-MM") YearMonth mes
    ) {
        return service.obtenerGastosDiarios(mes);
    }

    /** Devuelve los gastos diarios y presupuestos del mes indicado. */
    @GetMapping("/mes")
    public EstadisticasMensualesDTO obtenerEstadisticasMensuales(
        @RequestParam("mes")
        @DateTimeFormat(pattern = "yyyy-MM") YearMonth mes
    ) {
        return service.obtenerEstadisticasMensuales(mes);
    }

    /** Devuelve los presupuestos de gasto del mes indicado como {@code yyyy-MM}. */
    @GetMapping("/presupuestos")
    public List<PresupuestoCategoriaDTO> obtenerPresupuestosPorMes(
        @RequestParam("mes")
        @DateTimeFormat(pattern = "yyyy-MM") YearMonth mes
    ) {
        return service.obtenerPresupuestosPorMes(mes);
    }
}
