package com.luchersol.gestorgastos;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.luchersol.gestorgastos.categoria.CategoriaRepository;
import com.luchersol.gestorgastos.categoria.TipoMovimiento;
import com.luchersol.gestorgastos.estadisticas.EstadisticasService;
import com.luchersol.gestorgastos.gasto.Gasto;
import com.luchersol.gestorgastos.gasto.GastoRepository;
import com.luchersol.gestorgastos.ingreso.Ingreso;
import com.luchersol.gestorgastos.ingreso.IngresoRepository;

@SpringBootTest
class GestorgastosApplicationTests {

	@Autowired
	private EstadisticasService estadisticasService;

	@Autowired
	private CategoriaRepository categoriaRepository;

	@Autowired
	private GastoRepository gastoRepository;

	@Autowired
	private IngresoRepository ingresoRepository;

	@Test
	void contextLoads() {
	}

	@Test
	void obtieneResumenFinancieroSinMovimientos() {
		var resumen = estadisticasService.obtenerResumenFinanciero();

		assertEquals(BigDecimal.ZERO, resumen.totalIngresos());
		assertEquals(BigDecimal.ZERO, resumen.totalGastos());
		assertEquals(BigDecimal.ZERO, resumen.balance());
		assertTrue(resumen.movimientosRecientes().isEmpty());
	}

	@Test
	@Transactional
	void obtieneTotalesYMovimientosRecientesDesdeLaBaseDeDatos() {
		var categoriaGasto = categoriaRepository.findByNombreAndTipo(
			"Otros gastos",
			TipoMovimiento.GASTO
		).orElseThrow();
		var categoriaIngreso = categoriaRepository.findByNombreAndTipo(
			"Otros ingresos",
			TipoMovimiento.INGRESO
		).orElseThrow();

		Gasto gasto = new Gasto();
		gasto.setConcepto("Gasto de prueba");
		gasto.setImporte(new BigDecimal("25.50"));
		gasto.setFecha(LocalDate.of(2026, 2, 1));
		gasto.setCategoria(categoriaGasto);
		gastoRepository.save(gasto);

		Ingreso ingreso = new Ingreso();
		ingreso.setConcepto("Ingreso de prueba");
		ingreso.setImporte(new BigDecimal("100.00"));
		ingreso.setFecha(LocalDate.of(2026, 2, 2));
		ingreso.setCategoria(categoriaIngreso);
		ingresoRepository.save(ingreso);

		var resumen = estadisticasService.obtenerResumenFinanciero();

		assertEquals(
			0,
			new BigDecimal("100.00").compareTo(resumen.totalIngresos())
		);
		assertEquals(
			0,
			new BigDecimal("25.50").compareTo(resumen.totalGastos())
		);
		assertEquals(
			0,
			new BigDecimal("74.50").compareTo(resumen.balance())
		);
		assertEquals(2, resumen.movimientosRecientes().size());
		assertEquals("Ingreso de prueba", resumen.movimientosRecientes().get(0).concepto());
		assertEquals("INGRESO", resumen.movimientosRecientes().get(0).tipo());
		assertEquals("Otros ingresos", resumen.movimientosRecientes().get(0).categoriaNombre());
		assertEquals("Gasto de prueba", resumen.movimientosRecientes().get(1).concepto());
		assertEquals("GASTO", resumen.movimientosRecientes().get(1).tipo());
	}

}
