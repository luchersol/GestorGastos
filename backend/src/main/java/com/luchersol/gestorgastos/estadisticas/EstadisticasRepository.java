package com.luchersol.gestorgastos.estadisticas;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

import com.luchersol.gestorgastos.categoria.TipoMovimiento;
import com.luchersol.gestorgastos.estadisticas.dto.GastoPorCategoriaDTO;
import com.luchersol.gestorgastos.estadisticas.dto.MovimientoEstadisticoDTO;
import com.luchersol.gestorgastos.estadisticas.dto.MovimientoResumenDTO;
import com.luchersol.gestorgastos.estadisticas.dto.PresupuestoCategoriaDTO;
import com.luchersol.gestorgastos.gasto.Gasto;

/** Consultas de lectura optimizadas para las pantallas de estadísticas. */
public interface EstadisticasRepository extends Repository<Gasto, Long> {

    @Query("""
        SELECT COALESCE(SUM(i.importe), 0)
        FROM Ingreso i
        WHERE i.gastoReembolso IS NULL
        """)
    BigDecimal obtenerTotalIngresos();

    @Query("""
        SELECT COALESCE(SUM(
            g.importe - COALESCE((
                SELECT SUM(i.importe)
                FROM Ingreso i
                WHERE i.gastoReembolso.id = g.id
            ), 0)
        ), 0)
        FROM Gasto g
        """)
    BigDecimal obtenerTotalGastos();

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.dto.MovimientoResumenDTO(
            g.id,
            g.concepto,
            g.importe,
            g.fecha,
            g.categoria.id,
            g.categoria.nombre,
            'GASTO'
        )
        FROM Gasto g
        ORDER BY g.fecha DESC, g.id DESC
        """)
    List<MovimientoResumenDTO> obtenerUltimosGastos(Pageable pageable);

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.dto.MovimientoResumenDTO(
            i.id,
            i.concepto,
            i.importe,
            i.fecha,
            i.categoria.id,
            i.categoria.nombre,
            'INGRESO'
        )
        FROM Ingreso i
        WHERE i.gastoReembolso IS NULL
        ORDER BY i.fecha DESC, i.id DESC
        """)
    List<MovimientoResumenDTO> obtenerUltimosIngresos(Pageable pageable);

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.dto.GastoPorCategoriaDTO(
            c.nombre,
            c.color,
            SUM(
                g.importe - COALESCE((
                    SELECT SUM(i.importe)
                    FROM Ingreso i
                    WHERE i.gastoReembolso.id = g.id
                ), 0)
            )
        )
        FROM Gasto g
        JOIN g.categoria c
        GROUP BY c.id, c.nombre, c.color
        ORDER BY c.nombre
        """)
    List<GastoPorCategoriaDTO> obtenerGastosPorCategoria();

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.dto.PresupuestoCategoriaDTO(
            c.id,
            c.nombre,
            c.color,
            c.limiteMensual,
            COALESCE(SUM(
                g.importe - COALESCE((
                    SELECT SUM(i.importe)
                    FROM Ingreso i
                    WHERE i.gastoReembolso.id = g.id
                ), 0)
            ), 0)
        )
        FROM Categoria c
        LEFT JOIN Gasto g
            ON g.categoria = c
            AND g.fecha >= :fechaInicio
            AND g.fecha < :fechaFin
        WHERE c.tipo = :tipo
            AND c.limiteMensual IS NOT NULL
        GROUP BY c.id, c.nombre, c.color, c.limiteMensual
        ORDER BY c.nombre
        """)
    List<PresupuestoCategoriaDTO> obtenerPresupuestosPorMes(
        @Param("fechaInicio") LocalDate fechaInicio,
        @Param("fechaFin") LocalDate fechaFin,
        @Param("tipo") TipoMovimiento tipo
    );

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.dto.MovimientoEstadisticoDTO(
            g.fecha,
            g.importe - COALESCE((
                SELECT SUM(i.importe)
                FROM Ingreso i
                WHERE i.gastoReembolso.id = g.id
            ), 0)
        )
        FROM Gasto g
        ORDER BY g.fecha
        """)
    List<MovimientoEstadisticoDTO> obtenerMovimientosDeGasto();

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.dto.MovimientoEstadisticoDTO(
            g.fecha,
            g.importe - COALESCE((
                SELECT SUM(i.importe)
                FROM Ingreso i
                WHERE i.gastoReembolso.id = g.id
            ), 0)
        )
        FROM Gasto g
        WHERE g.fecha >= :fechaInicio
            AND g.fecha < :fechaFin
        ORDER BY g.fecha
        """)
    List<MovimientoEstadisticoDTO> obtenerGastosEntreFechas(
        @Param("fechaInicio") LocalDate fechaInicio,
        @Param("fechaFin") LocalDate fechaFin
    );

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.dto.MovimientoEstadisticoDTO(
            i.fecha,
            i.importe
        )
        FROM Ingreso i
        WHERE i.gastoReembolso IS NULL
        ORDER BY i.fecha
        """)
    List<MovimientoEstadisticoDTO> obtenerMovimientosDeIngreso();
}
