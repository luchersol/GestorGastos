import api from "../../../services/api";

export interface GastoPorCategoria {
    nombre: string;
    color: string | null;
    importe: number;
}

export interface BalanceDiario {
    fecha: string;
    balance: number;
}

export interface ResumenGastos {
    totalGastos: number;
    numeroGastos: number;
    gastoMedioPorMovimiento: number;
    gastoMedioMensual: number;
    mesMayorGasto: string | null;
    importeMesMayorGasto: number;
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

const estadisticasService = {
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
    }
};

export default estadisticasService;
