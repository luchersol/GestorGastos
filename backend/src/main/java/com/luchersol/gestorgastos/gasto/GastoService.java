package com.luchersol.gestorgastos.gasto;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.luchersol.gestorgastos.ingreso.Ingreso;
import com.luchersol.gestorgastos.ingreso.IngresoRepository;
import com.luchersol.gestorgastos.shared.base.BaseService;


@Service 
public class GastoService extends BaseService<GastoRepository, Gasto> {

    private final IngresoRepository ingresoRepository;

    public GastoService(
        GastoRepository repository,
        IngresoRepository ingresoRepository
    ) {
        super(repository);
        this.ingresoRepository = ingresoRepository;
    }

    @Override
    @Transactional
    public Gasto actualizar(Long id, Gasto datos) {
        BigDecimal importeReembolsado = obtenerImporteReembolsado(id);
        if (importeReembolsado.compareTo(datos.getImporte()) > 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El importe del gasto no puede ser inferior a sus reembolsos."
            );
        }
        return super.actualizar(id, datos);
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        List<Ingreso> reembolsos =
            ingresoRepository.findByGastoReembolso_Id(id);
        for (Ingreso reembolso : reembolsos) {
            reembolso.setGastoReembolso(null);
        }
        ingresoRepository.saveAll(reembolsos);
        super.eliminar(id);
    }

    private BigDecimal obtenerImporteReembolsado(Long gastoId) {
        return ingresoRepository.findByGastoReembolso_Id(gastoId)
            .stream()
            .map(Ingreso::getImporte)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

}
