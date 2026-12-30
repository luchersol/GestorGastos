package com.luchersol.gestorgastos.ingreso;

import java.math.BigDecimal;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.luchersol.gestorgastos.gasto.Gasto;
import com.luchersol.gestorgastos.gasto.GastoRepository;
import com.luchersol.gestorgastos.shared.base.BaseService;


@Service 
public class IngresoService extends BaseService<IngresoRepository, Ingreso> {

    private final GastoRepository gastoRepository;

    public IngresoService(
        IngresoRepository repository,
        GastoRepository gastoRepository
    ) {
        super(repository);
        this.gastoRepository = gastoRepository;
    }

    @Override
    @Transactional
    public Ingreso guardar(Ingreso ingreso) {
        validarReembolso(ingreso, null);
        return super.guardar(ingreso);
    }

    @Override
    @Transactional
    public Ingreso actualizar(Long id, Ingreso datos) {
        validarReembolso(datos, id);
        return super.actualizar(id, datos);
    }

    private void validarReembolso(Ingreso ingreso, Long ingresoExcluidoId) {
        Long gastoId = ingreso.getGastoReembolsoId();
        if (gastoId == null) {
            return;
        }

        Gasto gasto = gastoRepository.findById(gastoId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El gasto asociado al reembolso no existe."
            ));
        ingreso.setGastoReembolso(gasto);

        BigDecimal reembolsosExistentes = repository
            .findByGastoReembolso_Id(gastoId)
            .stream()
            .filter(existente ->
                ingresoExcluidoId == null
                    || !existente.getId().equals(ingresoExcluidoId)
            )
            .map(Ingreso::getImporte)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (reembolsosExistentes.add(ingreso.getImporte())
            .compareTo(gasto.getImporte()) > 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El importe total de los reembolsos no puede superar el gasto."
            );
        }
    }
    
}
