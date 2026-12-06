package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.luchersol.gestorgastos.categoria.TipoMovimiento;

@Service
@Transactional(readOnly = true)
public class EstadisticasService {

    private static final BigDecimal PORCENTAJE_MINIMO_CATEGORIA =
        BigDecimal.ONE;
    private static final String COLOR_DIVERSOS = "#808080";
    private static final DateTimeFormatter FORMATO_MES =
        DateTimeFormatter.ofPattern("MMM yyyy", Locale.forLanguageTag("es-ES"));

    private final EstadisticasRepository repository;

    public EstadisticasService(EstadisticasRepository repository) {
        this.repository = repository;
    }

    public EstadisticasDTO obtenerEstadisticas() {
        List<MovimientoEstadisticoDTO> ingresos =
            repository.obtenerMovimientosDeIngreso();
        List<MovimientoEstadisticoDTO> gastos =
            repository.obtenerMovimientosDeGasto();
        List<ComparacionMensualDTO> comparacionMensual =
            obtenerComparacionMensual(ingresos, gastos);
        ResumenAhorroDTO resumenAhorro =
            obtenerResumenAhorro(comparacionMensual);

        return new EstadisticasDTO(
            comparacionMensual,
            obtenerGastosPorCategoria(),
            obtenerEvolucionBalance(comparacionMensual),
            obtenerEvolucionDiariaBalance(ingresos, gastos),
            obtenerResumenGastos(gastos, comparacionMensual),
            resumenAhorro,
            obtenerEvolucionAhorro(comparacionMensual)
        );
    }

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

    public List<PresupuestoCategoriaDTO> obtenerPresupuestosPorMes(
        YearMonth mes
    ) {
        return repository.obtenerPresupuestosPorMes(
            mes.atDay(1),
            mes.plusMonths(1).atDay(1),
            TipoMovimiento.GASTO
        );
    }

    public List<GastoDiarioDTO> obtenerGastosDiarios(YearMonth mes) {
        Map<LocalDate, BigDecimal> gastosPorDia = new TreeMap<>();

        for (MovimientoEstadisticoDTO gasto
            : repository.obtenerGastosEntreFechas(
                mes.atDay(1),
                mes.plusMonths(1).atDay(1)
            )) {
            gastosPorDia.merge(
                gasto.fecha(),
                gasto.importe(),
                BigDecimal::add
            );
        }

        List<GastoDiarioDTO> resultado = new ArrayList<>();
        for (LocalDate fecha = mes.atDay(1);
            fecha.isBefore(mes.plusMonths(1).atDay(1));
            fecha = fecha.plusDays(1)) {
            resultado.add(new GastoDiarioDTO(
                fecha.toString(),
                gastosPorDia.getOrDefault(fecha, BigDecimal.ZERO)
            ));
        }

        return resultado;
    }

    public EstadisticasMensualesDTO obtenerEstadisticasMensuales(
        YearMonth mes
    ) {
        return new EstadisticasMensualesDTO(
            obtenerGastosDiarios(mes),
            obtenerPresupuestosPorMes(mes)
        );
    }

    public ResumenFinancieroDTO obtenerResumenFinanciero() {
        BigDecimal totalIngresos = repository.obtenerTotalIngresos();
        BigDecimal totalGastos = repository.obtenerTotalGastos();
        Pageable limite = PageRequest.of(0, 5);
        List<MovimientoResumenDTO> movimientosRecientes = new ArrayList<>(
            repository.obtenerUltimosGastos(limite)
        );
        movimientosRecientes.addAll(
            repository.obtenerUltimosIngresos(limite)
        );

        List<MovimientoResumenDTO> ultimosMovimientos =
            movimientosRecientes.stream()
                .sorted(
                    Comparator
                        .comparing(MovimientoResumenDTO::fecha)
                        .thenComparing(MovimientoResumenDTO::id)
                        .reversed()
                )
                .limit(5)
                .toList();

        return new ResumenFinancieroDTO(
            totalIngresos,
            totalGastos,
            totalIngresos.subtract(totalGastos),
            ultimosMovimientos
        );
    }

    private List<ComparacionMensualDTO> obtenerComparacionMensual(
        List<MovimientoEstadisticoDTO> ingresos,
        List<MovimientoEstadisticoDTO> gastos
    ) {
        Map<YearMonth, TotalesMes> totalesPorMes = new TreeMap<>();

        for (MovimientoEstadisticoDTO movimiento : ingresos) {
            YearMonth mes = YearMonth.from(movimiento.fecha());
            TotalesMes totales = totalesPorMes.computeIfAbsent(
                mes,
                ignored -> new TotalesMes()
            );
            totales.ingresos = totales.ingresos.add(movimiento.importe());
        }

        for (MovimientoEstadisticoDTO movimiento : gastos) {
            YearMonth mes = YearMonth.from(movimiento.fecha());
            TotalesMes totales = totalesPorMes.computeIfAbsent(
                mes,
                ignored -> new TotalesMes()
            );
            totales.gastos = totales.gastos.add(movimiento.importe());
        }

        return totalesPorMes.entrySet().stream()
            .map(entry -> new ComparacionMensualDTO(
                entry.getKey().atDay(1).format(FORMATO_MES),
                entry.getValue().ingresos,
                entry.getValue().gastos
            ))
            .toList();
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

    private ResumenGastosDTO obtenerResumenGastos(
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
            .max(Comparator.comparing(ComparacionMensualDTO::gastos))
            .orElse(null);

        return new ResumenGastosDTO(
            totalGastos,
            gastos.size(),
            gastoMedioPorMovimiento,
            calcularGastoMedioMensual(comparacionMensual),
            mesMayorGasto == null ? null : mesMayorGasto.mes(),
            mesMayorGasto == null
                ? BigDecimal.ZERO
                : mesMayorGasto.gastos()
        );
    }

    private ResumenAhorroDTO obtenerResumenAhorro(
        List<ComparacionMensualDTO> comparacionMensual
    ) {
        if (comparacionMensual.isEmpty()) {
            return new ResumenAhorroDTO(
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                null,
                BigDecimal.ZERO,
                null,
                BigDecimal.ZERO,
                0,
                0,
                0
            );
        }

        BigDecimal totalIngresos = comparacionMensual.stream()
            .map(ComparacionMensualDTO::ingresos)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalGastos = comparacionMensual.stream()
            .map(ComparacionMensualDTO::gastos)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal ahorroTotal = totalIngresos.subtract(totalGastos);
        BigDecimal ahorroMedioMensual = ahorroTotal.divide(
            BigDecimal.valueOf(comparacionMensual.size()),
            2,
            RoundingMode.HALF_UP
        );
        BigDecimal tasaAhorro = totalIngresos.signum() == 0
            ? BigDecimal.ZERO
            : ahorroTotal
                .multiply(BigDecimal.valueOf(100))
                .divide(totalIngresos, 2, RoundingMode.HALF_UP);

        ComparacionMensualDTO mejorMes = comparacionMensual.stream()
            .max(Comparator.comparing(mes ->
                mes.ingresos().subtract(mes.gastos())
            ))
            .orElse(null);
        ComparacionMensualDTO peorMes = comparacionMensual.stream()
            .min(Comparator.comparing(mes ->
                mes.ingresos().subtract(mes.gastos())
            ))
            .orElse(null);

        int mesesConAhorro = 0;
        int mesesConDeficit = 0;
        int rachaMesesAhorro = 0;
        int rachaActual = 0;
        for (ComparacionMensualDTO mes : comparacionMensual) {
            BigDecimal ahorro = mes.ingresos().subtract(mes.gastos());
            if (ahorro.signum() > 0) {
                mesesConAhorro++;
                rachaActual++;
                rachaMesesAhorro = Math.max(rachaMesesAhorro, rachaActual);
            } else {
                if (ahorro.signum() < 0) {
                    mesesConDeficit++;
                }
                rachaActual = 0;
            }
        }

        return new ResumenAhorroDTO(
            ahorroTotal,
            tasaAhorro,
            ahorroMedioMensual,
            mejorMes == null
                ? null
                : mejorMes.mes(),
            mejorMes == null
                ? BigDecimal.ZERO
                : mejorMes.ingresos().subtract(mejorMes.gastos()),
            peorMes == null
                ? null
                : peorMes.mes(),
            peorMes == null
                ? BigDecimal.ZERO
                : peorMes.ingresos().subtract(peorMes.gastos()),
            mesesConAhorro,
            mesesConDeficit,
            rachaMesesAhorro
        );
    }

    private List<AhorroMensualDTO> obtenerEvolucionAhorro(
        List<ComparacionMensualDTO> comparacionMensual
    ) {
        return comparacionMensual.stream()
            .map(mes -> new AhorroMensualDTO(
                mes.mes(),
                mes.ingresos().subtract(mes.gastos())
            ))
            .toList();
    }

    private List<BalanceDiarioDTO> obtenerEvolucionDiariaBalance(
        List<MovimientoEstadisticoDTO> ingresos,
        List<MovimientoEstadisticoDTO> gastos
    ) {
        Map<LocalDate, BigDecimal> variacionPorDia = new TreeMap<>();

        for (MovimientoEstadisticoDTO ingreso : ingresos) {
            variacionPorDia.merge(
                ingreso.fecha(),
                ingreso.importe(),
                BigDecimal::add
            );
        }

        for (MovimientoEstadisticoDTO gasto : gastos) {
            variacionPorDia.merge(
                gasto.fecha(),
                gasto.importe().negate(),
                BigDecimal::add
            );
        }

        BigDecimal balanceAcumulado = BigDecimal.ZERO;
        List<BalanceDiarioDTO> evolucion = new ArrayList<>();

        for (Map.Entry<LocalDate, BigDecimal> variacion
            : variacionPorDia.entrySet()) {
            balanceAcumulado = balanceAcumulado.add(variacion.getValue());
            evolucion.add(new BalanceDiarioDTO(
                variacion.getKey().toString(),
                balanceAcumulado
            ));
        }

        return evolucion;
    }

    private List<BalanceMensualDTO> obtenerEvolucionBalance(
        List<ComparacionMensualDTO> comparacionMensual
    ) {
        BigDecimal balanceAcumulado = BigDecimal.ZERO;
        List<BalanceMensualDTO> evolucion = new ArrayList<>();

        for (ComparacionMensualDTO mes : comparacionMensual) {
            balanceAcumulado = balanceAcumulado
                .add(mes.ingresos())
                .subtract(mes.gastos());

            evolucion.add(new BalanceMensualDTO(
                mes.mes(),
                balanceAcumulado
            ));
        }

        return evolucion;
    }

    private static class TotalesMes {
        private BigDecimal ingresos = BigDecimal.ZERO;
        private BigDecimal gastos = BigDecimal.ZERO;
    }
}
