package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.stereotype.Service;

import com.luchersol.gestorgastos.categoria.TipoMovimiento;
import com.luchersol.gestorgastos.estadisticas.dto.ComparacionMensualDTO;
import com.luchersol.gestorgastos.estadisticas.dto.GastoDiarioDTO;
import com.luchersol.gestorgastos.estadisticas.dto.GastoPorCategoriaDTO;
import com.luchersol.gestorgastos.estadisticas.dto.MovimientoEstadisticoDTO;
import com.luchersol.gestorgastos.estadisticas.dto.PresupuestoCategoriaDTO;
import com.luchersol.gestorgastos.estadisticas.dto.ResumenGastosDTO;

/** Agrupa las consultas y cálculos estadísticos relacionados con gastos. */
@Service
public class EstadisticasGastosService {

    private static final BigDecimal PORCENTAJE_MINIMO_CATEGORIA =
        BigDecimal.ONE;
    private static final String COLOR_DIVERSOS = "#808080";

    private final EstadisticasRepository repository;

    public EstadisticasGastosService(EstadisticasRepository repository) {
        this.repository = repository;
    }

    /**
     * Agrupa bajo «Diversos» las categorías cuyo peso no supera el 1 %.
     *
     * @return gastos por categoría con las categorías menores consolidadas
     */
    public List<GastoPorCategoriaDTO> obtenerGastosPorCategoria() {
        List<GastoPorCategoriaDTO> categorias =
            repository.obtenerGastosPorCategoria();
        BigDecimal totalGastos = categorias.stream()
            .map(GastoPorCategoriaDTO::importe)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        if (totalGastos.signum() == 0) {
            return categorias;
        }

        List<GastoPorCategoriaDTO> resultado = new ArrayList<>();
        BigDecimal importeDiversos = BigDecimal.ZERO;
        for (GastoPorCategoriaDTO categoria : categorias) {
            boolean esDiverso = categoria.importe()
                .multiply(BigDecimal.valueOf(100))
                .compareTo(totalGastos.multiply(PORCENTAJE_MINIMO_CATEGORIA))
                <= 0;
            if (esDiverso) {
                importeDiversos = importeDiversos.add(categoria.importe());
            } else {
                resultado.add(categoria);
            }
        }
        if (importeDiversos.signum() > 0) {
            resultado.add(new GastoPorCategoriaDTO(
                "Diversos",
                COLOR_DIVERSOS,
                importeDiversos
            ));
        }
        return resultado;
    }

    /**
     * Obtiene los presupuestos y el gasto acumulado del mes indicado.
     *
     * @param mes mes que se consulta
     * @return presupuestos de gasto activos para ese mes
     */
    public List<PresupuestoCategoriaDTO> obtenerPresupuestosPorMes(
        YearMonth mes
    ) {
        return repository.obtenerPresupuestosPorMes(
            mes.atDay(1),
            mes.plusMonths(1).atDay(1),
            TipoMovimiento.GASTO
        );
    }

    /**
     * Devuelve el gasto de cada día del mes, incluidos los días sin gasto.
     *
     * @param mes mes que se consulta
     * @return importes diarios en orden cronológico
     */
    public List<GastoDiarioDTO> obtenerGastosDiarios(YearMonth mes) {
        LocalDate inicio = mes.atDay(1);
        LocalDate fin = mes.plusMonths(1).atDay(1);
        Map<LocalDate, BigDecimal> gastosPorDia = new TreeMap<>();
        for (MovimientoEstadisticoDTO gasto
            : repository.obtenerGastosEntreFechas(inicio, fin)) {
            gastosPorDia.merge(
                gasto.fecha(),
                gasto.importe(),
                BigDecimal::add
            );
        }

        List<GastoDiarioDTO> resultado = new ArrayList<>();
        for (LocalDate fecha = inicio; fecha.isBefore(fin);
            fecha = fecha.plusDays(1)) {
            resultado.add(new GastoDiarioDTO(
                fecha.toString(),
                gastosPorDia.getOrDefault(fecha, BigDecimal.ZERO)
            ));
        }
        return resultado;
    }

    /**
     * Calcula los indicadores agregados para el resumen de gastos.
     *
     * @param gastos movimientos individuales de gasto
     * @param comparacionMensual totales de ingresos y gastos por mes
     * @return totales, medias y mes con mayor gasto
     */
    public ResumenGastosDTO obtenerResumen(
        List<MovimientoEstadisticoDTO> gastos,
        List<ComparacionMensualDTO> comparacionMensual
    ) {
        BigDecimal totalGastos = gastos.stream()
            .map(MovimientoEstadisticoDTO::importe)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal gastoMedioPorMovimiento = gastos.isEmpty()
            ? BigDecimal.ZERO
            : totalGastos.divide(
                BigDecimal.valueOf(gastos.size()),
                2,
                RoundingMode.HALF_UP
            );
        ComparacionMensualDTO mesMayorGasto = comparacionMensual.stream()
            .filter(mes -> mes.gastos().signum() > 0)
            .max((primero, segundo) ->
                primero.gastos().compareTo(segundo.gastos())
            )
            .orElse(null);

        return new ResumenGastosDTO(
            totalGastos,
            gastos.size(),
            gastoMedioPorMovimiento,
            calcularGastoMedioMensual(comparacionMensual),
            mesMayorGasto == null ? null : mesMayorGasto.mes(),
            mesMayorGasto == null ? BigDecimal.ZERO : mesMayorGasto.gastos()
        );
    }

    private BigDecimal calcularGastoMedioMensual(
        List<ComparacionMensualDTO> comparacionMensual
    ) {
        if (comparacionMensual.isEmpty()) {
            return BigDecimal.ZERO;
        }
        BigDecimal totalGastos = comparacionMensual.stream()
            .map(ComparacionMensualDTO::gastos)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        return totalGastos.divide(
            BigDecimal.valueOf(comparacionMensual.size()),
            2,
            RoundingMode.HALF_UP
        );
    }
}
