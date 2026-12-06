
import { useState, type ReactNode } from "react";
import {
    ArrowDownCircle,
    ArrowUpCircle,
    Tags,
    ArrowLeftRight
} from "lucide-react";

import gastoService from "../../movimientos/services/gastoService";
import ingresoService from "../../movimientos/services/ingresoService";
import categoriaService from "../../categorias/services/categoriaService";
import movimientoService from "../../movimientos/services/movimientoService";

import descargaService from "../../../services/descargaService";

import CSVCard from "../components/CSVCard";

import type { TipoMovimiento } from "../../../types/Movimiento";

import "./ImportacionExportacionPage.css";

type TipoCSV = TipoMovimiento | "CATEGORIA" | "MOVIMIENTOS";

type OperacionCSV = {
    tipo: TipoCSV;
    accion: "IMPORTAR" | "EXPORTAR";
} | null;

interface ConfiguracionCSV {
    titulo: string;
    descripcion: string;
    icono: ReactNode;
    nombreArchivo: string;
    nombrePlural: string;
    textoExportar: string;
    textoImportar: string;
    exportar: () => Promise<Blob>;
    importar: (file: File) => Promise<void>;
}

const configuracionesCSV: Record<TipoCSV, ConfiguracionCSV> = {
    GASTO: {
        titulo: "Gastos",
        descripcion: "Importa o exporta todos tus gastos registrados.",
        icono: <ArrowDownCircle size={24} />,
        nombreArchivo: "gastos.csv",
        nombrePlural: "Gastos",
        textoExportar: "Descargar gastos CSV",
        textoImportar: "Importar gastos CSV",
        exportar: () => gastoService.exportar(),
        importar: file => gastoService.importar(file)
    },
    INGRESO: {
        titulo: "Ingresos",
        descripcion: "Importa o exporta todos tus ingresos registrados.",
        icono: <ArrowUpCircle size={24} />,
        nombreArchivo: "ingresos.csv",
        nombrePlural: "Ingresos",
        textoExportar: "Descargar ingresos CSV",
        textoImportar: "Importar ingresos CSV",
        exportar: () => ingresoService.exportar(),
        importar: file => ingresoService.importar(file)
    },
    CATEGORIA: {
        titulo: "Categorías",
        descripcion:
            "Importa o exporta las categorías que utilizas para clasificar tus movimientos.",
        icono: <Tags size={24} />,
        nombreArchivo: "categorias.csv",
        nombrePlural: "Categorías",
        textoExportar: "Descargar categorías CSV",
        textoImportar: "Importar categorías CSV",
        exportar: () => categoriaService.exportar(),
        importar: file => categoriaService.importar(file)
    },
    MOVIMIENTOS: {
        titulo: "Todos los movimientos",
        descripcion:
            "Importa o exporta conjuntamente gastos e ingresos en un único archivo CSV.",
        icono: <ArrowLeftRight size={24} />,
        nombreArchivo: "movimientos.csv",
        nombrePlural: "Movimientos",
        textoExportar: "Descargar movimientos CSV",
        textoImportar: "Importar movimientos CSV",
        exportar: () => movimientoService.exportar(),
        importar: file => movimientoService.importar(file)
    }
};

const tiposCSV: TipoCSV[] = [
    "GASTO",
    "INGRESO",
    "CATEGORIA",
    "MOVIMIENTOS"
];

function ImportacionExportacionPage() {
    const [operacion, setOperacion] = useState<OperacionCSV>(null);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    async function exportarCSV(tipo: TipoCSV) {
        setMensaje("");
        setError("");

        try {
            setOperacion({ tipo, accion: "EXPORTAR" });

            const configuracion = configuracionesCSV[tipo];
            const blob = await configuracion.exportar();
            const { nombreArchivo } = configuracion;

            descargaService.descargar(blob, nombreArchivo);
            setMensaje(
                `Archivo ${nombreArchivo} exportado correctamente.`
            );

        } catch (e) {
            console.error(e);
            setError("No se ha podido exportar el archivo.");
        } finally {
            setOperacion(null);
        }
    }

    async function importarCSV(tipo: TipoCSV, file: File) {
        setMensaje("");
        setError("");

        if (!file.name.toLowerCase().endsWith(".csv")) {
            setError("Selecciona un archivo CSV.");
            return;
        }

        try {
            setOperacion({ tipo, accion: "IMPORTAR" });

            const configuracion = configuracionesCSV[tipo];
            await configuracion.importar(file);
            setMensaje(
                `${configuracion.nombrePlural} importados correctamente.`
            );

        } catch (e) {
            console.error(e);
            setError("No se ha podido importar el archivo.");
        } finally {
            setOperacion(null);
        }
    }

    const ocupado = operacion !== null;

    return (
        <section className="page">

            <header className="page-header">
                <div>
                    <h1>Importación y exportación</h1>
                    <p>
                        Gestiona tus gastos, ingresos, categorías y movimientos
                        mediante archivos CSV.
                    </p>
                </div>
            </header>

            {mensaje && (
                <p className="success-message">{mensaje}</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            <div className="csv-page-grid">

                {tiposCSV.map(tipo => {
                    const configuracion = configuracionesCSV[tipo];
                    return (
                        <CSVCard
                            key={tipo}
                            titulo={configuracion.titulo}
                            descripcion={configuracion.descripcion}
                            icono={configuracion.icono}
                            textoExportar={configuracion.textoExportar}
                            textoImportar={configuracion.textoImportar}
                            exportando={
                                operacion?.tipo === tipo &&
                                operacion.accion === "EXPORTAR"
                            }
                            importando={
                                operacion?.tipo === tipo &&
                                operacion.accion === "IMPORTAR"
                            }
                            ocupado={ocupado}
                            onExportar={() => void exportarCSV(tipo)}
                            onImportar={file => void importarCSV(tipo, file)}
                        />
                    );
                })}

            </div>
        </section>
    );
}

export default ImportacionExportacionPage;
