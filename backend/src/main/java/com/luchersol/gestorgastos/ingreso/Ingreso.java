package com.luchersol.gestorgastos.ingreso;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.luchersol.gestorgastos.gasto.Gasto;
import com.luchersol.gestorgastos.movimiento.Movimiento;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;


@Entity 
@Table(name = "ingresos")
public final class Ingreso extends Movimiento {

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "gasto_reembolso_id")
    private Gasto gastoReembolso;

    public Long getGastoReembolsoId() {
        return gastoReembolso == null ? null : gastoReembolso.getId();
    }

    public void setGastoReembolso(Gasto gastoReembolso) {
        this.gastoReembolso = gastoReembolso;
    }

    @Override
    protected <T> void actualizar(T otro) {
        super.actualizar(otro);
        if (otro instanceof Ingreso nuevoIngreso) {
            gastoReembolso = nuevoIngreso.gastoReembolso;
        }
    }
}
