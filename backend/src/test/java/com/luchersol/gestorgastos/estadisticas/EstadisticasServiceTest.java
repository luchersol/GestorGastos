package com.luchersol.gestorgastos.estadisticas;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Pageable;

import com.luchersol.gestorgastos.categoria.TipoMovimiento;
import com.luchersol.gestorgastos.estadisticas.dto.EstadisticasDTO;
import com.luchersol.gestorgastos.estadisticas.dto.EstadisticasMensualesDTO;
import com.luchersol.gestorgastos.estadisticas.dto.GastoDiarioDTO;
import com.luchersol.gestorgastos.estadisticas.dto.GastoPorCategoriaDTO;
import com.luchersol.gestorgastos.estadisticas.dto.MovimientoEstadisticoDTO;
import com.luchersol.gestorgastos.estadisticas.dto.MovimientoResumenDTO;
import com.luchersol.gestorgastos.estadisticas.dto.PresupuestoCategoriaDTO;
import com.luchersol.gestorgastos.estadisticas.dto.ResumenFinancieroDTO;

class EstadisticasServiceTest {

    @Test
    void calculaLasEstadisticasDeAhorroMensual() {
        EstadisticasRepository repository = crearRepositorio(
            List.of(),
            List.of(
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 1, 10),
                    new BigDecimal("100.00")
                ),
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 2, 10),
                    new BigDecimal("200.00")
                ),
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 3, 10),
                    new BigDecimal("50.00")
                )
            ),
            List.of(
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 1, 5),
                    new BigDecimal("300.00")
                ),
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 2, 5),
                    new BigDecimal("150.00")
                ),
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 3, 5),
                    new BigDecimal("100.00")
                )
            )
        );

        EstadisticasDTO resultado =
            crearServicio(repository).obtenerEstadisticas();

        assertEquals(new BigDecimal("200.00"), resultado.resumenAhorro().ahorroTotal());
        assertEquals(new BigDecimal("36.36"), resultado.resumenAhorro().tasaAhorro());
        assertEquals(new BigDecimal("66.67"), resultado.resumenAhorro().ahorroMedioMensual());
        assertEquals("ene 2026", resultado.resumenAhorro().mejorMesAhorro());
        assertEquals(new BigDecimal("-50.00"), resultado.resumenAhorro().importePeorMesAhorro());
        assertEquals("feb 2026", resultado.resumenAhorro().peorMesAhorro());
        assertEquals(2, resultado.resumenAhorro().mesesConAhorro());
        assertEquals(1, resultado.resumenAhorro().mesesConDeficit());
        assertEquals(1, resultado.resumenAhorro().rachaMesesAhorro());
        assertEquals(3, resultado.evolucionAhorro().size());
    }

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
            crearServicio(repository).obtenerGastosPorCategoria();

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
            crearServicio(repository).obtenerEstadisticas();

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

    @Test
    void agrupaLosGastosDiariosYCompletaLosDiasSinGastos() {
        EstadisticasRepository repository = crearRepositorio(
            List.of(),
            List.of(
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 2, 1),
                    new BigDecimal("30.00")
                ),
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 2, 1),
                    new BigDecimal("12.50")
                ),
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 2, 3),
                    new BigDecimal("10.00")
                )
            ),
            List.of()
        );

        List<GastoDiarioDTO> resultado =
            crearServicio(repository).obtenerGastosDiarios(
                YearMonth.of(2026, 2)
            );

        assertEquals(28, resultado.size());
        assertEquals("2026-02-01", resultado.get(0).fecha());
        assertEquals(new BigDecimal("42.50"), resultado.get(0).importe());
        assertEquals("2026-02-02", resultado.get(1).fecha());
        assertEquals(BigDecimal.ZERO, resultado.get(1).importe());
        assertEquals("2026-02-03", resultado.get(2).fecha());
        assertEquals(new BigDecimal("10.00"), resultado.get(2).importe());
        assertEquals("2026-02-28", resultado.get(27).fecha());
    }

    @Test
    void obtieneLasEstadisticasMensualesParaElMesSolicitado() {
        EstadisticasRepository repository = crearRepositorio(
            List.of(),
            List.of(
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 2, 1),
                    new BigDecimal("30.00")
                ),
                new MovimientoEstadisticoDTO(
                    LocalDate.of(2026, 1, 31),
                    new BigDecimal("20.00")
                )
            ),
            List.of(),
            (inicio, fin, tipo) -> {
                assertEquals(LocalDate.of(2026, 2, 1), inicio);
                assertEquals(LocalDate.of(2026, 3, 1), fin);
                assertEquals(TipoMovimiento.GASTO, tipo);
                return List.of(
                    new PresupuestoCategoriaDTO(
                        1L,
                        "Alimentación",
                        "#123456",
                        new BigDecimal("100.00"),
                        new BigDecimal("30.00")
                    )
                );
            }
        );

        EstadisticasMensualesDTO resultado =
            crearServicio(repository).obtenerEstadisticasMensuales(
                YearMonth.of(2026, 2)
            );

        assertEquals(28, resultado.gastosDiarios().size());
        assertEquals(
            new BigDecimal("30.00"),
            resultado.gastosDiarios().get(0).importe()
        );
        assertEquals(1, resultado.presupuestos().size());
        assertEquals(
            new BigDecimal("30.00"),
            resultado.presupuestos().get(0).gastoMes()
        );
    }

    @Test
    void calculaDisponibleYExcesoDelPresupuestoDelMes() {
        EstadisticasRepository repository = crearRepositorio(
            List.of(),
            List.of(),
            List.of(),
            (inicio, fin, tipo) -> {
                assertEquals(LocalDate.of(2026, 2, 1), inicio);
                assertEquals(LocalDate.of(2026, 3, 1), fin);
                assertEquals(TipoMovimiento.GASTO, tipo);
                return List.of(
                    new PresupuestoCategoriaDTO(
                        1L,
                        "Alimentación",
                        "#123456",
                        new BigDecimal("100.00"),
                        new BigDecimal("65.00")
                    ),
                    new PresupuestoCategoriaDTO(
                        2L,
                        "Transporte",
                        "#654321",
                        new BigDecimal("50.00"),
                        new BigDecimal("62.50")
                    )
                );
            }
        );

        List<PresupuestoCategoriaDTO> resultado =
            crearServicio(repository).obtenerPresupuestosPorMes(
                YearMonth.of(2026, 2)
            );

        assertEquals(new BigDecimal("35.00"), resultado.get(0).disponible());
        assertEquals(BigDecimal.ZERO, resultado.get(0).excedido());
        assertEquals(BigDecimal.ZERO, resultado.get(1).disponible());
        assertEquals(new BigDecimal("12.50"), resultado.get(1).excedido());
    }

    @Test
    void obtieneTotalesYLosCincoMovimientosMasRecientes() {
        List<MovimientoResumenDTO> gastos = List.of(
            movimiento(1L, "GASTO", LocalDate.of(2026, 2, 1)),
            movimiento(3L, "GASTO", LocalDate.of(2026, 2, 3)),
            movimiento(5L, "GASTO", LocalDate.of(2026, 2, 5))
        );
        List<MovimientoResumenDTO> ingresos = List.of(
            movimiento(2L, "INGRESO", LocalDate.of(2026, 2, 2)),
            movimiento(4L, "INGRESO", LocalDate.of(2026, 2, 4)),
            movimiento(6L, "INGRESO", LocalDate.of(2026, 2, 6))
        );
        EstadisticasRepository repository = crearRepositorio(
            List.of(),
            List.of(),
            List.of(),
            (inicio, fin, tipo) -> List.of(),
            new BigDecimal("250.00"),
            new BigDecimal("100.00"),
            gastos,
            ingresos
        );

        ResumenFinancieroDTO resultado =
            crearServicio(repository).obtenerResumenFinanciero();

        assertEquals(new BigDecimal("250.00"), resultado.totalIngresos());
        assertEquals(new BigDecimal("100.00"), resultado.totalGastos());
        assertEquals(new BigDecimal("150.00"), resultado.balance());
        assertEquals(5, resultado.movimientosRecientes().size());
        assertEquals(
            List.of(6L, 5L, 4L, 3L, 2L),
            resultado.movimientosRecientes().stream()
                .map(MovimientoResumenDTO::id)
                .toList()
        );
    }

    private MovimientoResumenDTO movimiento(
        Long id,
        String tipo,
        LocalDate fecha
    ) {
        return new MovimientoResumenDTO(
            id,
            "Movimiento " + id,
            new BigDecimal("10.00"),
            fecha,
            1L,
            "Categoría",
            tipo
        );
    }

    private EstadisticasService crearServicio(
        EstadisticasRepository repository
    ) {
        return new EstadisticasService(
            repository,
            new EstadisticasBalanceService(),
            new EstadisticasGastosService(repository),
            new EstadisticasAhorroService(),
            new EstadisticasResumenFinancieroService(repository)
        );
    }

    private EstadisticasRepository crearRepositorio(
        List<GastoPorCategoriaDTO> categorias,
        List<MovimientoEstadisticoDTO> gastos,
        List<MovimientoEstadisticoDTO> ingresos
    ) {
        return crearRepositorio(
            categorias,
            gastos,
            ingresos,
            (inicio, fin, tipo) -> List.of(),
            BigDecimal.ZERO,
            BigDecimal.ZERO,
            List.of(),
            List.of()
        );
    }

    private EstadisticasRepository crearRepositorio(
        List<GastoPorCategoriaDTO> categorias,
        List<MovimientoEstadisticoDTO> gastos,
        List<MovimientoEstadisticoDTO> ingresos,
        ConsultaPresupuestos consultaPresupuestos
    ) {
        return crearRepositorio(
            categorias,
            gastos,
            ingresos,
            consultaPresupuestos,
            BigDecimal.ZERO,
            BigDecimal.ZERO,
            List.of(),
            List.of()
        );
    }

    private EstadisticasRepository crearRepositorio(
        List<GastoPorCategoriaDTO> categorias,
        List<MovimientoEstadisticoDTO> gastos,
        List<MovimientoEstadisticoDTO> ingresos,
        ConsultaPresupuestos consultaPresupuestos,
        BigDecimal totalIngresos,
        BigDecimal totalGastos,
        List<MovimientoResumenDTO> gastosRecientes,
        List<MovimientoResumenDTO> ingresosRecientes
    ) {
        return new EstadisticasRepository() {
            @Override
            public BigDecimal obtenerTotalIngresos() {
                return totalIngresos;
            }

            @Override
            public BigDecimal obtenerTotalGastos() {
                return totalGastos;
            }

            @Override
            public List<MovimientoResumenDTO> obtenerUltimosGastos(
                Pageable pageable
            ) {
                return gastosRecientes;
            }

            @Override
            public List<MovimientoResumenDTO> obtenerUltimosIngresos(
                Pageable pageable
            ) {
                return ingresosRecientes;
            }

            @Override
            public List<GastoPorCategoriaDTO> obtenerGastosPorCategoria() {
                return categorias;
            }

            @Override
            public List<MovimientoEstadisticoDTO> obtenerMovimientosDeGasto() {
                return gastos;
            }

            @Override
            public List<MovimientoEstadisticoDTO> obtenerGastosEntreFechas(
                LocalDate inicio,
                LocalDate fin
            ) {
                return gastos.stream()
                    .filter(gasto ->
                        !gasto.fecha().isBefore(inicio)
                            && gasto.fecha().isBefore(fin)
                    )
                    .toList();
            }

            @Override
            public List<MovimientoEstadisticoDTO> obtenerMovimientosDeIngreso() {
                return ingresos;
            }

            @Override
            public List<PresupuestoCategoriaDTO> obtenerPresupuestosPorMes(
                LocalDate inicio,
                LocalDate fin,
                TipoMovimiento tipo
            ) {
                return consultaPresupuestos.obtener(inicio, fin, tipo);
            }
        };
    }

    @FunctionalInterface
    private interface ConsultaPresupuestos {
        List<PresupuestoCategoriaDTO> obtener(
            LocalDate inicio,
            LocalDate fin,
            TipoMovimiento tipo
        );
    }
}
