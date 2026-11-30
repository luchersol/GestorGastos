import api from "../../../services/api";
import type { Movimiento } from "../../../types/Movimiento";

export interface GastoPorCategoria {
    nombre: string;
    color: string | null;
    importe: number;
}

export interface BalanceDiario {
    fecha: string;
    balance: number;
}

export interface GastoDiario {
    fecha: string;
    importe: number;
}

export interface ResumenGastos {
    totalGastos: number;
    numeroGastos: number;
    gastoMedioPorMovimiento: number;
    gastoMedioMensual: number;
    mesMayorGasto: string | null;
    importeMesMayorGasto: number;
}

export interface PresupuestoCategoria {
    categoriaId: number;
    nombre: string;
    color: string | null;
    limiteMensual: number;
    gastoMes: number;
    disponible: number;
    excedido: number;
}

export interface EstadisticasMensuales {
    gastosDiarios: GastoDiario[];
    presupuestos: PresupuestoCategoria[];
}

export interface EstadisticasResponse {
    comparacionMensual: {
        mes: string;
        ingresos: number;
        gastos: number;
    }[];
    gastosPorCategoria: GastoPorCategoria[];
    evolucionBalance: {
        mes: string;
        balance: number;
    }[];
    evolucionDiariaBalance: BalanceDiario[];
    resumenGastos: ResumenGastos;
}

export interface ResumenFinanciero {
    totalIngresos: number;
    totalGastos: number;
    balance: number;
    movimientosRecientes: Movimiento[];
}

const estadisticasService = {
    async obtenerResumenFinanciero(): Promise<ResumenFinanciero> {
        const respuesta = await api.get<ResumenFinanciero>(
            "/estadisticas/resumen"
        );
        const resumen = respuesta.data;

        if (
            !resumen ||
            [
                resumen.totalIngresos,
                resumen.totalGastos,
                resumen.balance
            ].some(valor =>
                typeof valor !== "number" || !Number.isFinite(valor)
            ) ||
            !Array.isArray(resumen.movimientosRecientes) ||
            resumen.movimientosRecientes.some(movimiento =>
                !Number.isInteger(movimiento.id) ||
                !Number.isFinite(movimiento.importe) ||
                !Number.isInteger(movimiento.categoriaId) ||
                !movimiento.concepto ||
                !movimiento.fecha ||
                (movimiento.tipo !== "GASTO" &&
                    movimiento.tipo !== "INGRESO") ||
                !movimiento.categoriaNombre
            )
        ) {
            throw new Error(
                "La respuesta del backend no incluye un resumen financiero válido."
            );
        }

        return resumen;
    },

    async obtenerEstadisticas(): Promise<EstadisticasResponse> {
        const respuesta = await api.get<EstadisticasResponse>(
            "/estadisticas"
        );
        const resumenGastos = respuesta.data.resumenGastos;

        if (
            !resumenGastos ||
            [
                resumenGastos.totalGastos,
                resumenGastos.numeroGastos,
                resumenGastos.gastoMedioPorMovimiento,
                resumenGastos.gastoMedioMensual,
                resumenGastos.importeMesMayorGasto
            ].some(valor =>
                typeof valor !== "number" || !Number.isFinite(valor)
            )
        ) {
            throw new Error(
                "La respuesta del backend no incluye un resumen de gastos válido."
            );
        }

        return respuesta.data;
    },

    async obtenerEstadisticasMensuales(
        mes: string
    ): Promise<EstadisticasMensuales> {
        const respuesta = await api.get<EstadisticasMensuales>(
            "/estadisticas/mes",
            { params: { mes } }
        );
        const estadisticas = respuesta.data;

        if (
            !estadisticas ||
            !Array.isArray(estadisticas.gastosDiarios) ||
            !Array.isArray(estadisticas.presupuestos) ||
            estadisticas.gastosDiarios.some(gasto =>
                !/^\d{4}-\d{2}-\d{2}$/.test(gasto.fecha) ||
                typeof gasto.importe !== "number" ||
                !Number.isFinite(gasto.importe)
            ) ||
            estadisticas.presupuestos.some(presupuesto =>
                [
                    presupuesto.categoriaId,
                    presupuesto.limiteMensual,
                    presupuesto.gastoMes,
                    presupuesto.disponible,
                    presupuesto.excedido
                ].some(valor =>
                    typeof valor !== "number" || !Number.isFinite(valor)
                )
            )
        ) {
            throw new Error(
                "La respuesta del backend no incluye estadísticas mensuales válidas."
            );
        }

        return estadisticas;
    },
};

export default estadisticasService;
