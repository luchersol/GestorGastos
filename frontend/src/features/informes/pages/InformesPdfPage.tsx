import { useEffect, useState } from "react";
import { FileText } from "lucide-react";

import ConfirmDialog from "../../../components/common/ConfirmDialog";
import ConfiguracionInformeForm from "../components/ConfiguracionInformeForm";
import InformePreview from "../components/InformePreview";
import PlantillasInformeSelector from "../components/PlantillasInformeSelector";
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
import type { DatosInforme, MovimientoInforme } from "../types";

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
        categoriaId: movimiento.categoria?.id ?? movimiento.categoriaId,
        categoriaNombre:
            movimiento.categoria?.nombre ??
            categorias.get(movimiento.categoriaId) ??
            "Sin categoría",
        observaciones:
            movimiento.descripcion ?? movimiento.observaciones ?? "",
        gastoReembolsoId:
            tipo === "INGRESO" && "gastoReembolsoId" in movimiento
                ? movimiento.gastoReembolsoId ?? null
                : null
    };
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
                necesitaDatosMovimiento && (incluirGastos || incluirIngresos)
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
                    movimiento.tipo === "GASTO"
                        ? incluirGastos
                        : incluirIngresos
                )
                .filter(movimiento =>
                    dentroDelPeriodo(movimiento.fecha, desde, hasta)
                )
                .sort((a, b) =>
                    b.fecha.localeCompare(a.fecha) ||
                    a.concepto.localeCompare(b.concepto, "es")
                );

            const reembolsos = ingresos.flatMap(ingreso =>
                ingreso.gastoReembolsoId == null
                    ? []
                    : [{
                        gastoId: ingreso.gastoReembolsoId,
                        importe: ingreso.importe
                    }]
            );
            setInforme({ movimientos, categorias, reembolsos });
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

                <PlantillasInformeSelector
                    plantillas={plantillas}
                    seleccionadaId={plantillaSeleccionadaId}
                    cargando={cargando}
                    cargandoPlantillas={cargandoPlantillas}
                    mostrarArchivadas={mostrarArchivadas}
                    mostrarFormulario={mostrarFormularioPlantilla}
                    nombreNuevaPlantilla={nombreNuevaPlantilla}
                    error={errorPlantillas}
                    aviso={avisoPlantillas}
                    onSeleccionar={seleccionarPlantilla}
                    onSeleccionarActual={() => {
                        marcarConfiguracionPersonalizada();
                        setInforme(null);
                    }}
                    onArchivar={plantilla =>
                        void actualizarArchivoPlantilla(plantilla, true)
                    }
                    onRestaurar={plantilla =>
                        void actualizarArchivoPlantilla(plantilla, false)
                    }
                    onEliminar={setPlantillaAEliminar}
                    onToggleArchivadas={() =>
                        setMostrarArchivadas(actual => !actual)
                    }
                    onToggleFormulario={() => {
                        setMostrarFormularioPlantilla(actual => !actual);
                        setNombreNuevaPlantilla("");
                        setErrorPlantillas("");
                    }}
                    onCambiarNombre={setNombreNuevaPlantilla}
                    onGuardar={() => void guardarNuevaPlantilla()}
                />

                <ConfiguracionInformeForm
                    secciones={secciones}
                    estadisticas={estadisticasDisponibles}
                    seccionesSeleccionadas={seccionesSeleccionadas}
                    estadisticasSeleccionadas={estadisticasSeleccionadas}
                    incluirGastos={incluirGastos}
                    incluirIngresos={incluirIngresos}
                    desde={desde}
                    hasta={hasta}
                    nombreInforme={nombreInforme}
                    formato={formato}
                    cargando={cargando}
                    error={error}
                    puedeGenerar={seccionesSeleccionadas.length > 0}
                    tieneInforme={informe !== null}
                    onAlternarSeccion={seccion => {
                        alternarSeccion(seccion);
                        setErrorPlantillas("");
                    }}
                    onAlternarEstadistica={estadistica => {
                        alternarEstadistica(estadistica);
                        setErrorPlantillas("");
                    }}
                    onCambiarGastos={incluir => {
                        marcarConfiguracionPersonalizada();
                        setErrorPlantillas("");
                        setIncluirGastos(incluir);
                        setInforme(null);
                    }}
                    onCambiarIngresos={incluir => {
                        marcarConfiguracionPersonalizada();
                        setErrorPlantillas("");
                        setIncluirIngresos(incluir);
                        setInforme(null);
                    }}
                    onCambiarDesde={fecha => {
                        setDesde(fecha);
                        setInforme(null);
                    }}
                    onCambiarHasta={fecha => {
                        setHasta(fecha);
                        setInforme(null);
                    }}
                    onCambiarFormato={nuevoFormato => {
                        marcarConfiguracionPersonalizada();
                        setFormato(nuevoFormato);
                        setInforme(null);
                    }}
                    onCambiarNombre={setNombreInforme}
                    onGenerar={() => void generarVistaPrevia()}
                    onImprimir={imprimirInforme}
                />
            </section>

            {informe && (
                <InformePreview
                    informe={informe}
                    nombreInforme={nombreInforme}
                    desde={desde}
                    hasta={hasta}
                    formato={formato}
                    estadisticasSeleccionadas={estadisticasSeleccionadas}
                    secciones={seccionesInforme}
                    nombrePlantilla={nombrePlantillaSeleccionada}
                />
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
