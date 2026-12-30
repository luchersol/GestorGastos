package com.luchersol.gestorgastos.ingreso;

import java.util.List;

import com.luchersol.gestorgastos.shared.base.BaseMovimientoRepository;

public interface IngresoRepository extends BaseMovimientoRepository<Ingreso> {
    List<Ingreso> findByGastoReembolso_Id(Long gastoId);
}
