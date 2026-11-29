import { useEffect, useState } from "react";

import estadisticasService, {
    type PresupuestoCategoria
} from "../services/estadisticasService";

import "./PresupuestosCategoriasCard.css";

interface Props {
    mes: string;
    onCambiarMes: (mes: string) => void;
}

const formatoEuro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
});

function formatearMes(mes: string) {
    const [anio, numeroMes] = mes.split("-").map(Number);
    return new Intl.DateTimeFormat("es-ES", {
        month: "long",
        year: "numeric"
    }).format(new Date(anio, numeroMes - 1, 1));
}

function desplazarMes(mes: string, desplazamiento: number) {
    const [anio, numeroMes] = mes.split("-").map(Number);
    const fecha = new Date(anio, numeroMes - 1 + desplazamiento, 1);
    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
}

function PresupuestosCategoriasCard({ mes, onCambiarMes }: Props) {
    const [presupuestos, setPresupuestos] =
        useState<PresupuestoCategoria[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        async function cargarPresupuestos() {
            try {
                setCargando(true);
                setError("");

                const resultado =
                    await estadisticasService.obtenerPresupuestosPorMes(mes);
                if (activo) {
                    setPresupuestos(resultado);
                }
            } catch (e) {
                console.error("Error al cargar los presupuestos:", e);
                if (activo) {
                    setError("No se han podido cargar los límites mensuales.");
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        void cargarPresupuestos();

        return () => {
            activo = false;
        };
    }, [mes]);

    return (
        <section className="content-card chart-card monthly-budgets-card">
            <div className="monthly-budgets-header">
                <div>
                    <h2>Límites mensuales por categoría</h2>
                    <p>Compara tus gastos con el límite que has sugerido.</p>
                </div>
                <div
                    className="monthly-budgets-month-picker"
                    aria-label="Mes de los presupuestos"
                >
                    <button
                        type="button"
                        className="button button-secondary"
                        aria-label="Mes anterior"
                        onClick={() => onCambiarMes(desplazarMes(mes, -1))}
                    >
                        ‹
                    </button>
                    <time
                        className="monthly-budgets-month"
                        dateTime={mes}
                    >
                        {formatearMes(mes)}
                    </time>
                    <button
                        type="button"
                        className="button button-secondary"
                        aria-label="Mes siguiente"
                        onClick={() => onCambiarMes(desplazarMes(mes, 1))}
                    >
                        ›
                    </button>
                </div>
            </div>

            {cargando ? (
                <p className="empty-message">Cargando límites mensuales...</p>
            ) : error ? (
                <p className="error-message">{error}</p>
            ) : presupuestos.length === 0 ? (
                <p className="empty-message">
                    No hay límites definidos para este mes. Puedes añadirlos
                    desde el editor de categorías.
                </p>
            ) : (
                <div className="monthly-budgets-list">
                    {presupuestos.map(presupuesto => {
                        const porcentaje = presupuesto.limiteMensual === 0
                            ? (presupuesto.gastoMes > 0 ? 100 : 0)
                            : Math.min(
                                100,
                                presupuesto.gastoMes
                                    / presupuesto.limiteMensual
                                    * 100
                            );
                        const excedido = presupuesto.excedido > 0;

                        return (
                            <article
                                className={`monthly-budget-item ${
                                    excedido ? "monthly-budget-over" : ""
                                }`}
                                key={presupuesto.categoriaId}
                            >
                                <div className="monthly-budget-title">
                                    <span
                                        className="monthly-budget-color"
                                        style={{
                                            backgroundColor:
                                                presupuesto.color ?? "#808080"
                                        }}
                                    />
                                    <strong>{presupuesto.nombre}</strong>
                                    <span>
                                        {formatoEuro.format(
                                            presupuesto.gastoMes
                                        )}{" "}
                                        de{" "}
                                        {formatoEuro.format(
                                            presupuesto.limiteMensual
                                        )}
                                    </span>
                                </div>
                                <div
                                    className="monthly-budget-track"
                                    role="progressbar"
                                    aria-label={`Gasto de ${presupuesto.nombre}`}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={porcentaje}
                                >
                                    <span
                                        style={{
                                            width: `${porcentaje}%`,
                                            backgroundColor:
                                                excedido
                                                    ? undefined
                                                    : presupuesto.color ?? undefined
                                        }}
                                    />
                                </div>
                                <p
                                    className={`monthly-budget-status ${
                                        excedido ? "monthly-budget-status-over" : ""
                                    }`}
                                >
                                    {excedido
                                        ? `Te has excedido en ${formatoEuro.format(presupuesto.excedido)}`
                                        : `Te quedan ${formatoEuro.format(presupuesto.disponible)} para llegar al límite`}
                                </p>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default PresupuestosCategoriasCard;
