package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;

import com.luchersol.gestorgastos.estadisticas.dto.AhorroMensualDTO;
import com.luchersol.gestorgastos.estadisticas.dto.ComparacionMensualDTO;
import com.luchersol.gestorgastos.estadisticas.dto.ResumenAhorroDTO;

/** Calcula indicadores de ahorro usando las comparaciones mensuales. */
@Service
public class EstadisticasAhorroService {

    /**
     * Resume el ahorro total, la tasa de ahorro y el comportamiento mensual.
     *
     * @param comparacionMensual ingresos y gastos por mes en orden temporal
     * @return indicadores agregados; si no hay meses, devuelve valores cero
     */
    public ResumenAhorroDTO obtenerResumen(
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
        BigDecimal ahorroTotal = comparacionMensual.stream()
            .map(this::calcularAhorro)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal tasaAhorro = totalIngresos.signum() == 0
            ? BigDecimal.ZERO
            : ahorroTotal.multiply(BigDecimal.valueOf(100))
                .divide(totalIngresos, 2, RoundingMode.HALF_UP);

        ComparacionMensualDTO mejorMes = comparacionMensual.stream()
            .max(Comparator.comparing(this::calcularAhorro))
            .orElseThrow();
        ComparacionMensualDTO peorMes = comparacionMensual.stream()
            .min(Comparator.comparing(this::calcularAhorro))
            .orElseThrow();
        int[] recuentoMeses = contarMesesConAhorro(comparacionMensual);

        return new ResumenAhorroDTO(
            ahorroTotal,
            tasaAhorro,
            ahorroTotal.divide(
                BigDecimal.valueOf(comparacionMensual.size()),
                2,
                RoundingMode.HALF_UP
            ),
            mejorMes.mes(),
            calcularAhorro(mejorMes),
            peorMes.mes(),
            calcularAhorro(peorMes),
            recuentoMeses[0],
            recuentoMeses[1],
            recuentoMeses[2]
        );
    }

    /**
     * Calcula el ahorro neto de cada mes.
     *
     * @param comparacionMensual ingresos y gastos por mes
     * @return diferencia entre ingresos y gastos para cada mes
     */
    public List<AhorroMensualDTO> obtenerEvolucion(
        List<ComparacionMensualDTO> comparacionMensual
    ) {
        return comparacionMensual.stream()
            .map(mes -> new AhorroMensualDTO(mes.mes(), calcularAhorro(mes)))
            .toList();
    }

    /**
     * Cuenta meses positivos y negativos y obtiene la mayor racha positiva.
     *
     * @return cantidad de meses con ahorro, meses con déficit y racha máxima
     */
    private int[] contarMesesConAhorro(
        List<ComparacionMensualDTO> comparacionMensual
    ) {
        int mesesConAhorro = 0;
        int mesesConDeficit = 0;
        int rachaMaxima = 0;
        int rachaActual = 0;
        for (ComparacionMensualDTO mes : comparacionMensual) {
            int signoAhorro = calcularAhorro(mes).signum();
            if (signoAhorro > 0) {
                mesesConAhorro++;
                rachaActual++;
                rachaMaxima = Math.max(rachaMaxima, rachaActual);
            } else {
                if (signoAhorro < 0) {
                    mesesConDeficit++;
                }
                rachaActual = 0;
            }
        }
        return new int[] {mesesConAhorro, mesesConDeficit, rachaMaxima};
    }

    private BigDecimal calcularAhorro(ComparacionMensualDTO mes) {
        return mes.ingresos().subtract(mes.gastos());
    }
}
