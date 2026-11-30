
import type { FiltrosMovimiento } from "../hooks/useMovimientos";
import { usePrivacy } from "../../../contexts/usePrivacy";

interface Props {
    filtros: FiltrosMovimiento;
    actualizarFiltro: <K extends keyof FiltrosMovimiento>(
        campo: K,
        valor: FiltrosMovimiento[K]
    ) => void;
    aplicarFiltros: () => void;
    limpiarFiltros: () => void;
}

function MovimientoFilters({
    filtros,
    actualizarFiltro,
    aplicarFiltros,
    limpiarFiltros
}: Props) {
    const { ocultarDatos, preferencias } = usePrivacy();

    return (
        <form
            className="movement-filters"
            onSubmit={(event) => {
                event.preventDefault();
                aplicarFiltros();
            }}
        >
            <select
                value={filtros.tipo}
                onChange={(e) =>
                    actualizarFiltro(
                        "tipo",
                        e.target.value as FiltrosMovimiento["tipo"]
                    )
                }
            >
                <option value="TODOS">Todos los tipos</option>
                <option value="INGRESO">Ingresos</option>
                <option value="GASTO">Gastos</option>
            </select>

            <input
                type="date"
                aria-label="Fecha inicial"
                value={filtros.fechaInicio}
                disabled={filtros.todosLosMeses}
                onChange={(e) =>
                    actualizarFiltro("fechaInicio", e.target.value)
                }
            />

            <input
                type="date"
                aria-label="Fecha final"
                value={filtros.fechaFin}
                disabled={filtros.todosLosMeses}
                onChange={(e) =>
                    actualizarFiltro("fechaFin", e.target.value)
                }
            />

            <label className="movement-period-toggle">
                <input
                    type="checkbox"
                    checked={filtros.todosLosMeses}
                    onChange={(e) =>
                        actualizarFiltro("todosLosMeses", e.target.checked)
                    }
                />
                <span
                    className="movement-period-toggle-track"
                    aria-hidden="true"
                />
                <span>Todos los meses</span>
            </label>

            <input
                type={
                    ocultarDatos && preferencias.ocultarDetalles
                        ? "password"
                        : "search"
                }
                placeholder="Buscar concepto..."
                value={filtros.busqueda}
                onChange={(e) =>
                    actualizarFiltro("busqueda", e.target.value)
                }
            />

            <div className="movement-filter-actions">
                <button className="button button-primary" type="submit">
                    Filtrar
                </button>
                <button
                    className="button button-secondary"
                    type="button"
                    onClick={limpiarFiltros}
                >
                    Limpiar
                </button>
            </div>
        </form>
    );
}

export default MovimientoFilters;
