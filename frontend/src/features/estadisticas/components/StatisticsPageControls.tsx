export type SeccionEstadisticas = "resumen" | "gastos" | "balance" | "ahorro" | "todas";
export type ModoVisualizacion = "grid" | "list" | "carousel";

interface Props {
    seccionActiva: SeccionEstadisticas;
    modoVisualizacion: ModoVisualizacion;
    mesesSincronizados: boolean;
    onCambiarSeccion: (seccion: SeccionEstadisticas) => void;
    onCambiarModo: (modo: ModoVisualizacion) => void;
    onCambiarSincronizacion: (sincronizar: boolean) => void;
}

const secciones: { id: SeccionEstadisticas; nombre: string }[] = [
    { id: "resumen", nombre: "Resumen" },
    { id: "gastos", nombre: "Gastos" },
    { id: "balance", nombre: "Balance" },
    { id: "ahorro", nombre: "Ahorro" },
    { id: "todas", nombre: "Todas" }
];

const modos: { id: ModoVisualizacion; nombre: string }[] = [
    { id: "grid", nombre: "Cuadrícula" },
    { id: "list", nombre: "Listado" },
    { id: "carousel", nombre: "Carrusel" }
];

function StatisticsPageControls({
    seccionActiva,
    modoVisualizacion,
    mesesSincronizados,
    onCambiarSeccion,
    onCambiarModo,
    onCambiarSincronizacion
}: Props) {
    return (
        <>
            <nav
                className="statistics-sections"
                aria-label="Secciones de estadísticas"
            >
                {secciones.map(seccion => (
                    <button
                        key={seccion.id}
                        type="button"
                        className="statistics-section-button"
                        aria-pressed={seccionActiva === seccion.id}
                        onClick={() => onCambiarSeccion(seccion.id)}
                    >
                        {seccion.nombre}
                    </button>
                ))}
            </nav>

            <div className="statistics-layout-toolbar">
                <span>Visualizar como</span>
                <div
                    className="statistics-view-controls"
                    role="group"
                    aria-label="Modo de visualización de estadísticas"
                >
                    {modos.map(modo => (
                        <button
                            key={modo.id}
                            type="button"
                            className="button button-secondary statistics-view-button"
                            aria-pressed={modoVisualizacion === modo.id}
                            onClick={() => onCambiarModo(modo.id)}
                        >
                            {modo.nombre}
                        </button>
                    ))}
                </div>
                <label className="statistics-month-sync">
                    <span className="statistics-month-sync-copy">
                        <strong>Sincronizar meses</strong>
                        <small>Usar el mismo mes en ambas gráficas</small>
                    </span>
                    <input
                        type="checkbox"
                        checked={mesesSincronizados}
                        onChange={event =>
                            onCambiarSincronizacion(event.target.checked)
                        }
                    />
                    <span
                        className="statistics-month-sync-switch"
                        aria-hidden="true"
                    />
                </label>
            </div>
        </>
    );
}

export default StatisticsPageControls;
