import { useEffect, useState } from "react";
import { Download, FileText, Trash2 } from "lucide-react";

import ConfirmDialog from "../../../components/common/ConfirmDialog";
import gastoService from "../../movimientos/services/gastoService";
import ingresoService from "../../movimientos/services/ingresoService";
import categoriaService from "../../categorias/services/categoriaService";
import plantillaInformeService, {
    type EstadisticaInforme,
    type FormatoInforme,
    type PlantillaInforme,
    type SeccionInforme
} from "../services/plantillaInformeService";

import type { Gasto } from "../../../types/Gasto";
import type { Ingreso } from "../../../types/Ingreso";
import type { Categoria } from "../../../types/Categoria";
import type { TipoMovimiento } from "../../../types/Movimiento";

import "./InformesPdfPage.css";

const estadisticasDisponibles: {
    id: EstadisticaInforme;
    titulo: string;
    descripcion: string;
}[] = [
    {
        id: "evolucionDiaria",
        titulo: "Gastos por día",
        descripcion: "Total gastado cada día del periodo."
    },
    {
        id: "comparacionMensual",
        titulo: "Comparativa mensual",
        descripcion: "Ingresos y gastos agrupados por mes."
    },
    {
        id: "mediaGasto",
        titulo: "Gasto medio",
        descripcion: "Media por movimiento de gasto."
    },
    {
        id: "diaMayorGasto",
        titulo: "Día de mayor gasto",
        descripcion: "Fecha con el mayor total diario."
    },
    {
        id: "gastosPorCategoria",
        titulo: "Gastos por categoría",
        descripcion: "Distribución del gasto por categoría."
    }
];

interface MovimientoInforme {
    id: number;
    tipo: TipoMovimiento;
    fecha: string;
    concepto: string;
    importe: number;
    categoriaId: number;
    categoriaNombre: string;
    observaciones: string;
}

interface DatosInforme {
    movimientos: MovimientoInforme[];
    categorias: Categoria[];
}

const secciones: {
    id: SeccionInforme;
    titulo: string;
    descripcion: string;
}[] = [
    {
        id: "resumen",
        titulo: "Resumen",
        descripcion: "Totales de ingresos, gastos, balance y movimientos."
    },
    {
        id: "movimientos",
        titulo: "Movimientos",
        descripcion: "Detalle de gastos e ingresos con fecha y categoría."
    },
    {
        id: "categorias",
        titulo: "Categorías",
        descripcion: "Categorías, estado, límites y totales del periodo."
    },
    {
        id: "estadisticas",
        titulo: "Estadísticas",
        descripcion: "Elige métricas concretas y agrúpalas en tu informe."
    }
];

const CLAVE_PLANTILLAS = "gestorgastos.informes.plantillas";
const CLAVE_MIGRACION_PLANTILLAS =
    "gestorgastos.informes.plantillas-migradas";

type PlantillaInformeLegada = Omit<PlantillaInforme, "id"> & { id: string };

const PLANTILLAS_INICIALES: PlantillaInformeLegada[] = [
    {
        id: "completa",
        nombre: "Informe completo",
        secciones: ["resumen", "movimientos", "categorias", "estadisticas"],
        estadisticas: estadisticasDisponibles.map(item => item.id),
        incluirGastos: true,
        incluirIngresos: true,
        formato: "conjunto",
        archivada: false,
        personalizada: false
    },
    {
        id: "movimientos",
        nombre: "Movimientos",
        secciones: ["resumen", "movimientos"],
        estadisticas: [],
        incluirGastos: true,
        incluirIngresos: true,
        formato: "conjunto",
        archivada: false,
        personalizada: false
    },
    {
        id: "financiera",
        nombre: "Resumen financiero",
        secciones: ["resumen", "categorias", "estadisticas"],
        estadisticas: estadisticasDisponibles.map(item => item.id),
        incluirGastos: true,
        incluirIngresos: true,
        formato: "separado",
        archivada: false,
        personalizada: false
    }
];

const configuracionInicial = PLANTILLAS_INICIALES[0];

const formatoEuro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
});

function esSeccionInforme(valor: unknown): valor is SeccionInforme {
    return valor === "resumen" ||
        valor === "movimientos" ||
        valor === "categorias" ||
        valor === "estadisticas";
}

function esEstadisticaInforme(valor: unknown): valor is EstadisticaInforme {
    return valor === "evolucionDiaria" ||
        valor === "comparacionMensual" ||
        valor === "mediaGasto" ||
        valor === "diaMayorGasto" ||
        valor === "gastosPorCategoria";
}

function esPlantillaInformeLegada(
    valor: unknown
): valor is PlantillaInformeLegada {
    if (typeof valor !== "object" || valor === null) {
        return false;
    }

    const plantilla = valor as Record<string, unknown>;
    return typeof plantilla.id === "string" &&
        typeof plantilla.nombre === "string" &&
        Array.isArray(plantilla.secciones) &&
        plantilla.secciones.every(esSeccionInforme) &&
        (
            plantilla.estadisticas === undefined ||
            (
                Array.isArray(plantilla.estadisticas) &&
                plantilla.estadisticas.every(esEstadisticaInforme)
            )
        ) &&
        typeof plantilla.incluirGastos === "boolean" &&
        typeof plantilla.incluirIngresos === "boolean" &&
        (plantilla.formato === "conjunto" || plantilla.formato === "separado") &&
        typeof plantilla.archivada === "boolean" &&
        typeof plantilla.personalizada === "boolean";
}

function leerPlantillasGuardadas(): {
    plantillas: PlantillaInformeLegada[];
    error: string;
    existe: boolean;
} {
    try {
        const guardadas = window.localStorage.getItem(CLAVE_PLANTILLAS);
        if (guardadas === null) {
            return { plantillas: [], error: "", existe: false };
        }

        const resultado: unknown = JSON.parse(guardadas);
        if (
            !Array.isArray(resultado) ||
            !resultado.every(esPlantillaInformeLegada) ||
            new Set(resultado.map(plantilla => plantilla.id)).size !==
                resultado.length
        ) {
            throw new Error("El formato de las plantillas guardadas no es válido.");
        }

        const plantillasCompatibles = resultado.map(plantilla => ({
            ...plantilla,
            estadisticas: plantilla.estadisticas ??
                (
                    plantilla.secciones.includes("estadisticas")
                        ? estadisticasDisponibles.map(item => item.id)
                        : []
                )
        }));
        return { plantillas: plantillasCompatibles, error: "", existe: true };
    } catch (e) {
        console.error("No se pudieron leer las plantillas de informes:", e);
        return {
            plantillas: PLANTILLAS_INICIALES,
            error: "No se pudieron migrar las plantillas antiguas guardadas en este dispositivo.",
            existe: true
        };
    }
}

function formatearFecha(fecha: string) {
    return new Intl.DateTimeFormat("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    }).format(new Date(`${fecha}T12:00:00`));
}

function dentroDelPeriodo(fecha: string, desde: string, hasta: string) {
    return (!desde || fecha >= desde) && (!hasta || fecha <= hasta);
}

function normalizarMovimiento(
    movimiento: Gasto | Ingreso,
    tipo: TipoMovimiento,
    categorias: Map<number, string>
): MovimientoInforme {
    return {
        id: movimiento.id,
        tipo,
        fecha: movimiento.fecha,
        concepto: movimiento.concepto,
        importe: movimiento.importe,
        categoriaId: movimiento.categoriaId,
        categoriaNombre:
            movimiento.categoria?.nombre ??
            categorias.get(movimiento.categoriaId) ??
            "Sin categoría",
        observaciones:
            movimiento.descripcion ?? movimiento.observaciones ?? ""
    };
}

function tablaMovimientos(movimientos: MovimientoInforme[], incluirTipo: boolean) {
    return (
        <div className="pdf-report-table-wrap">
            <table className="pdf-report-table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        {incluirTipo && <th>Tipo</th>}
                        <th>Concepto</th>
                        <th>Categoría</th>
                        <th className="pdf-report-number">Importe</th>
                        <th>Observaciones</th>
                    </tr>
                </thead>
                <tbody>
                    {movimientos.length === 0 ? (
                        <tr>
                            <td colSpan={incluirTipo ? 6 : 5}>
                                No hay movimientos en el periodo seleccionado.
                            </td>
                        </tr>
                    ) : (
                        movimientos.map(movimiento => (
                            <tr key={`${movimiento.tipo}-${movimiento.id}`}>
                                <td>{formatearFecha(movimiento.fecha)}</td>
                                {incluirTipo && (
                                    <td>{movimiento.tipo === "GASTO" ? "Gasto" : "Ingreso"}</td>
                                )}
                                <td>{movimiento.concepto}</td>
                                <td>{movimiento.categoriaNombre}</td>
                                <td className="pdf-report-number">
                                    {formatoEuro.format(movimiento.importe)}
                                </td>
                                <td>{movimiento.observaciones || "—"}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

function InformesPdfPage() {
    const [plantillas, setPlantillas] = useState<PlantillaInforme[]>([]);
    const [plantillaSeleccionadaId, setPlantillaSeleccionadaId] =
        useState<number | "personalizada">("personalizada");
    const [errorPlantillas, setErrorPlantillas] = useState("");
    const [avisoPlantillas, setAvisoPlantillas] = useState("");
    const [cargandoPlantillas, setCargandoPlantillas] = useState(true);
    const [plantillaAEliminar, setPlantillaAEliminar] =
        useState<PlantillaInforme | null>(null);
    const [mostrarArchivadas, setMostrarArchivadas] = useState(false);
    const [mostrarFormularioPlantilla, setMostrarFormularioPlantilla] =
        useState(false);
    const [nombreNuevaPlantilla, setNombreNuevaPlantilla] = useState("");
    const [seccionesSeleccionadas, setSeccionesSeleccionadas] =
        useState<SeccionInforme[]>(configuracionInicial.secciones);
    const [estadisticasSeleccionadas, setEstadisticasSeleccionadas] =
        useState<EstadisticaInforme[]>(configuracionInicial.estadisticas);
    const [incluirGastos, setIncluirGastos] =
        useState(configuracionInicial.incluirGastos);
    const [incluirIngresos, setIncluirIngresos] =
        useState(configuracionInicial.incluirIngresos);
    const [formato, setFormato] =
        useState<FormatoInforme>(configuracionInicial.formato);
    const [desde, setDesde] = useState("");
    const [hasta, setHasta] = useState("");
    const [nombreInforme, setNombreInforme] = useState("Informe de gastos");
    const [informe, setInforme] = useState<DatosInforme | null>(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        async function cargarPlantillas() {
            try {
                setCargandoPlantillas(true);
                let resultado = await plantillaInformeService.obtenerTodas();

                try {
                    if (
                        window.localStorage.getItem(
                            CLAVE_MIGRACION_PLANTILLAS
                        ) !== "1"
                    ) {
                        const legado = leerPlantillasGuardadas();
                        if (legado.error) {
                            setErrorPlantillas(legado.error);
                        } else if (legado.existe) {
                            for (const anterior of legado.plantillas) {
                                const remota = resultado.find(plantilla =>
                                    plantilla.nombre.localeCompare(
                                        anterior.nombre,
                                        "es",
                                        { sensitivity: "base" }
                                    ) === 0
                                );

                                if (anterior.personalizada) {
                                    const plantillaMigrada = remota ??
                                        await plantillaInformeService.crear(
                                            anterior.nombre,
                                            {
                                                secciones: anterior.secciones,
                                                estadisticas:
                                                    anterior.estadisticas,
                                                incluirGastos:
                                                    anterior.incluirGastos,
                                                incluirIngresos:
                                                    anterior.incluirIngresos,
                                                formato: anterior.formato
                                            }
                                        );
                                    if (
                                        anterior.archivada !==
                                        plantillaMigrada.archivada
                                    ) {
                                        await plantillaInformeService.actualizarEstado(
                                            plantillaMigrada.id,
                                            anterior.archivada
                                        );
                                    }
                                } else if (
                                    remota &&
                                    anterior.archivada !== remota.archivada
                                ) {
                                    await plantillaInformeService.actualizarEstado(
                                        remota.id,
                                        anterior.archivada
                                    );
                                }
                            }
                            window.localStorage.removeItem(CLAVE_PLANTILLAS);
                            window.localStorage.setItem(
                                CLAVE_MIGRACION_PLANTILLAS,
                                "1"
                            );
                            resultado =
                                await plantillaInformeService.obtenerTodas();
                        } else {
                            window.localStorage.setItem(
                                CLAVE_MIGRACION_PLANTILLAS,
                                "1"
                            );
                        }
                    }
                } catch (e) {
                    console.error(
                        "No se pudieron migrar las plantillas locales:",
                        e
                    );
                    setErrorPlantillas(
                        "Las plantillas del servidor están disponibles, pero no se pudo completar la migración local."
                    );
                }

                if (activo) {
                    setPlantillas(resultado);
                    const seleccionInicial =
                        resultado.find(
                            plantilla =>
                                plantilla.nombre ===
                                    configuracionInicial.nombre &&
                                !plantilla.archivada
                        ) ??
                        resultado.find(plantilla => !plantilla.archivada);
                    if (seleccionInicial) {
                        setPlantillaSeleccionadaId(seleccionInicial.id);
                        setSeccionesSeleccionadas(
                            seleccionInicial.secciones
                        );
                        setEstadisticasSeleccionadas(
                            seleccionInicial.estadisticas
                        );
                        setIncluirGastos(seleccionInicial.incluirGastos);
                        setIncluirIngresos(
                            seleccionInicial.incluirIngresos
                        );
                        setFormato(seleccionInicial.formato);
                    } else {
                        setPlantillaSeleccionadaId("personalizada");
                    }
                }
            } catch (e) {
                console.error("Error al cargar plantillas de informes:", e);
                if (activo) {
                    setErrorPlantillas(
                        "No se pudieron cargar o migrar las plantillas. Comprueba la conexión con el servidor e inténtalo de nuevo."
                    );
                }
            } finally {
                if (activo) {
                    setCargandoPlantillas(false);
                }
            }
        }

        void cargarPlantillas();

        return () => {
            activo = false;
        };
    }, []);

    const seccionSeleccionada = (seccion: SeccionInforme) =>
        seccionesSeleccionadas.includes(seccion);

    function seleccionarPlantilla(plantilla: PlantillaInforme) {
        setPlantillaSeleccionadaId(plantilla.id);
        setSeccionesSeleccionadas(plantilla.secciones);
        setEstadisticasSeleccionadas(plantilla.estadisticas);
        setIncluirGastos(plantilla.incluirGastos);
        setIncluirIngresos(plantilla.incluirIngresos);
        setFormato(plantilla.formato);
        setInforme(null);
        setError("");
        setAvisoPlantillas("");
    }

    function marcarConfiguracionPersonalizada() {
        setPlantillaSeleccionadaId("personalizada");
        setAvisoPlantillas("");
    }

    function alternarSeccion(seccion: SeccionInforme) {
        marcarConfiguracionPersonalizada();
        setErrorPlantillas("");
        setSeccionesSeleccionadas(actual =>
            actual.includes(seccion)
                ? actual.filter(item => item !== seccion)
                : [...actual, seccion]
        );
        setInforme(null);
    }

    function alternarEstadistica(estadistica: EstadisticaInforme) {
        marcarConfiguracionPersonalizada();
        setErrorPlantillas("");
        setEstadisticasSeleccionadas(actual =>
            actual.includes(estadistica)
                ? actual.filter(item => item !== estadistica)
                : [...actual, estadistica]
        );
        setInforme(null);
    }

    async function actualizarArchivoPlantilla(
        plantilla: PlantillaInforme,
        archivada: boolean
    ) {
        setErrorPlantillas("");
        setAvisoPlantillas("");
        setCargandoPlantillas(true);
        try {
            const actualizada =
                await plantillaInformeService.actualizarEstado(
                    plantilla.id,
                    archivada
                );
            setPlantillas(actuales =>
                actuales.map(item =>
                    item.id === actualizada.id ? actualizada : item
                )
            );
            setAvisoPlantillas(
                archivada ? "Plantilla archivada." : "Plantilla restaurada."
            );
            if (archivada && plantillaSeleccionadaId === plantilla.id) {
                setPlantillaSeleccionadaId("personalizada");
            }
        } catch (e) {
            console.error("No se pudo actualizar la plantilla:", e);
            setErrorPlantillas(
                "No se pudo actualizar la plantilla en la base de datos."
            );
        } finally {
            setCargandoPlantillas(false);
        }
    }

    async function confirmarEliminarPlantilla() {
        if (!plantillaAEliminar?.personalizada) {
            return;
        }

        const eliminada = plantillaAEliminar;
        setPlantillaAEliminar(null);
        setCargandoPlantillas(true);
        setErrorPlantillas("");
        setAvisoPlantillas("");
        try {
            await plantillaInformeService.eliminar(eliminada.id);
            setPlantillas(actuales =>
                actuales.filter(item => item.id !== eliminada.id)
            );
            if (plantillaSeleccionadaId === eliminada.id) {
                setPlantillaSeleccionadaId("personalizada");
            }
            setAvisoPlantillas(
                `Plantilla "${eliminada.nombre}" eliminada.`
            );
        } catch (e) {
            console.error("No se pudo eliminar la plantilla:", e);
            setErrorPlantillas(
                "No se pudo eliminar la plantilla de la base de datos."
            );
        } finally {
            setCargandoPlantillas(false);
        }
    }

    async function guardarNuevaPlantilla() {
        const nombre = nombreNuevaPlantilla.trim();
        if (!nombre) {
            setErrorPlantillas("Escribe un nombre para la plantilla.");
            return;
        }
        if (seccionesSeleccionadas.length === 0) {
            setErrorPlantillas(
                "Selecciona al menos una sección antes de guardar la plantilla."
            );
            return;
        }
        if (
            seccionesSeleccionadas.includes("estadisticas") &&
            estadisticasSeleccionadas.length === 0
        ) {
            setErrorPlantillas(
                "Selecciona al menos una estadística antes de guardar la plantilla."
            );
            return;
        }
        if (
            plantillas.some(plantilla =>
                plantilla.nombre.localeCompare(nombre, "es", {
                    sensitivity: "base"
                }) === 0
            )
        ) {
            setErrorPlantillas("Ya existe una plantilla con ese nombre.");
            return;
        }

        setCargandoPlantillas(true);
        setErrorPlantillas("");
        try {
            const nuevaPlantilla = await plantillaInformeService.crear(
                nombre,
                {
                    secciones: [...seccionesSeleccionadas],
                    estadisticas: [...estadisticasSeleccionadas],
                    incluirGastos,
                    incluirIngresos,
                    formato
                }
            );
            setPlantillas(actuales => [...actuales, nuevaPlantilla]);
            setPlantillaSeleccionadaId(nuevaPlantilla.id);
            setAvisoPlantillas("Plantilla guardada en la base de datos.");
            setMostrarFormularioPlantilla(false);
            setNombreNuevaPlantilla("");
        } catch (e) {
            console.error("No se pudo guardar la plantilla:", e);
            setErrorPlantillas(
                "No se pudo guardar la plantilla. Puede que ya exista otra con ese nombre."
            );
        } finally {
            setCargandoPlantillas(false);
        }
    }

    async function generarVistaPrevia() {
        setError("");
        setInforme(null);

        if (seccionesSeleccionadas.length === 0) {
            setError("Selecciona al menos una sección para el informe.");
            return;
        }
        if (desde && hasta && desde > hasta) {
            setError("La fecha de inicio no puede ser posterior a la fecha final.");
            return;
        }
        if (
            seccionSeleccionada("estadisticas") &&
            estadisticasSeleccionadas.length === 0
        ) {
            setError(
                "Selecciona al menos una estadística para incluir en el informe."
            );
            return;
        }

        const requiereMovimientos =
            seccionSeleccionada("movimientos") ||
            seccionSeleccionada("resumen") ||
            seccionSeleccionada("estadisticas");
        if (requiereMovimientos && !incluirGastos && !incluirIngresos) {
            setError("Selecciona gastos, ingresos o ambos tipos de movimiento.");
            return;
        }
        const necesitaDatosMovimiento = requiereMovimientos ||
            (
                seccionSeleccionada("categorias") &&
                (incluirGastos || incluirIngresos)
            );
        const necesitaCategorias =
            seccionSeleccionada("categorias") ||
            seccionSeleccionada("movimientos") ||
            seccionSeleccionada("estadisticas");

        setCargando(true);
        try {
            const [gastos, ingresos, categorias] = await Promise.all([
                necesitaDatosMovimiento && incluirGastos
                    ? gastoService.obtenerTodos()
                    : Promise.resolve([] as Gasto[]),
                necesitaDatosMovimiento && incluirIngresos
                    ? ingresoService.obtenerTodos()
                    : Promise.resolve([] as Ingreso[]),
                necesitaCategorias
                    ? categoriaService.obtenerTodos()
                    : Promise.resolve([] as Categoria[])
            ]);

            const nombresCategorias = new Map<number, string>();
            for (const categoria of categorias) {
                nombresCategorias.set(categoria.id, categoria.nombre);
            }
            const movimientos = [
                ...gastos.map(gasto =>
                    normalizarMovimiento(gasto, "GASTO", nombresCategorias)
                ),
                ...ingresos.map(ingreso =>
                    normalizarMovimiento(ingreso, "INGRESO", nombresCategorias)
                )
            ]
                .filter(movimiento =>
                    dentroDelPeriodo(movimiento.fecha, desde, hasta)
                )
                .sort((a, b) =>
                    b.fecha.localeCompare(a.fecha) ||
                    a.concepto.localeCompare(b.concepto, "es")
                );

            setInforme({ movimientos, categorias });
        } catch (e) {
            console.error("Error al preparar el informe PDF:", e);
            setError("No se han podido cargar los datos del informe.");
        } finally {
            setCargando(false);
        }
    }

    function imprimirInforme() {
        const tituloAnterior = document.title;
        const nombreSeguro = nombreInforme.trim().replace(/[\\/:*?"<>|]/g, "-");
        document.title = nombreSeguro || "Informe de gastos";
        window.print();
        document.title = tituloAnterior;
    }

    const movimientos = informe?.movimientos ?? [];
    const gastos = movimientos.filter(movimiento => movimiento.tipo === "GASTO");
    const ingresos = movimientos.filter(movimiento => movimiento.tipo === "INGRESO");
    const totalGastos = gastos.reduce((total, gasto) => total + gasto.importe, 0);
    const totalIngresos = ingresos.reduce((total, ingreso) => total + ingreso.importe, 0);
    const totalesPorCategoria = new Map<
        number,
        { nombre: string; importe: number }
    >();
    for (const gasto of gastos) {
        const totalActual = totalesPorCategoria.get(gasto.categoriaId);
        totalesPorCategoria.set(gasto.categoriaId, {
            nombre: gasto.categoriaNombre,
            importe: (totalActual?.importe ?? 0) + gasto.importe
        });
    }
    const gastosPorCategoria = [...totalesPorCategoria.entries()]
        .map(([id, categoria]) => ({ id, ...categoria }))
        .sort((a, b) => b.importe - a.importe);
    const mayorGastoDia = new Map<string, number>();
    for (const gasto of gastos) {
        mayorGastoDia.set(
            gasto.fecha,
            (mayorGastoDia.get(gasto.fecha) ?? 0) + gasto.importe
        );
    }
    const [fechaMayorGasto] = [...mayorGastoDia.entries()]
        .sort((a, b) => b[1] - a[1])[0] ?? [];
    const importeMayorGastoDia = fechaMayorGasto
        ? mayorGastoDia.get(fechaMayorGasto) ?? 0
        : 0;
    const importeMaximoCategoria = gastosPorCategoria[0]?.importe ?? 0;
    const totalesPorMes = new Map<
        string,
        { ingresos: number; gastos: number }
    >();
    for (const movimiento of movimientos) {
        const mes = movimiento.fecha.slice(0, 7);
        const totales = totalesPorMes.get(mes) ?? {
            ingresos: 0,
            gastos: 0
        };
        if (movimiento.tipo === "GASTO") {
            totales.gastos += movimiento.importe;
        } else {
            totales.ingresos += movimiento.importe;
        }
        totalesPorMes.set(mes, totales);
    }
    const comparacionMensual = [...totalesPorMes.entries()]
        .sort(([mesA], [mesB]) => mesA.localeCompare(mesB));
    const totalDiaMaximo = Math.max(0, ...mayorGastoDia.values());
    const gastosPorDia = [...mayorGastoDia.entries()]
        .sort(([fechaA], [fechaB]) => fechaA.localeCompare(fechaB));

    const movimientosPorCategoria = (categoriaId: number, tipo: TipoMovimiento) =>
        movimientos
            .filter(movimiento =>
                movimiento.categoriaId === categoriaId &&
                movimiento.tipo === tipo
            )
            .reduce((total, movimiento) => total + movimiento.importe, 0);

    const seccionesInforme = secciones.filter(seccion =>
        seccionSeleccionada(seccion.id)
    );
    const nombrePlantillaSeleccionada =
        plantillaSeleccionadaId === "personalizada"
            ? "Configuración personalizada"
            : plantillas.find(
                plantilla => plantilla.id === plantillaSeleccionadaId
            )?.nombre ?? "Configuración personalizada";

    return (
        <section className="page pdf-report-page">
            <header className="page-heading">
                <div>
                    <h1>Informes PDF</h1>
                    <p>
                        Configura y prepara un informe descargable de tus finanzas.
                    </p>
                </div>
            </header>

            <section className="content-card pdf-report-config">
                <div className="pdf-report-card-heading">
                    <div className="pdf-report-icon">
                        <FileText size={22} />
                    </div>
                    <div>
                        <h2>Configura tu informe</h2>
                        <p>Elige una plantilla y ajusta exactamente qué incluir.</p>
                    </div>
                </div>

                <fieldset className="pdf-report-fieldset">
                    <legend>Plantillas</legend>
                    <div className="pdf-template-heading">
                        <p>Selecciona una plantilla o guarda tu propia configuración.</p>
                        <div className="pdf-template-actions">
                            <button
                                type="button"
                                className="button button-secondary"
                                disabled={cargando || cargandoPlantillas}
                                onClick={() =>
                                    setMostrarArchivadas(actual => !actual)
                                }
                            >
                                {mostrarArchivadas
                                    ? "Ocultar archivadas"
                                    : `Ver archivadas (${
                                        plantillas.filter(item => item.archivada).length
                                    })`}
                            </button>
                            <button
                                type="button"
                                className="button button-secondary"
                                disabled={cargando || cargandoPlantillas}
                                onClick={() => {
                                    setMostrarFormularioPlantilla(actual => !actual);
                                    setNombreNuevaPlantilla("");
                                    setErrorPlantillas("");
                                }}
                            >
                                {mostrarFormularioPlantilla
                                    ? "Cancelar"
                                    : "Guardar configuración"}
                            </button>
                        </div>
                    </div>
                    <div className="pdf-template-grid">
                        {plantillas
                            .filter(plantilla => !plantilla.archivada)
                            .map(plantilla => (
                                <article
                                    className={`pdf-template-card ${
                                        plantillaSeleccionadaId === plantilla.id
                                            ? "selected"
                                            : ""
                                    }`}
                                    key={plantilla.id}
                                >
                                    <label className="pdf-template-option">
                                        <input
                                            type="radio"
                                            name="plantilla-informe"
                                            checked={
                                                plantillaSeleccionadaId ===
                                                plantilla.id
                                            }
                                            disabled={cargando || cargandoPlantillas}
                                            onChange={() =>
                                                seleccionarPlantilla(plantilla)
                                            }
                                        />
                                        <span>
                                            <strong>{plantilla.nombre}</strong>
                                            <small>
                                                {plantilla.secciones.length} secciones ·{" "}
                                                {plantilla.estadisticas.length} estadísticas ·{" "}
                                                {[
                                                    plantilla.incluirGastos
                                                        ? "gastos"
                                                        : "",
                                                    plantilla.incluirIngresos
                                                        ? "ingresos"
                                                        : ""
                                                ].filter(Boolean).join(" y ") ||
                                                    "sin movimientos"}
                                            </small>
                                            <small>
                                                {plantilla.personalizada
                                                    ? "Plantilla guardada por ti"
                                                    : "Plantilla incluida"}
                                            </small>
                                        </span>
                                    </label>
                                    <div className="pdf-template-card-actions">
                                        <button
                                            type="button"
                                            className="pdf-template-archive"
                                            disabled={cargando || cargandoPlantillas}
                                            aria-label={`Archivar plantilla ${plantilla.nombre}`}
                                            onClick={() =>
                                                void actualizarArchivoPlantilla(
                                                    plantilla,
                                                    true
                                                )
                                            }
                                        >
                                            Archivar
                                        </button>
                                        {plantilla.personalizada && (
                                            <button
                                                type="button"
                                                className="pdf-template-delete"
                                                disabled={cargando || cargandoPlantillas}
                                                aria-label={`Eliminar plantilla ${plantilla.nombre}`}
                                                title="Eliminar plantilla"
                                                onClick={() =>
                                                    setPlantillaAEliminar(plantilla)
                                                }
                                            >
                                                <Trash2 size={15} aria-hidden="true" />
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))}

                        <article
                            className={`pdf-template-card ${
                                plantillaSeleccionadaId === "personalizada"
                                    ? "selected"
                                    : ""
                            }`}
                        >
                            <label className="pdf-template-option">
                                <input
                                    type="radio"
                                    name="plantilla-informe"
                                    checked={
                                        plantillaSeleccionadaId ===
                                        "personalizada"
                                    }
                                    disabled={cargando || cargandoPlantillas}
                                    onChange={() => {
                                        marcarConfiguracionPersonalizada();
                                        setInforme(null);
                                    }}
                                />
                                <span>
                                    <strong>Configuración actual</strong>
                                    <small>
                                        Ajusta las secciones y tipos a tu gusto.
                                    </small>
                                    <small>Sin guardar como plantilla</small>
                                </span>
                            </label>
                        </article>
                    </div>

                    {mostrarFormularioPlantilla && (
                        <div className="pdf-save-template-form">
                            <div>
                                <strong>Guardar configuración actual</strong>
                                <small>
                                    Se guardarán las secciones, los tipos de
                                    movimiento y el formato elegido.
                                </small>
                            </div>
                            <label>
                                <span>Nombre de la plantilla</span>
                                <input
                                    type="text"
                                    value={nombreNuevaPlantilla}
                                    maxLength={50}
                                    disabled={cargando || cargandoPlantillas}
                                    onChange={event =>
                                        setNombreNuevaPlantilla(
                                            event.target.value
                                        )
                                    }
                                />
                            </label>
                            <button
                                type="button"
                                className="button button-primary"
                                disabled={cargando || cargandoPlantillas}
                                onClick={() => void guardarNuevaPlantilla()}
                            >
                                Guardar plantilla
                            </button>
                        </div>
                    )}

                    {mostrarArchivadas && (
                        <div className="pdf-archived-templates">
                            <h3>Plantillas archivadas</h3>
                            {plantillas.filter(item => item.archivada).length === 0 ? (
                                <p>No tienes plantillas archivadas.</p>
                            ) : plantillas
                                .filter(item => item.archivada)
                                .map(plantilla => (
                                    <div
                                        className="pdf-archived-template"
                                        key={plantilla.id}
                                    >
                                        <div>
                                            <strong>{plantilla.nombre}</strong>
                                            <small>
                                                {plantilla.personalizada
                                                    ? "Plantilla guardada por ti"
                                                    : "Plantilla incluida"}
                                            </small>
                                        </div>
                                        <div className="pdf-archived-template-actions">
                                            <button
                                                type="button"
                                                className="button button-secondary"
                                                disabled={cargando || cargandoPlantillas}
                                                onClick={() =>
                                                    void actualizarArchivoPlantilla(
                                                        plantilla,
                                                        false
                                                    )
                                                }
                                            >
                                                Restaurar
                                            </button>
                                            {plantilla.personalizada && (
                                                <button
                                                    type="button"
                                                    className="pdf-template-delete"
                                                    disabled={cargando || cargandoPlantillas}
                                                    aria-label={`Eliminar plantilla ${plantilla.nombre}`}
                                                    title="Eliminar plantilla"
                                                    onClick={() =>
                                                        setPlantillaAEliminar(plantilla)
                                                    }
                                                >
                                                    <Trash2 size={15} aria-hidden="true" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    )}

                    {errorPlantillas && (
                        <p className="error-message pdf-template-message">
                            {errorPlantillas}
                        </p>
                    )}
                    {avisoPlantillas && (
                        <p className="pdf-template-success">
                            {avisoPlantillas}
                        </p>
                    )}
                </fieldset>

                <fieldset className="pdf-report-fieldset">
                    <legend>Secciones que incluir</legend>
                    <div className="pdf-section-grid">
                        {secciones.map(seccion => (
                            <label
                                className={`pdf-section-option ${
                                    seccionSeleccionada(seccion.id)
                                        ? "selected"
                                        : ""
                                }`}
                                key={seccion.id}
                            >
                                <input
                                    type="checkbox"
                                    checked={seccionSeleccionada(seccion.id)}
                                    disabled={cargando}
                                    onChange={() => {
                                        alternarSeccion(seccion.id);
                                        setErrorPlantillas("");
                                    }}
                                />
                                <span>
                                    <strong>{seccion.titulo}</strong>
                                    <small>{seccion.descripcion}</small>
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                {seccionSeleccionada("estadisticas") && (
                    <fieldset className="pdf-report-fieldset">
                        <legend>Estadísticas a incluir</legend>
                        <p className="pdf-report-hint pdf-statistics-description">
                            Selecciona solo los cálculos que quieres ver en el PDF.
                        </p>
                        <div className="pdf-statistics-grid">
                            {estadisticasDisponibles.map(estadistica => (
                                <label
                                    className={`pdf-statistic-option ${
                                        estadisticasSeleccionadas.includes(
                                            estadistica.id
                                        )
                                            ? "selected"
                                            : ""
                                    }`}
                                    key={estadistica.id}
                                >
                                    <input
                                        type="checkbox"
                                        checked={estadisticasSeleccionadas.includes(
                                            estadistica.id
                                        )}
                                        disabled={cargando}
                                        onChange={() => {
                                            alternarEstadistica(estadistica.id);
                                            setErrorPlantillas("");
                                        }}
                                    />
                                    <span>
                                        <strong>{estadistica.titulo}</strong>
                                        <small>{estadistica.descripcion}</small>
                                    </span>
                                </label>
                            ))}
                        </div>
                        {estadisticasSeleccionadas.length === 0 && (
                            <p className="pdf-report-hint">
                                Selecciona al menos una métrica para incluir esta sección.
                            </p>
                        )}
                    </fieldset>
                )}

                <fieldset className="pdf-report-fieldset">
                    <legend>Tipos de movimiento</legend>
                    <div className="pdf-movement-types">
                        <label className={incluirGastos ? "selected" : ""}>
                            <input
                                type="checkbox"
                                checked={incluirGastos}
                                disabled={cargando}
                                onChange={event => {
                                    marcarConfiguracionPersonalizada();
                                    setErrorPlantillas("");
                                    setIncluirGastos(event.target.checked);
                                    setInforme(null);
                                }}
                            />
                            <span className="pdf-checkbox-indicator" />
                            <span>Gastos</span>
                        </label>
                        <label className={incluirIngresos ? "selected" : ""}>
                            <input
                                type="checkbox"
                                checked={incluirIngresos}
                                disabled={cargando}
                                onChange={event => {
                                    marcarConfiguracionPersonalizada();
                                    setErrorPlantillas("");
                                    setIncluirIngresos(event.target.checked);
                                    setInforme(null);
                                }}
                            />
                            <span className="pdf-checkbox-indicator" />
                            <span>Ingresos</span>
                        </label>
                    </div>
                    <p className="pdf-report-hint">
                        Esta selección se aplica al resumen, los movimientos, las categorías y las estadísticas.
                    </p>
                </fieldset>

                <div className="pdf-report-options">
                    <fieldset className="pdf-report-fieldset">
                        <legend>Periodo</legend>
                        <div className="pdf-date-fields">
                            <label>
                                <span>Desde</span>
                                <input
                                    type="date"
                                    value={desde}
                                    disabled={cargando}
                                    onChange={event => {
                                        setDesde(event.target.value);
                                        setInforme(null);
                                    }}
                                />
                            </label>
                            <label>
                                <span>Hasta</span>
                                <input
                                    type="date"
                                    value={hasta}
                                    disabled={cargando}
                                    onChange={event => {
                                        setHasta(event.target.value);
                                        setInforme(null);
                                    }}
                                />
                            </label>
                            <small>Deja las fechas vacías para incluir todo el historial.</small>
                        </div>
                    </fieldset>

                    <fieldset className="pdf-report-fieldset">
                        <legend>Organización del PDF</legend>
                        <div className="pdf-format-options">
                            <label className={formato === "conjunto" ? "selected" : ""}>
                                <input
                                    type="radio"
                                    name="formato-informe"
                                    checked={formato === "conjunto"}
                                    disabled={cargando}
                                    onChange={() => {
                                        marcarConfiguracionPersonalizada();
                                        setFormato("conjunto");
                                        setInforme(null);
                                    }}
                                />
                                <span>
                                    <strong>Informe conjunto</strong>
                                    <small>Un documento continuo con todas las secciones.</small>
                                </span>
                            </label>
                            <label className={formato === "separado" ? "selected" : ""}>
                                <input
                                    type="radio"
                                    name="formato-informe"
                                    checked={formato === "separado"}
                                    disabled={cargando}
                                    onChange={() => {
                                        marcarConfiguracionPersonalizada();
                                        setFormato("separado");
                                        setInforme(null);
                                    }}
                                />
                                <span>
                                    <strong>Separar por secciones</strong>
                                    <small>Cada bloque empieza en una página nueva del mismo PDF.</small>
                                </span>
                            </label>
                        </div>
                    </fieldset>
                </div>

                <label className="pdf-report-name">
                    <span>Nombre del informe</span>
                    <input
                        type="text"
                        value={nombreInforme}
                        maxLength={80}
                        disabled={cargando}
                        onChange={event => setNombreInforme(event.target.value)}
                    />
                </label>

                {error && <p className="error-message pdf-report-error">{error}</p>}

                <div className="pdf-report-actions">
                    <button
                        type="button"
                        className="button button-primary"
                        disabled={cargando || seccionesSeleccionadas.length === 0}
                        onClick={() => void generarVistaPrevia()}
                    >
                        <FileText size={17} />
                        {cargando ? "Preparando vista previa..." : "Generar vista previa"}
                    </button>
                    <button
                        type="button"
                        className="button button-secondary"
                        disabled={!informe}
                        onClick={imprimirInforme}
                    >
                        <Download size={17} />
                        Guardar como PDF
                    </button>
                    <span>
                        Se abrirá la impresión del sistema; elige «Guardar como PDF».
                    </span>
                </div>
            </section>

            {informe && (
                <article className="content-card pdf-report-preview">
                    <header className="pdf-report-document-header">
                        <div>
                            <p className="pdf-report-eyebrow">GESTORGASTOS · INFORME FINANCIERO</p>
                            <h2>{nombreInforme.trim() || "Informe de gastos"}</h2>
                            <p>
                                Periodo:{" "}
                                {desde ? formatearFecha(desde) : "inicio"}
                                {" – "}
                                {hasta ? formatearFecha(hasta) : "actualidad"}
                            </p>
                        </div>
                        <time dateTime={new Date().toISOString().slice(0, 10)}>
                            Generado el {new Intl.DateTimeFormat("es-ES").format(new Date())}
                        </time>
                    </header>

                    {seccionesInforme.map((seccion, indice) => (
                        <section
                            className={`pdf-report-section ${
                                formato === "separado" && indice > 0
                                    ? "pdf-report-section-separated"
                                    : ""
                            }`}
                            key={seccion.id}
                        >
                            <h3>{seccion.titulo}</h3>

                            {seccion.id === "resumen" && (
                                <div className="pdf-report-metrics">
                                    <div>
                                        <span>Ingresos</span>
                                        <strong className="income-text">
                                            {formatoEuro.format(totalIngresos)}
                                        </strong>
                                    </div>
                                    <div>
                                        <span>Gastos</span>
                                        <strong className="expense-text">
                                            {formatoEuro.format(totalGastos)}
                                        </strong>
                                    </div>
                                    <div>
                                        <span>Balance</span>
                                        <strong>
                                            {formatoEuro.format(totalIngresos - totalGastos)}
                                        </strong>
                                    </div>
                                    <div>
                                        <span>Movimientos</span>
                                        <strong>{movimientos.length.toLocaleString("es-ES")}</strong>
                                    </div>
                                </div>
                            )}

                            {seccion.id === "movimientos" && (
                                formato === "conjunto" ? (
                                    tablaMovimientos(movimientos, true)
                                ) : (
                                    <div className="pdf-report-split-movements pdf-report-split-pages">
                                        {gastos.length > 0 && <div>
                                            <h4>Gastos</h4>
                                            {tablaMovimientos(gastos, false)}
                                        </div>}
                                        {ingresos.length > 0 && <div>
                                            <h4>Ingresos</h4>
                                            {tablaMovimientos(ingresos, false)}
                                        </div>}
                                        {gastos.length === 0 && ingresos.length === 0 && (
                                            <p>No hay movimientos en el periodo y tipos elegidos.</p>
                                        )}
                                    </div>
                                )
                            )}

                            {seccion.id === "categorias" && (
                                <div className="pdf-report-table-wrap">
                                    <table className="pdf-report-table">
                                        <thead>
                                            <tr>
                                                <th>Categoría</th>
                                                <th>Tipo</th>
                                                <th>Estado</th>
                                                <th className="pdf-report-number">Límite mensual</th>
                                                <th className="pdf-report-number">Gastos</th>
                                                <th className="pdf-report-number">Ingresos</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(informe.categorias ?? []).length === 0 ? (
                                                <tr><td colSpan={6}>No hay categorías registradas.</td></tr>
                                            ) : informe.categorias.map(categoria => (
                                                <tr key={categoria.id}>
                                                    <td>{categoria.nombre}</td>
                                                    <td>{categoria.tipo === "GASTO" ? "Gasto" : "Ingreso"}</td>
                                                    <td>{categoria.activa ? "Activa" : "Archivada"}</td>
                                                    <td className="pdf-report-number">
                                                        {categoria.limiteMensual === null
                                                            ? "—"
                                                            : formatoEuro.format(categoria.limiteMensual)}
                                                    </td>
                                                    <td className="pdf-report-number">
                                                        {formatoEuro.format(
                                                            movimientosPorCategoria(categoria.id, "GASTO")
                                                        )}
                                                    </td>
                                                    <td className="pdf-report-number">
                                                        {formatoEuro.format(
                                                            movimientosPorCategoria(categoria.id, "INGRESO")
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {seccion.id === "estadisticas" && (
                                <>
                                    {estadisticasSeleccionadas.includes(
                                        "mediaGasto"
                                    ) && (
                                        <div className="pdf-report-metrics">
                                            <div>
                                                <span>Gasto medio por movimiento</span>
                                                <strong>
                                                    {formatoEuro.format(
                                                        gastos.length > 0
                                                            ? totalGastos / gastos.length
                                                            : 0
                                                    )}
                                                </strong>
                                            </div>
                                        </div>
                                    )}

                                    {estadisticasSeleccionadas.includes(
                                        "diaMayorGasto"
                                    ) && (
                                        <div className="pdf-report-metrics pdf-report-statistic-block">
                                            <div>
                                                <span>Día de mayor gasto</span>
                                                <strong>
                                                    {fechaMayorGasto
                                                        ? formatearFecha(fechaMayorGasto)
                                                        : "Sin gastos"}
                                                </strong>
                                                {fechaMayorGasto && (
                                                    <small>
                                                        {formatoEuro.format(
                                                            importeMayorGastoDia
                                                        )}
                                                    </small>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {estadisticasSeleccionadas.includes(
                                        "evolucionDiaria"
                                    ) && (
                                        <div className="pdf-report-statistic-block">
                                            <h4>Gastos por día</h4>
                                            {gastosPorDia.length === 0 ? (
                                                <p>No hay gastos en el periodo seleccionado.</p>
                                            ) : (
                                                <div className="pdf-report-category-bars">
                                                    {gastosPorDia.map(([fecha, importe]) => (
                                                        <div
                                                            className="pdf-report-category-bar"
                                                            key={fecha}
                                                        >
                                                            <span>{formatearFecha(fecha)}</span>
                                                            <div>
                                                                <i
                                                                    style={{
                                                                        width: `${Math.max(
                                                                            3,
                                                                            importe /
                                                                                totalDiaMaximo *
                                                                                100
                                                                        )}%`
                                                                    }}
                                                                />
                                                            </div>
                                                            <strong>
                                                                {formatoEuro.format(importe)}
                                                            </strong>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {estadisticasSeleccionadas.includes(
                                        "comparacionMensual"
                                    ) && (
                                        <div className="pdf-report-table-wrap pdf-report-statistic-block">
                                            <h4>Comparativa mensual</h4>
                                            <table className="pdf-report-table">
                                                <thead>
                                                    <tr>
                                                        <th>Mes</th>
                                                        <th className="pdf-report-number">Ingresos</th>
                                                        <th className="pdf-report-number">Gastos</th>
                                                        <th className="pdf-report-number">Balance</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {comparacionMensual.length === 0 ? (
                                                        <tr>
                                                            <td colSpan={4}>No hay datos en el periodo.</td>
                                                        </tr>
                                                    ) : comparacionMensual.map(([mes, totales]) => (
                                                        <tr key={mes}>
                                                            <td>
                                                                {new Intl.DateTimeFormat("es-ES", {
                                                                    month: "long",
                                                                    year: "numeric"
                                                                }).format(new Date(`${mes}-01T12:00:00`))}
                                                            </td>
                                                            <td className="pdf-report-number">
                                                                {formatoEuro.format(totales.ingresos)}
                                                            </td>
                                                            <td className="pdf-report-number">
                                                                {formatoEuro.format(totales.gastos)}
                                                            </td>
                                                            <td className="pdf-report-number">
                                                                {formatoEuro.format(
                                                                    totales.ingresos - totales.gastos
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {estadisticasSeleccionadas.includes(
                                        "gastosPorCategoria"
                                    ) && gastosPorCategoria.length > 0 && (
                                        <div className="pdf-report-category-bars">
                                            <h4>Gastos por categoría</h4>
                                            {gastosPorCategoria.slice(0, 10).map(categoria => (
                                                <div
                                                    className="pdf-report-category-bar"
                                                    key={categoria.id}
                                                >
                                                    <span>{categoria.nombre}</span>
                                                    <div>
                                                        <i
                                                            style={{
                                                                width: `${Math.max(
                                                                    3,
                                                                    categoria.importe /
                                                                        importeMaximoCategoria *
                                                                        100
                                                                )}%`
                                                            }}
                                                        />
                                                    </div>
                                                    <strong>
                                                        {formatoEuro.format(categoria.importe)}
                                                    </strong>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </section>
                    ))}

                    <footer className="pdf-report-footer">
                        Plantilla: {nombrePlantillaSeleccionada}
                        {" · "}
                        {formato === "conjunto"
                            ? "Informe conjunto"
                            : "Separado por secciones"}
                    </footer>
                </article>
            )}
            <ConfirmDialog
                open={plantillaAEliminar !== null}
                title="Eliminar plantilla"
                message={
                    plantillaAEliminar
                        ? `¿Quieres eliminar definitivamente la plantilla "${plantillaAEliminar.nombre}"? Esta acción no se puede deshacer.`
                        : ""
                }
                confirmLabel="Eliminar"
                onConfirm={() => void confirmarEliminarPlantilla()}
                onCancel={() => setPlantillaAEliminar(null)}
            />
        </section>
    );
}

export default InformesPdfPage;
