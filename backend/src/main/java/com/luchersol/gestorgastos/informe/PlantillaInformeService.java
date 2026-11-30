package com.luchersol.gestorgastos.informe;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.luchersol.gestorgastos.shared.base.BaseService;

@Service
public class PlantillaInformeService
    extends BaseService<PlantillaInformeRepository, PlantillaInforme> {

    private static final List<String> TODAS_LAS_ESTADISTICAS = List.of(
        "evolucionDiaria",
        "comparacionMensual",
        "mediaGasto",
        "diaMayorGasto",
        "gastosPorCategoria"
    );

    private final ObjectMapper objectMapper = new ObjectMapper();

    public PlantillaInformeService(PlantillaInformeRepository repository) {
        super(repository);
    }

    @Transactional
    public List<PlantillaInformeDTO> obtenerTodas() {
        if (repository.count() == 0) {
            repository.saveAll(plantillasIniciales());
        }

        return repository.findAllByOrderByNombreAsc().stream()
            .map(this::convertirADTO)
            .toList();
    }

    @Transactional
    public PlantillaInformeDTO crear(CrearPlantillaInformeDTO solicitud) {
        String nombre = solicitud.nombre().trim();
        if (repository.findByNombreIgnoreCase(nombre).isPresent()) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Ya existe una plantilla con ese nombre."
            );
        }

        PlantillaInforme plantilla = new PlantillaInforme(
            nombre,
            serializar(solicitud.configuracion()),
            false,
            true
        );
        return convertirADTO(repository.save(plantilla));
    }

    @Transactional
    public PlantillaInformeDTO actualizarEstado(
        Long id,
        EstadoPlantillaInformeDTO solicitud
    ) {
        PlantillaInforme plantilla = super.obtenerPorId(id);
        plantilla.setArchivada(solicitud.archivada());
        return convertirADTO(repository.save(plantilla));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        PlantillaInforme plantilla = super.obtenerPorId(id);
        if (!plantilla.isPersonalizada()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Las plantillas incluidas solo se pueden archivar."
            );
        }
        repository.delete(plantilla);
    }

    private PlantillaInformeDTO convertirADTO(PlantillaInforme plantilla) {
        return new PlantillaInformeDTO(
            plantilla.getId(),
            plantilla.getNombre(),
            deserializar(plantilla.getConfiguracionJson()),
            plantilla.isArchivada(),
            plantilla.isPersonalizada()
        );
    }

    private String serializar(ConfiguracionPlantillaInformeDTO configuracion) {
        try {
            return objectMapper.writeValueAsString(configuracion);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(
                "No se pudo guardar la configuración de la plantilla.",
                e
            );
        }
    }

    private ConfiguracionPlantillaInformeDTO deserializar(String json) {
        try {
            return objectMapper.readValue(
                json,
                ConfiguracionPlantillaInformeDTO.class
            );
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(
                "La configuración almacenada de una plantilla no es válida.",
                e
            );
        }
    }

    private List<PlantillaInforme> plantillasIniciales() {
        return List.of(
            plantillaInicial(
                "Informe completo",
                List.of("resumen", "movimientos", "categorias", "estadisticas"),
                TODAS_LAS_ESTADISTICAS,
                "conjunto"
            ),
            plantillaInicial(
                "Movimientos",
                List.of("resumen", "movimientos"),
                List.of(),
                "conjunto"
            ),
            plantillaInicial(
                "Resumen financiero",
                List.of("resumen", "categorias", "estadisticas"),
                TODAS_LAS_ESTADISTICAS,
                "separado"
            )
        );
    }

    private PlantillaInforme plantillaInicial(
        String nombre,
        List<String> secciones,
        List<String> estadisticas,
        String formato
    ) {
        ConfiguracionPlantillaInformeDTO configuracion =
            new ConfiguracionPlantillaInformeDTO(
                secciones,
                estadisticas,
                true,
                true,
                formato
            );
        return new PlantillaInforme(
            nombre,
            serializar(configuracion),
            false,
            false
        );
    }
}
