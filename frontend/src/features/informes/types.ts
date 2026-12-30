import type { Categoria } from "../../types/Categoria";
import type { TipoMovimiento } from "../../types/Movimiento";

export interface MovimientoInforme {
    id: number;
    tipo: TipoMovimiento;
    fecha: string;
    concepto: string;
    importe: number;
    categoriaId: number;
    categoriaNombre: string;
    observaciones: string;
    gastoReembolsoId?: number | null;
}

export interface DatosInforme {
    movimientos: MovimientoInforme[];
    categorias: Categoria[];
    reembolsos: { gastoId: number; importe: number }[];
}
