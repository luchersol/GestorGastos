package com.luchersol.gestorgastos.estadisticas;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;

class EstadisticasServiceTest {

    @Test
    void agrupaCategoriasQueNoSuperanElUnoPorCiento() {
        EstadisticasRepository repository = crearRepositorio(
            List.of(
                new GastoPorCategoriaDTO(
                    "Principal",
                    "#123456",
                    new BigDecimal("98.50")
                ),
                new GastoPorCategoriaDTO(
                    "En el límite",
                    "#654321",
                    new BigDecimal("1.00")
                ),
                new GastoPorCategoriaDTO(
                    "Por debajo",
                    "#abcdef",
                    new BigDecimal("0.50")
                )
            ),
            List.of(),
            List.of()
        );

        List<GastoPorCategoriaDTO> resultado =
            new EstadisticasService(repository).obtenerGastosPorCategoria();

        assertEquals(2, resultado.size());
        assertEquals("Principal", resultado.get(0).nombre());
        assertEquals("Diversos", resultado.get(1).nombre());
        assertEquals(
            new BigDecimal("1.50"),
            resultado.get(1).importe()
        );
    }

    @Test
    void calculaElBalanceDiarioYElGastoMedioMensual() {
        EstadisticasRepository repository = crearRepositorio(
            List.of(),
            List.of(
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 2, 1),
                    new BigDecimal("30.00")
                ),
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 2, 3),
                    new BigDecimal("10.00")
                )
            ),
            List.of(
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 2, 1),
                    new BigDecimal("100.00")
                )
            )
        );

        EstadisticasDTO resultado =
            new EstadisticasService(repository).obtenerEstadisticas();

        assertEquals(2, resultado.evolucionDiariaBalance().size());
        assertEquals("2026-02-01", resultado.evolucionDiariaBalance().get(0).fecha());
        assertEquals(
            new BigDecimal("70.00"),
            resultado.evolucionDiariaBalance().get(0).balance()
        );
        assertEquals(
            new BigDecimal("60.00"),
            resultado.evolucionDiariaBalance().get(1).balance()
        );
        assertEquals(
            new BigDecimal("40.00"),
            resultado.resumenGastos().gastoMedioMensual()
        );
        assertEquals(
            new BigDecimal("20.00"),
            resultado.resumenGastos().gastoMedioPorMovimiento()
        );
        assertEquals(2, resultado.resumenGastos().numeroGastos());
        assertEquals("feb 2026", resultado.resumenGastos().mesMayorGasto());
    }

    private EstadisticasRepository crearRepositorio(
        List<GastoPorCategoriaDTO> categorias,
        List<MovimientoEstadisticoDTO> gastos,
        List<MovimientoEstadisticoDTO> ingresos
    ) {
        return new EstadisticasRepository() {
            @Override
            public List<GastoPorCategoriaDTO> obtenerGastosPorCategoria() {
                return categorias;
            }

            @Override
            public List<MovimientoEstadisticoDTO> obtenerMovimientosDeGasto() {
                return gastos;
            }

            @Override
            public List<MovimientoEstadisticoDTO> obtenerMovimientosDeIngreso() {
                return ingresos;
            }
        };
    }
}
