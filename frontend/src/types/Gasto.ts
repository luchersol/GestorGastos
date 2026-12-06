import type { Categoria } from "./Categoria";

export interface Gasto {
    id: number;
    importe: number;
    concepto: string;
    fecha: string;
    categoriaId: number;
    categoria?: Categoria;
    descripcion?: string;
    observaciones?: string;
}
