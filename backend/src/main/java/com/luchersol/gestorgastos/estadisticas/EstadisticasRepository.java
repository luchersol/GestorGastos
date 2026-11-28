package com.luchersol.gestorgastos.estadisticas;

import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

import com.luchersol.gestorgastos.gasto.Gasto;

public interface EstadisticasRepository extends Repository<Gasto, Long> {

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.GastoPorCategoriaDTO(
            c.nombre,
            c.color,
            SUM(g.importe)
        )
        FROM Gasto g
        JOIN g.categoria c
        GROUP BY c.id, c.nombre, c.color
        ORDER BY c.nombre
        """)
    List<GastoPorCategoriaDTO> obtenerGastosPorCategoria();

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.MovimientoEstadisticoDTO(
            g.fecha,
            g.importe
        )
        FROM Gasto g
        ORDER BY g.fecha
        """)
    List<MovimientoEstadisticoDTO> obtenerMovimientosDeGasto();

    @Query("""
        SELECT new com.luchersol.gestorgastos.estadisticas.MovimientoEstadisticoDTO(
            i.fecha,
            i.importe
        )
        FROM Ingreso i
        ORDER BY i.fecha
        """)
    List<MovimientoEstadisticoDTO> obtenerMovimientosDeIngreso();
}
