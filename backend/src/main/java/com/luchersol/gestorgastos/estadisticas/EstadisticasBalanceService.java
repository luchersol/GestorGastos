package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.stereotype.Service;

import com.luchersol.gestorgastos.estadisticas.dto.BalanceDiarioDTO;
import com.luchersol.gestorgastos.estadisticas.dto.BalanceMensualDTO;
import com.luchersol.gestorgastos.estadisticas.dto.ComparacionMensualDTO;
import com.luchersol.gestorgastos.estadisticas.dto.MovimientoEstadisticoDTO;

@Service
public class EstadisticasBalanceService {

    private static final DateTimeFormatter FORMATO_MES =
        DateTimeFormatter.ofPattern("MMM yyyy", Locale.forLanguageTag("es-ES"));

    public List<ComparacionMensualDTO> obtenerComparacionMensual(
        List<MovimientoEstadisticoDTO> ingresos,
        List<MovimientoEstadisticoDTO> gastos
    ) {
        Map<YearMonth, TotalesMes> totalesPorMes = new TreeMap<>();
        acumularMovimientos(ingresos, totalesPorMes, true);
        acumularMovimientos(gastos, totalesPorMes, false);

        return totalesPorMes.entrySet().stream()
            .map(entry -> new ComparacionMensualDTO(
                entry.getKey().atDay(1).format(FORMATO_MES),
                entry.getValue().ingresos,
                entry.getValue().gastos
            ))
            .toList();
    }

    public List<BalanceDiarioDTO> obtenerEvolucionDiaria(
        List<MovimientoEstadisticoDTO> ingresos,
        List<MovimientoEstadisticoDTO> gastos
    ) {
        Map<LocalDate, BigDecimal> variacionPorDia = new TreeMap<>();
        acumularVariacionesDiarias(ingresos, variacionPorDia, false);
        acumularVariacionesDiarias(gastos, variacionPorDia, true);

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

    public List<BalanceMensualDTO> obtenerEvolucionMensual(
        List<ComparacionMensualDTO> comparacionMensual
    ) {
        BigDecimal balanceAcumulado = BigDecimal.ZERO;
        List<BalanceMensualDTO> evolucion = new ArrayList<>();
        for (ComparacionMensualDTO mes : comparacionMensual) {
            balanceAcumulado = balanceAcumulado
                .add(mes.ingresos())
                .subtract(mes.gastos());
            evolucion.add(new BalanceMensualDTO(mes.mes(), balanceAcumulado));
        }
        return evolucion;
    }

    private void acumularMovimientos(
        List<MovimientoEstadisticoDTO> movimientos,
        Map<YearMonth, TotalesMes> totalesPorMes,
        boolean esIngreso
    ) {
        for (MovimientoEstadisticoDTO movimiento : movimientos) {
            TotalesMes totales = totalesPorMes.computeIfAbsent(
                YearMonth.from(movimiento.fecha()),
                ignored -> new TotalesMes()
            );
            if (esIngreso) {
                totales.ingresos = totales.ingresos.add(movimiento.importe());
            } else {
                totales.gastos = totales.gastos.add(movimiento.importe());
            }
        }
    }

    private void acumularVariacionesDiarias(
        List<MovimientoEstadisticoDTO> movimientos,
        Map<LocalDate, BigDecimal> variacionPorDia,
        boolean esGasto
    ) {
        for (MovimientoEstadisticoDTO movimiento : movimientos) {
            BigDecimal importe = esGasto
                ? movimiento.importe().negate()
                : movimiento.importe();
            variacionPorDia.merge(
                movimiento.fecha(),
                importe,
                BigDecimal::add
            );
        }
    }

    private static class TotalesMes {
        private BigDecimal ingresos = BigDecimal.ZERO;
        private BigDecimal gastos = BigDecimal.ZERO;
    }
}
