import { Download, FileText } from "lucide-react";

import InformeChoiceCard from "./InformeChoiceCard";
import type {
    EstadisticaInforme,
    FormatoInforme,
    SeccionInforme
} from "../services/plantillaInformeService";

interface Opcion<T extends string> {
    id: T;
    titulo: string;
    descripcion: string;
}

interface Props {
    secciones: Opcion<SeccionInforme>[];
    estadisticas: Opcion<EstadisticaInforme>[];
    seccionesSeleccionadas: SeccionInforme[];
    estadisticasSeleccionadas: EstadisticaInforme[];
    incluirGastos: boolean;
    incluirIngresos: boolean;
    desde: string;
    hasta: string;
    nombreInforme: string;
    formato: FormatoInforme;
    cargando: boolean;
    error: string;
    puedeGenerar: boolean;
    tieneInforme: boolean;
    onAlternarSeccion: (seccion: SeccionInforme) => void;
    onAlternarEstadistica: (estadistica: EstadisticaInforme) => void;
    onCambiarGastos: (incluir: boolean) => void;
    onCambiarIngresos: (incluir: boolean) => void;
    onCambiarDesde: (fecha: string) => void;
    onCambiarHasta: (fecha: string) => void;
    onCambiarFormato: (formato: FormatoInforme) => void;
    onCambiarNombre: (nombre: string) => void;
    onGenerar: () => void;
    onImprimir: () => void;
}

function ConfiguracionInformeForm({
    secciones,
    estadisticas,
    seccionesSeleccionadas,
    estadisticasSeleccionadas,
    incluirGastos,
    incluirIngresos,
    desde,
    hasta,
    nombreInforme,
    formato,
    cargando,
    error,
    puedeGenerar,
    tieneInforme,
    onAlternarSeccion,
    onAlternarEstadistica,
    onCambiarGastos,
    onCambiarIngresos,
    onCambiarDesde,
    onCambiarHasta,
    onCambiarFormato,
    onCambiarNombre,
    onGenerar,
    onImprimir
}: Props) {
    return (
        <>
            <fieldset className="pdf-report-fieldset">
                <legend>Secciones que incluir</legend>
                <div className="pdf-section-grid">
                    {secciones.map(({ id, titulo, descripcion }) => (
                        <InformeChoiceCard
                            key={id}
                            type="checkbox"
                            className="pdf-section-option"
                            checked={seccionesSeleccionadas.includes(id)}
                            disabled={cargando}
                            title={titulo}
                            description={descripcion}
                            onChange={() => onAlternarSeccion(id)}
                        />
                    ))}
                </div>
            </fieldset>

            {seccionesSeleccionadas.includes("estadisticas") && (
                <fieldset className="pdf-report-fieldset">
                    <legend>Estadísticas a incluir</legend>
                    <p className="pdf-report-hint pdf-statistics-description">
                        Selecciona solo los cálculos que quieres ver en el PDF.
                    </p>
                    <div className="pdf-statistics-grid">
                        {estadisticas.map(({ id, titulo, descripcion }) => (
                            <InformeChoiceCard
                                key={id}
                                type="checkbox"
                                className="pdf-statistic-option"
                                checked={estadisticasSeleccionadas.includes(id)}
                                disabled={cargando}
                                title={titulo}
                                description={descripcion}
                                onChange={() => onAlternarEstadistica(id)}
                            />
                        ))}
                    </div>
                    {estadisticasSeleccionadas.length === 0 && (
                        <p className="pdf-report-hint">
                            Selecciona al menos una métrica para incluir esta
                            sección.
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
                            onChange={event =>
                                onCambiarGastos(event.target.checked)
                            }
                        />
                        <span className="pdf-checkbox-indicator" />
                        <span>Gastos</span>
                    </label>
                    <label className={incluirIngresos ? "selected" : ""}>
                        <input
                            type="checkbox"
                            checked={incluirIngresos}
                            disabled={cargando}
                            onChange={event =>
                                onCambiarIngresos(event.target.checked)
                            }
                        />
                        <span className="pdf-checkbox-indicator" />
                        <span>Ingresos</span>
                    </label>
                </div>
                <p className="pdf-report-hint">
                    Esta selección se aplica al resumen, los movimientos, las
                    categorías y las estadísticas.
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
                                onChange={event =>
                                    onCambiarDesde(event.target.value)
                                }
                            />
                        </label>
                        <label>
                            <span>Hasta</span>
                            <input
                                type="date"
                                value={hasta}
                                disabled={cargando}
                                onChange={event =>
                                    onCambiarHasta(event.target.value)
                                }
                            />
                        </label>
                        <small>
                            Deja las fechas vacías para incluir todo el
                            historial.
                        </small>
                    </div>
                </fieldset>

                <fieldset className="pdf-report-fieldset">
                    <legend>Organización del PDF</legend>
                    <div className="pdf-format-options">
                        <InformeChoiceCard
                            type="radio"
                            name="formato-informe"
                            checked={formato === "conjunto"}
                            disabled={cargando}
                            title="Informe conjunto"
                            description="Un documento continuo con todas las secciones."
                            onChange={() => onCambiarFormato("conjunto")}
                        />
                        <InformeChoiceCard
                            type="radio"
                            name="formato-informe"
                            checked={formato === "separado"}
                            disabled={cargando}
                            title="Separar por secciones"
                            description="Cada bloque empieza en una página nueva del mismo PDF."
                            onChange={() => onCambiarFormato("separado")}
                        />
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
                    onChange={event => onCambiarNombre(event.target.value)}
                />
            </label>

            {error && <p className="error-message pdf-report-error">{error}</p>}

            <div className="pdf-report-actions">
                <button
                    type="button"
                    className="button button-primary"
                    disabled={cargando || !puedeGenerar}
                    onClick={onGenerar}
                >
                    <FileText size={17} />
                    {cargando
                        ? "Preparando vista previa..."
                        : "Generar vista previa"}
                </button>
                <button
                    type="button"
                    className="button button-secondary"
                    disabled={!tieneInforme}
                    onClick={onImprimir}
                >
                    <Download size={17} />
                    Guardar como PDF
                </button>
                <span>
                    Se abrirá la impresión del sistema; elige «Guardar como
                    PDF».
                </span>
            </div>
        </>
    );
}

export default ConfiguracionInformeForm;
