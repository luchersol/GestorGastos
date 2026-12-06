import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

import type { GastoDiario } from "../services/estadisticasService";
import {
    SensitiveRegion,
    SensitiveValue
} from "../../../components/common/SensitiveData";

import "./MonthlyExpensesChart.css";

interface Props {
    mes: string;
    onCambiarMes: (mes: string) => void;
    datos: GastoDiario[];
    cargando: boolean;
    error: string;
}

const formatoEuro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
});

const formatoEuroEje = new Intl.NumberFormat("es-ES", {
    maximumFractionDigits: 0,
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

function MonthlyExpensesChart({
    mes,
    onCambiarMes,
    datos,
    cargando,
    error
}: Props) {
    const diaMayorGasto = datos.reduce<GastoDiario | null>(
        (mayor, gasto) =>
            mayor === null || gasto.importe > mayor.importe
                ? gasto
                : mayor,
        null
    );

    return (
        <section className="content-card chart-card monthly-expenses-card">
            <div className="monthly-expenses-header">
                <div>
                    <h2>Gastos por día</h2>
                    <p className="chart-description">
                        Compara cuánto has gastado cada día del mes.
                    </p>
                </div>
                <div
                    className="monthly-expenses-month-picker"
                    aria-label="Mes de los gastos diarios"
                >
                    <button
                        type="button"
                        className="button button-secondary"
                        aria-label="Mes anterior"
                        onClick={() => onCambiarMes(desplazarMes(mes, -1))}
                    >
                        ‹
                    </button>
                    <time className="monthly-expenses-month" dateTime={mes}>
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

            <p className="monthly-expenses-highlight">
                {diaMayorGasto && diaMayorGasto.importe > 0 && !cargando && !error
                    ? (
                        <>
                            Día con más gastos:{" "}
                            <strong>
                                <SensitiveValue>
                                    {new Intl.DateTimeFormat("es-ES", {
                                        day: "numeric",
                                        month: "long"
                                    }).format(
                                        new Date(`${diaMayorGasto.fecha}T12:00:00`)
                                    )}
                                    {" · "}
                                    {formatoEuro.format(diaMayorGasto.importe)}
                                </SensitiveValue>
                            </strong>
                        </>
                    )
                    : null}
            </p>
            <div className="chart-container monthly-expenses-chart-container">
                {cargando ? (
                    <p className="empty-message">Cargando gastos diarios...</p>
                ) : error ? (
                    <p className="error-message">{error}</p>
                ) : diaMayorGasto === null || diaMayorGasto.importe === 0 ? (
                    <p className="empty-message">
                        No hay gastos registrados en este mes.
                    </p>
                ) : (
                    <SensitiveRegion>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={datos}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="fecha"
                                    tickFormatter={fecha =>
                                        String(
                                            new Date(`${fecha}T12:00:00`).getDate()
                                        )
                                    }
                                    minTickGap={12}
                                />
                                <YAxis
                                    width={84}
                                    tickMargin={8}
                                    tick={{ fontSize: 12 }}
                                    tickFormatter={valor =>
                                        `${formatoEuroEje.format(Number(valor))} €`
                                    }
                                />
                                <Tooltip
                                    labelFormatter={fecha =>
                                        new Intl.DateTimeFormat("es-ES", {
                                            day: "numeric",
                                            month: "long"
                                        }).format(
                                            new Date(`${fecha}T12:00:00`)
                                        )
                                    }
                                    formatter={valor =>
                                        formatoEuro.format(Number(valor))
                                    }
                                />
                                <Bar
                                    dataKey="importe"
                                    name="Gasto"
                                    radius={[4, 4, 0, 0]}
                                >
                                    {datos.map(gasto => (
                                        <Cell
                                            key={gasto.fecha}
                                            fill={
                                                gasto.importe ===
                                                diaMayorGasto.importe
                                                    ? "var(--color-expense)"
                                                    : "var(--color-primary)"
                                            }
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </SensitiveRegion>
                )}
            </div>
        </section>
    );
}

export default MonthlyExpensesChart;
