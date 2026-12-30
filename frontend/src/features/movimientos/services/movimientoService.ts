import gastoService from "./gastoService";
import ingresoService from "./ingresoService";
import api from "../../../services/api";

import type {
    Movimiento,
    TipoMovimiento
} from "../../../types/Movimiento";

type MovimientoDatos = {
    importe: number;
    concepto: string;
    fecha: string;
    categoriaId: number;
    observaciones?: string;
    gastoReembolsoId?: number | null;
};

type MovimientoCrear = MovimientoDatos & {
    tipo: TipoMovimiento;
};

const movimientoService = {

    async obtenerTodos(): Promise<Movimiento[]> {

        const respuesta = await Promise.all([
            gastoService.obtenerTodos(),
            ingresoService.obtenerTodos()
        ]);

        const importesReembolsados = new Map<number, number>();
        for (const ingreso of respuesta[1]) {
            if (ingreso.gastoReembolsoId != null) {
                importesReembolsados.set(
                    ingreso.gastoReembolsoId,
                    (importesReembolsados.get(ingreso.gastoReembolsoId) ?? 0) +
                        ingreso.importe
                );
            }
        }

        const movimientos: Movimiento[] = [
            ...respuesta[0].map(gasto => ({
                ...gasto,
                categoriaId: gasto.categoria?.id ?? gasto.categoriaId,
                observaciones: gasto.descripcion ?? gasto.observaciones,
                importeReembolsado:
                    importesReembolsados.get(gasto.id) ?? 0,
                tipo: "GASTO" as const
            })),
            ...respuesta[1].map(ingreso => ({
                ...ingreso,
                categoriaId: ingreso.categoria?.id ?? ingreso.categoriaId,
                observaciones: ingreso.descripcion ?? ingreso.observaciones,
                gastoReembolsoConcepto:
                    ingreso.gastoReembolsoId == null
                        ? undefined
                        : respuesta[0].find(
                            gasto => gasto.id === ingreso.gastoReembolsoId
                        )?.concepto ?? "Gasto asociado",
                tipo: "INGRESO" as const
            }))
        ];

        return movimientos.sort((a, b) =>
            b.fecha.localeCompare(a.fecha)
        );
    },

    async crear(movimiento: MovimientoCrear): Promise<void> {

        const { tipo, ...datos } = movimiento;
        const { observaciones, ...campos } = datos;
        const datosDTO = { ...campos, descripcion: observaciones };

        if (tipo === "GASTO") {
            await gastoService.crear(datosDTO);
        } else {
            await ingresoService.crear(datosDTO);
        }
    },

    async actualizar(
        id: number,
        movimiento: MovimientoCrear
    ): Promise<void> {

        const { tipo, ...datos } = movimiento;
        const { observaciones, ...campos } = datos;
        const datosDTO = { ...campos, descripcion: observaciones };

        if (tipo === "GASTO") {
            await gastoService.actualizar(id, datosDTO);
        } else {
            await ingresoService.actualizar(id, datosDTO);
        }
    },
    
    async eliminar(id: number, tipo: TipoMovimiento): Promise<void> {
        if (tipo === "GASTO") {
            await gastoService.eliminar(id);
        } else {
            await ingresoService.eliminar(id);
        }
    },

    async exportar(): Promise<Blob> {
        const respuesta = await api.get("/movimientos/exportar", {
            params: { nombre: "movimientos.csv" },
            responseType: "blob"
        });

        return respuesta.data;
    },

    async importar(file: File): Promise<void> {
        const formData = new FormData();
        formData.append("file", file);

        await api.post("/movimientos/importar", formData);
    }
};

export default movimientoService;
