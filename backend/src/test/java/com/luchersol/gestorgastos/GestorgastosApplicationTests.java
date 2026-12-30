package com.luchersol.gestorgastos;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.luchersol.gestorgastos.categoria.Categoria;
import com.luchersol.gestorgastos.categoria.CategoriaRepository;
import com.luchersol.gestorgastos.categoria.TipoMovimiento;
import com.luchersol.gestorgastos.estadisticas.EstadisticasService;
import com.luchersol.gestorgastos.gasto.Gasto;
import com.luchersol.gestorgastos.gasto.GastoRepository;
import com.luchersol.gestorgastos.gasto.GastoService;
import com.luchersol.gestorgastos.ingreso.Ingreso;
import com.luchersol.gestorgastos.ingreso.IngresoRepository;
import com.luchersol.gestorgastos.ingreso.IngresoService;

@SpringBootTest(properties = {
	"spring.datasource.url=jdbc:sqlite::memory:",
	"spring.jpa.hibernate.ddl-auto=create-drop"
})
class GestorgastosApplicationTests {

	@Autowired
	private EstadisticasService estadisticasService;

	@Autowired
	private CategoriaRepository categoriaRepository;

	@Autowired
	private GastoRepository gastoRepository;

	@Autowired
	private GastoService gastoService;

	@Autowired
	private IngresoRepository ingresoRepository;

	@Autowired
	private IngresoService ingresoService;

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

	@Test
	@Transactional
	void restaReembolsosDelGastoYNoLosCuentaComoIngresos() {
		var categoriaGasto = categoriaRepository.findByNombreAndTipo(
			"Otros gastos",
			TipoMovimiento.GASTO
		).orElseThrow();
		var categoriaIngreso = categoriaRepository.findByNombreAndTipo(
			"Otros ingresos",
			TipoMovimiento.INGRESO
		).orElseThrow();

		Gasto gasto = new Gasto();
		gasto.setConcepto("Pago compartido");
		gasto.setImporte(new BigDecimal("100.00"));
		gasto.setFecha(LocalDate.of(2026, 2, 1));
		gasto.setCategoria(categoriaGasto);
		gastoRepository.save(gasto);

		guardarIngreso("Bizum parcial 1", "25.00", categoriaIngreso, gasto);
		guardarIngreso("Bizum parcial 2", "15.00", categoriaIngreso, gasto);
		guardarIngreso("Ingreso ordinario", "200.00", categoriaIngreso, null);

		var resumen = estadisticasService.obtenerResumenFinanciero();
		assertEquals(0, new BigDecimal("200.00").compareTo(resumen.totalIngresos()));
		assertEquals(0, new BigDecimal("60.00").compareTo(resumen.totalGastos()));
		assertEquals(0, new BigDecimal("140.00").compareTo(resumen.balance()));

		var estadisticas = estadisticasService.obtenerEstadisticas();
		assertEquals(
			0,
			new BigDecimal("60.00").compareTo(
				estadisticas.resumenGastos().totalGastos()
			)
		);
		assertEquals(
			0,
			new BigDecimal("60.00").compareTo(
				estadisticas.gastosPorCategoria().get(0).importe()
			)
		);
		var febrero = estadisticas.comparacionMensual().stream()
			.filter(mes -> mes.mes().equals("feb 2026"))
			.findFirst()
			.orElseThrow();
		assertEquals(0, new BigDecimal("200.00").compareTo(febrero.ingresos()));
		assertEquals(0, new BigDecimal("60.00").compareTo(febrero.gastos()));

		Ingreso reembolsoExcesivo = new Ingreso();
		reembolsoExcesivo.setConcepto("Bizum superior al pendiente");
		reembolsoExcesivo.setImporte(new BigDecimal("61.00"));
		reembolsoExcesivo.setFecha(LocalDate.of(2026, 2, 2));
		reembolsoExcesivo.setCategoria(categoriaIngreso);
		reembolsoExcesivo.setGastoReembolso(gasto);
		assertThrows(
			ResponseStatusException.class,
			() -> ingresoService.guardar(reembolsoExcesivo)
		);

		Gasto gastoActualizado = new Gasto();
		gastoActualizado.setImporte(new BigDecimal("39.00"));
		assertThrows(
			ResponseStatusException.class,
			() -> gastoService.actualizar(gasto.getId(), gastoActualizado)
		);

		gastoService.eliminar(gasto.getId());
		assertTrue(ingresoRepository.findByGastoReembolso_Id(gasto.getId()).isEmpty());
		var resumenTrasEliminarGasto =
			estadisticasService.obtenerResumenFinanciero();
		assertEquals(
			0,
			new BigDecimal("240.00")
				.compareTo(resumenTrasEliminarGasto.totalIngresos())
		);
		assertEquals(
			0,
			BigDecimal.ZERO.compareTo(resumenTrasEliminarGasto.totalGastos())
		);
	}

	private void guardarIngreso(
		String concepto,
		String importe,
		Categoria categoria,
		Gasto gastoReembolso
	) {
		Ingreso ingreso = new Ingreso();
		ingreso.setConcepto(concepto);
		ingreso.setImporte(new BigDecimal(importe));
		ingreso.setFecha(LocalDate.of(2026, 2, 2));
		ingreso.setCategoria(categoria);
		ingreso.setGastoReembolso(gastoReembolso);
		ingresoService.guardar(ingreso);
	}

}
