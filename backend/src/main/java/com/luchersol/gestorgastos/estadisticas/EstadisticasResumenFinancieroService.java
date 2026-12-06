package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.luchersol.gestorgastos.estadisticas.dto.MovimientoResumenDTO;
import com.luchersol.gestorgastos.estadisticas.dto.ResumenFinancieroDTO;

@Service
public class EstadisticasResumenFinancieroService {

    private final EstadisticasRepository repository;

    public EstadisticasResumenFinancieroService(
        EstadisticasRepository repository
    ) {
        this.repository = repository;
    }

    public ResumenFinancieroDTO obtenerResumen() {
        BigDecimal totalIngresos = repository.obtenerTotalIngresos();
        BigDecimal totalGastos = repository.obtenerTotalGastos();
        Pageable limite = PageRequest.of(0, 5);
        List<MovimientoResumenDTO> movimientos = new ArrayList<>(
            repository.obtenerUltimosGastos(limite)
        );
        movimientos.addAll(repository.obtenerUltimosIngresos(limite));
        List<MovimientoResumenDTO> movimientosRecientes = movimientos.stream()
            .sorted(
                Comparator.comparing(MovimientoResumenDTO::fecha)
                    .thenComparing(MovimientoResumenDTO::id)
                    .reversed()
            )
            .limit(5)
            .toList();

        return new ResumenFinancieroDTO(
            totalIngresos,
            totalGastos,
            totalIngresos.subtract(totalGastos),
            movimientosRecientes
        );
    }
}
