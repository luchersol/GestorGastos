package com.luchersol.gestorgastos.informe;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

import com.luchersol.gestorgastos.shared.base.BaseEntity;

@Entity
@Table(name = "plantillas_informe")
public class PlantillaInforme extends BaseEntity {

    @Column(nullable = false, length = 50)
    private String nombre;

    @Lob
    @Column(name = "configuracion_json", nullable = false, columnDefinition = "TEXT")
    private String configuracionJson;

    @Column(nullable = false)
    private boolean archivada;

    @Column(nullable = false)
    private boolean personalizada;

    protected PlantillaInforme() {
    }

    public PlantillaInforme(
        String nombre,
        String configuracionJson,
        boolean archivada,
        boolean personalizada
    ) {
        this.nombre = nombre;
        this.configuracionJson = configuracionJson;
        this.archivada = archivada;
        this.personalizada = personalizada;
    }

    public String getNombre() {
        return nombre;
    }

    public String getConfiguracionJson() {
        return configuracionJson;
    }

    public boolean isArchivada() {
        return archivada;
    }

    public boolean isPersonalizada() {
        return personalizada;
    }

    public void setArchivada(boolean archivada) {
        this.archivada = archivada;
    }

    @Override
    protected <T> void actualizar(T otro) {
        if (otro instanceof PlantillaInforme plantilla) {
            nombre = plantilla.nombre;
            configuracionJson = plantilla.configuracionJson;
            archivada = plantilla.archivada;
            personalizada = plantilla.personalizada;
        }
    }
}
