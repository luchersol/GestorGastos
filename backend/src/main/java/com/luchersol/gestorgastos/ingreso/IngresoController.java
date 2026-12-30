package com.luchersol.gestorgastos.ingreso;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.luchersol.gestorgastos.categoria.Categoria;
import com.luchersol.gestorgastos.categoria.CategoriaService;
import com.luchersol.gestorgastos.dto.MovimientoDTO;
import com.luchersol.gestorgastos.gasto.GastoService;
import com.luchersol.gestorgastos.shared.base.BaseControllerDTO;

@RestController 
@RequestMapping("/api/ingresos")
public class IngresoController extends BaseControllerDTO<IngresoService, Ingreso, MovimientoDTO> {

    private final CategoriaService categoriaService;
    private final GastoService gastoService;

    protected IngresoController(
        IngresoService service,
        CategoriaService categoriaService,
        GastoService gastoService
    ) {
        super(service);
        this.categoriaService = categoriaService;
        this.gastoService = gastoService;
    }

    @Override
    protected Ingreso convertirToSave(MovimientoDTO dto) {
        Ingreso ingreso = dto.toIngreso();
        Categoria categoria = categoriaService.obtenerPorId(dto.getCategoriaId());
        ingreso.setCategoria(categoria);
        asignarGastoReembolsado(ingreso, dto);
        return ingreso;
    }

    @Override
    protected Ingreso convertirToUpdate(Long id, MovimientoDTO dto) {
        Ingreso ingreso = dto.toIngreso();
        Categoria categoria = categoriaService.obtenerPorId(dto.getCategoriaId());
        ingreso.setCategoria(categoria);
        asignarGastoReembolsado(ingreso, dto);
        return ingreso;
    }

    private void asignarGastoReembolsado(Ingreso ingreso, MovimientoDTO dto) {
        if (dto.getGastoReembolsoId() != null) {
            ingreso.setGastoReembolso(
                gastoService.obtenerPorId(dto.getGastoReembolsoId())
            );
        }
    }
    
}
