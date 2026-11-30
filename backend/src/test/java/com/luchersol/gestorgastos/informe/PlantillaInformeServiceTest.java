package com.luchersol.gestorgastos.informe;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyIterable;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class PlantillaInformeServiceTest {

    private PlantillaInformeRepository repository;
    private PlantillaInformeService service;

    @BeforeEach
    void prepararServicio() {
        repository = mock(PlantillaInformeRepository.class);
        service = new PlantillaInformeService(repository);
    }

    @Test
    void inicializaPlantillasIncluidasCuandoLaTablaEstaVacia() {
        when(repository.count()).thenReturn(0L);
        when(repository.saveAll(anyIterable())).thenAnswer(invocacion ->
            invocacion.getArgument(0)
        );
        when(repository.findAllByOrderByNombreAsc()).thenReturn(List.of());

        service.obtenerTodas();

        verify(repository).saveAll(anyIterable());
    }

    @Test
    void creaPlantillaPersonalizadaConConfiguracionPersistida() {
        ConfiguracionPlantillaInformeDTO configuracion =
            new ConfiguracionPlantillaInformeDTO(
                List.of("resumen"),
                List.of(),
                true,
                false,
                "conjunto"
            );
        when(repository.findByNombreIgnoreCase("Mi informe"))
            .thenReturn(Optional.empty());
        when(repository.save(any(PlantillaInforme.class))).thenAnswer(
            invocacion -> invocacion.getArgument(0)
        );

        PlantillaInformeDTO resultado = service.crear(
            new CrearPlantillaInformeDTO(" Mi informe ", configuracion)
        );

        assertEquals("Mi informe", resultado.nombre());
        assertEquals(configuracion, resultado.configuracion());
        assertFalse(resultado.archivada());
        assertTrue(resultado.personalizada());
        verify(repository).save(any(PlantillaInforme.class));
    }

    @Test
    void impideEliminarPlantillasIncluidas() {
        PlantillaInforme incluida = new PlantillaInforme(
            "Informe completo",
            """
                {"secciones":["resumen"],"estadisticas":[],"incluirGastos":true,
                "incluirIngresos":true,"formato":"conjunto"}
                """,
            false,
            false
        );
        when(repository.findById(1L)).thenReturn(Optional.of(incluida));

        ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> service.eliminar(1L)
        );

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        verify(repository, never()).delete(incluida);
    }

    @Test
    void archivaPlantillaYDevuelveLaConfiguracionPersistida() {
        PlantillaInforme personalizada = new PlantillaInforme(
            "Mi informe",
            """
                {"secciones":["resumen"],"estadisticas":[],"incluirGastos":true,
                "incluirIngresos":false,"formato":"conjunto"}
                """,
            false,
            true
        );
        when(repository.findById(2L)).thenReturn(Optional.of(personalizada));
        when(repository.save(personalizada)).thenReturn(personalizada);

        PlantillaInformeDTO resultado = service.actualizarEstado(
            2L,
            new EstadoPlantillaInformeDTO(true)
        );

        assertTrue(resultado.archivada());
        assertEquals(
            List.of("resumen"),
            resultado.configuracion().secciones()
        );
        verify(repository).save(personalizada);
    }
}
