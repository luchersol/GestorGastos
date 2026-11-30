import { Trash2 } from "lucide-react";

import type { PlantillaInforme } from "../services/plantillaInformeService";

interface Props {
    plantillas: PlantillaInforme[];
    seleccionadaId: number | "personalizada";
    cargando: boolean;
    cargandoPlantillas: boolean;
    mostrarArchivadas: boolean;
    mostrarFormulario: boolean;
    nombreNuevaPlantilla: string;
    error: string;
    aviso: string;
    onSeleccionar: (plantilla: PlantillaInforme) => void;
    onSeleccionarActual: () => void;
    onArchivar: (plantilla: PlantillaInforme) => void;
    onRestaurar: (plantilla: PlantillaInforme) => void;
    onEliminar: (plantilla: PlantillaInforme) => void;
    onToggleArchivadas: () => void;
    onToggleFormulario: () => void;
    onCambiarNombre: (nombre: string) => void;
    onGuardar: () => void;
}

function PlantillasInformeSelector({
    plantillas,
    seleccionadaId,
    cargando,
    cargandoPlantillas,
    mostrarArchivadas,
    mostrarFormulario,
    nombreNuevaPlantilla,
    error,
    aviso,
    onSeleccionar,
    onSeleccionarActual,
    onArchivar,
    onRestaurar,
    onEliminar,
    onToggleArchivadas,
    onToggleFormulario,
    onCambiarNombre,
    onGuardar
}: Props) {
    const bloqueado = cargando || cargandoPlantillas;
    const activas = plantillas.filter(plantilla => !plantilla.archivada);
    const archivadas = plantillas.filter(plantilla => plantilla.archivada);

    function accionesPlantilla(plantilla: PlantillaInforme) {
        if (!plantilla.personalizada) {
            return null;
        }

        return (
            <button
                type="button"
                className="pdf-template-delete"
                disabled={bloqueado}
                aria-label={`Eliminar plantilla ${plantilla.nombre}`}
                title="Eliminar plantilla"
                onClick={() => onEliminar(plantilla)}
            >
                <Trash2 size={15} aria-hidden="true" />
            </button>
        );
    }

    return (
        <fieldset className="pdf-report-fieldset">
            <legend>Plantillas</legend>
            <div className="pdf-template-heading">
                <p>
                    Selecciona una plantilla o guarda tu propia configuración.
                </p>
                <div className="pdf-template-actions">
                    <button
                        type="button"
                        className="button button-secondary"
                        disabled={bloqueado}
                        onClick={onToggleArchivadas}
                    >
                        {mostrarArchivadas
                            ? "Ocultar archivadas"
                            : `Ver archivadas (${archivadas.length})`}
                    </button>
                    <button
                        type="button"
                        className="button button-secondary"
                        disabled={bloqueado}
                        onClick={onToggleFormulario}
                    >
                        {mostrarFormulario
                            ? "Cancelar"
                            : "Guardar configuración"}
                    </button>
                </div>
            </div>

            <div className="pdf-template-grid">
                {activas.map(plantilla => (
                    <article
                        className={`pdf-template-card ${
                            seleccionadaId === plantilla.id ? "selected" : ""
                        }`}
                        key={plantilla.id}
                    >
                        <label className="pdf-template-option">
                            <input
                                type="radio"
                                name="plantilla-informe"
                                checked={seleccionadaId === plantilla.id}
                                disabled={bloqueado}
                                onChange={() => onSeleccionar(plantilla)}
                            />
                            <span>
                                <strong>{plantilla.nombre}</strong>
                                <small>
                                    {plantilla.secciones.length} secciones ·{" "}
                                    {plantilla.estadisticas.length} estadísticas ·{" "}
                                    {[
                                        plantilla.incluirGastos ? "gastos" : "",
                                        plantilla.incluirIngresos
                                            ? "ingresos"
                                            : ""
                                    ]
                                        .filter(Boolean)
                                        .join(" y ") || "sin movimientos"}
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
                                disabled={bloqueado}
                                aria-label={`Archivar plantilla ${plantilla.nombre}`}
                                onClick={() => onArchivar(plantilla)}
                            >
                                Archivar
                            </button>
                            {accionesPlantilla(plantilla)}
                        </div>
                    </article>
                ))}

                <article
                    className={`pdf-template-card ${
                        seleccionadaId === "personalizada" ? "selected" : ""
                    }`}
                >
                    <label className="pdf-template-option">
                        <input
                            type="radio"
                            name="plantilla-informe"
                            checked={seleccionadaId === "personalizada"}
                            disabled={bloqueado}
                            onChange={onSeleccionarActual}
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

            {mostrarFormulario && (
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
                            disabled={bloqueado}
                            onChange={event =>
                                onCambiarNombre(event.target.value)
                            }
                        />
                    </label>
                    <button
                        type="button"
                        className="button button-primary"
                        disabled={bloqueado}
                        onClick={onGuardar}
                    >
                        Guardar plantilla
                    </button>
                </div>
            )}

            {mostrarArchivadas && (
                <div className="pdf-archived-templates">
                    <h3>Plantillas archivadas</h3>
                    {archivadas.length === 0 ? (
                        <p>No tienes plantillas archivadas.</p>
                    ) : (
                        archivadas.map(plantilla => (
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
                                        disabled={bloqueado}
                                        onClick={() => onRestaurar(plantilla)}
                                    >
                                        Restaurar
                                    </button>
                                    {accionesPlantilla(plantilla)}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {error && (
                <p className="error-message pdf-template-message">{error}</p>
            )}
            {aviso && <p className="pdf-template-success">{aviso}</p>}
        </fieldset>
    );
}

export default PlantillasInformeSelector;
