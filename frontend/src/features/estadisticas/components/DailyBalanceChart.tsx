import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

import type { BalanceDiario } from "../services/estadisticasService";
import { SensitiveChart } from "../../../components/common/SensitiveData";

interface Props {
    datos: BalanceDiario[];
}

const formatoEuro = (valor: number) =>
    `${valor.toLocaleString("es-ES", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })} €`;

function formatearFecha(fecha: string) {
    return new Intl.DateTimeFormat("es-ES", {
        day: "2-digit",
        month: "short"
    }).format(new Date(`${fecha}T12:00:00`));
}

function DailyBalanceChart({ datos }: Props) {
    return (
        <section className="content-card chart-card">
            <h2>Evolución diaria del balance</h2>

            {datos.length === 0 ? (
                <p className="empty-message">
                    No hay movimientos para mostrar la evolución diaria.
                </p>
            ) : (
                <SensitiveChart
                    className="chart-container"
                    tipo="balances"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={datos}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="fecha"
                                tickFormatter={formatearFecha}
                                minTickGap={20}
                            />
                            <YAxis />
                            <Tooltip
                                labelFormatter={(label) =>
                                    formatearFecha(String(label))
                                }
                                formatter={(value) =>
                                    formatoEuro(Number(value))
                                }
                            />
                            <Line
                                type="monotone"
                                dataKey="balance"
                                name="Balance"
                                stroke="#5369D8"
                                strokeWidth={3}
                                dot={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </SensitiveChart>
            )}
        </section>
    );
}

export default DailyBalanceChart;
