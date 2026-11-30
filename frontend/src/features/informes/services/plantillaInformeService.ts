import api from "../../../services/api";

export type SeccionInforme =
    | "resumen"
    | "movimientos"
    | "categorias"
    | "estadisticas";
export type FormatoInforme = "conjunto" | "separado";
export type EstadisticaInforme =
    | "evolucionDiaria"
    | "comparacionMensual"
    | "mediaGasto"
    | "diaMayorGasto"
    | "gastosPorCategoria";

export interface ConfiguracionPlantillaInforme {
    secciones: SeccionInforme[];
    estadisticas: EstadisticaInforme[];
    incluirGastos: boolean;
    incluirIngresos: boolean;
    formato: FormatoInforme;
}

export interface PlantillaInforme extends ConfiguracionPlantillaInforme {
    id: number;
    nombre: string;
    archivada: boolean;
    personalizada: boolean;
}

interface PlantillaInformeResponse {
    id: number;
    nombre: string;
    configuracion: ConfiguracionPlantillaInforme;
    archivada: boolean;
    personalizada: boolean;
}

function convertirPlantilla(
    plantilla: PlantillaInformeResponse
): PlantillaInforme {
    return {
        id: plantilla.id,
        nombre: plantilla.nombre,
        ...plantilla.configuracion,
        archivada: plantilla.archivada,
        personalizada: plantilla.personalizada
    };
}

function esConfiguracionValida(
    valor: ConfiguracionPlantillaInforme
): boolean {
    const seccionesValidas = new Set([
        "resumen",
        "movimientos",
        "categorias",
        "estadisticas"
    ]);
    const estadisticasValidas = new Set([
        "evolucionDiaria",
        "comparacionMensual",
        "mediaGasto",
        "diaMayorGasto",
        "gastosPorCategoria"
    ]);

    return (
        Array.isArray(valor.secciones) &&
        valor.secciones.length > 0 &&
        valor.secciones.every(seccion => seccionesValidas.has(seccion)) &&
        Array.isArray(valor.estadisticas) &&
        valor.estadisticas.every(estadistica =>
            estadisticasValidas.has(estadistica)
        ) &&
        typeof valor.incluirGastos === "boolean" &&
        typeof valor.incluirIngresos === "boolean" &&
        (valor.formato === "conjunto" || valor.formato === "separado")
    );
}

function validarRespuesta(
    valor: unknown
): asserts valor is PlantillaInformeResponse[] {
    if (
        !Array.isArray(valor) ||
        valor.some(plantilla =>
            typeof plantilla !== "object" ||
            plantilla === null ||
            typeof plantilla.id !== "number" ||
            !Number.isSafeInteger(plantilla.id) ||
            typeof plantilla.nombre !== "string" ||
            typeof plantilla.archivada !== "boolean" ||
            typeof plantilla.personalizada !== "boolean" ||
            !plantilla.configuracion ||
            !esConfiguracionValida(plantilla.configuracion)
        )
    ) {
        throw new Error(
            "El backend devolvió una lista de plantillas no válida."
        );
    }
}

const plantillaInformeService = {
    async obtenerTodas(): Promise<PlantillaInforme[]> {
        const respuesta = await api.get<unknown>("/informes/plantillas");
        validarRespuesta(respuesta.data);
        return respuesta.data.map(convertirPlantilla);
    },

    async crear(
        nombre: string,
        configuracion: ConfiguracionPlantillaInforme
    ): Promise<PlantillaInforme> {
        const respuesta = await api.post<PlantillaInformeResponse>(
            "/informes/plantillas",
            { nombre, configuracion }
        );
        if (
            !respuesta.data ||
            typeof respuesta.data.id !== "number" ||
            !Number.isSafeInteger(respuesta.data.id) ||
            !esConfiguracionValida(respuesta.data.configuracion)
        ) {
            throw new Error(
                "El backend devolvió una plantilla creada no válida."
            );
        }
        return convertirPlantilla(respuesta.data);
    },

    async actualizarEstado(
        id: number,
        archivada: boolean
    ): Promise<PlantillaInforme> {
        const respuesta = await api.patch<PlantillaInformeResponse>(
            `/informes/plantillas/${encodeURIComponent(id)}`,
            { archivada }
        );
        if (
            !respuesta.data ||
            typeof respuesta.data.id !== "number" ||
            !Number.isSafeInteger(respuesta.data.id) ||
            !esConfiguracionValida(respuesta.data.configuracion)
        ) {
            throw new Error(
                "El backend devolvió una plantilla actualizada no válida."
            );
        }
        return convertirPlantilla(respuesta.data);
    },

    async eliminar(id: number): Promise<void> {
        await api.delete(`/informes/plantillas/${encodeURIComponent(id)}`);
    }
};

export default plantillaInformeService;
