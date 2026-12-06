
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";
import { SensitiveChart } from "../../../components/common/SensitiveData";

export interface BalanceMensual {
    mes: string;
    balance: number;
}

interface Props {
    datos: BalanceMensual[];
}

function BalanceChart({ datos }: Props) {
    return (
        <section className="content-card chart-card">
            <h2>Evolución del balance acumulado</h2>
            <p className="chart-description">
                Cada punto suma los ingresos menos los gastos de todos los
                meses hasta ese momento. Sube cuando ahorras y baja cuando
                gastas más de lo que ingresas.
            </p>

            {datos.length === 0 ? (
                <p className="empty-message">
                    No hay datos suficientes para mostrar la evolución.
                </p>
            ) : (
                <SensitiveChart
                    className="chart-container"
                    tipo="balances"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={datos}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="mes" />
                            <YAxis />

                            <Tooltip
                                formatter={(value) =>
                                    `${Number(value).toFixed(2)} €`
                                }
                            />

                            <Line
                                type="monotone"
                                dataKey="balance"
                                name="Balance"
                                stroke="#5369D8"
                                strokeWidth={3}
                                dot={{ r: 4 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </SensitiveChart>
            )}
        </section>
    );
}

export default BalanceChart;
