package com.luchersol.gestorgastos.estadisticas;

import java.time.YearMonth;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.luchersol.gestorgastos.estadisticas.dto.ComparacionMensualDTO;
import com.luchersol.gestorgastos.estadisticas.dto.EstadisticasDTO;
import com.luchersol.gestorgastos.estadisticas.dto.EstadisticasMensualesDTO;
import com.luchersol.gestorgastos.estadisticas.dto.GastoDiarioDTO;
import com.luchersol.gestorgastos.estadisticas.dto.GastoPorCategoriaDTO;
import com.luchersol.gestorgastos.estadisticas.dto.MovimientoEstadisticoDTO;
import com.luchersol.gestorgastos.estadisticas.dto.PresupuestoCategoriaDTO;
import com.luchersol.gestorgastos.estadisticas.dto.ResumenAhorroDTO;
import com.luchersol.gestorgastos.estadisticas.dto.ResumenFinancieroDTO;

/**
 * Coordina la obtención de datos y delega los cálculos estadísticos
 * especializados.
 */
@Service
@Transactional(readOnly = true)
public class EstadisticasService {

    private final EstadisticasRepository repository;
    private final EstadisticasBalanceService balanceService;
    private final EstadisticasGastosService gastosService;
    private final EstadisticasAhorroService ahorroService;
    private final EstadisticasResumenFinancieroService resumenFinancieroService;

    public EstadisticasService(
        EstadisticasRepository repository,
        EstadisticasBalanceService balanceService,
        EstadisticasGastosService gastosService,
        EstadisticasAhorroService ahorroService,
        EstadisticasResumenFinancieroService resumenFinancieroService
    ) {
        this.repository = repository;
        this.balanceService = balanceService;
        this.gastosService = gastosService;
        this.ahorroService = ahorroService;
        this.resumenFinancieroService = resumenFinancieroService;
    }

    /** Construye la respuesta completa de estadísticas generales. */
    public EstadisticasDTO obtenerEstadisticas() {
        List<MovimientoEstadisticoDTO> ingresos =
            repository.obtenerMovimientosDeIngreso();
        List<MovimientoEstadisticoDTO> gastos =
            repository.obtenerMovimientosDeGasto();
        List<ComparacionMensualDTO> comparacionMensual =
            balanceService.obtenerComparacionMensual(ingresos, gastos);
        ResumenAhorroDTO resumenAhorro =
            ahorroService.obtenerResumen(comparacionMensual);

        return new EstadisticasDTO(
            comparacionMensual,
            gastosService.obtenerGastosPorCategoria(),
            balanceService.obtenerEvolucionMensual(comparacionMensual),
            balanceService.obtenerEvolucionDiaria(ingresos, gastos),
            gastosService.obtenerResumen(gastos, comparacionMensual),
            resumenAhorro,
            ahorroService.obtenerEvolucion(comparacionMensual)
        );
    }

    public List<GastoPorCategoriaDTO> obtenerGastosPorCategoria() {
        return gastosService.obtenerGastosPorCategoria();
    }

    public List<PresupuestoCategoriaDTO> obtenerPresupuestosPorMes(
        YearMonth mes
    ) {
        return gastosService.obtenerPresupuestosPorMes(mes);
    }

    public List<GastoDiarioDTO> obtenerGastosDiarios(YearMonth mes) {
        return gastosService.obtenerGastosDiarios(mes);
    }

    /** Reúne las estadísticas diarias y los presupuestos del mes solicitado. */
    public EstadisticasMensualesDTO obtenerEstadisticasMensuales(
        YearMonth mes
    ) {
        return new EstadisticasMensualesDTO(
            obtenerGastosDiarios(mes),
            obtenerPresupuestosPorMes(mes)
        );
    }

    public ResumenFinancieroDTO obtenerResumenFinanciero() {
        return resumenFinancieroService.obtenerResumen();
    }
}
