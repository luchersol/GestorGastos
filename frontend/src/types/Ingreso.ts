import type { Categoria } from "./Categoria";

export interface Ingreso {
    id: number;
    importe: number;
    concepto: string;
    fecha: string;
    categoriaId: number;
    categoria?: Categoria;
    descripcion?: string;
    observaciones?: string;
    gastoReembolsoId?: number | null;
}
