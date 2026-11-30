package com.luchersol.gestorgastos.informe;

import java.util.List;
import java.util.Optional;

import com.luchersol.gestorgastos.shared.base.BaseRepository;

public interface PlantillaInformeRepository
    extends BaseRepository<PlantillaInforme> {

    List<PlantillaInforme> findAllByOrderByNombreAsc();

    Optional<PlantillaInforme> findByNombreIgnoreCase(String nombre);
}
