package com.luchersol.gestorgastos.categoria;

import lombok.Getter;
import lombok.Setter;

@Getter 
@Setter 
public class CategoriaCSV {

    private String nombre;
    private String descripcion;
    private String color;
    private TipoMovimiento tipo;
    private Boolean activa = true;

}
