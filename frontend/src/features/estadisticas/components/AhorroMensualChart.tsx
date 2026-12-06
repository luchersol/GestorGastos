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

import type { AhorroMensual } from "../services/estadisticasService";
import { SensitiveChart } from "../../../components/common/SensitiveData";

interface Props {
    datos: AhorroMensual[];
}

const formatoEuro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
});

function AhorroMensualChart({ datos }: Props) {
    return (
        <section className="content-card chart-card">
            <h2>Ahorro mensual</h2>
            <p className="chart-description">
                Diferencia entre ingresos y gastos en cada mes.
            </p>
            {datos.length === 0 ? (
                <p className="empty-message">
                    No hay datos suficientes para calcular el ahorro mensual.
                </p>
            ) : (
                <SensitiveChart
                    className="chart-container"
                    tipo="balances"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={datos}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="mes" />
                            <YAxis />
                            <Tooltip
                                formatter={valor =>
                                    formatoEuro.format(Number(valor))
                                }
                            />
                            <Bar dataKey="ahorro" name="Ahorro" radius={[4, 4, 0, 0]}>
                                {datos.map(mes => (
                                    <Cell
                                        key={mes.mes}
                                        fill={
                                            mes.ahorro >= 0
                                                ? "var(--color-income)"
                                                : "var(--color-expense)"
                                        }
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </SensitiveChart>
            )}
        </section>
    );
}

export default AhorroMensualChart;
