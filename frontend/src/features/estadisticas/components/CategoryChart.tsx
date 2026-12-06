
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend
} from "recharts";

import type { GastoPorCategoria } from "../services/estadisticasService";
import { SensitiveChart } from "../../../components/common/SensitiveData";

import "./CategoryChart.css";

interface Props {
    datos: GastoPorCategoria[];
}

function CategoryChart({ datos }: Props) {
    return (
        <section className="content-card chart-card category-chart-card">
            <h2>Gastos por categoría</h2>

            {datos.length === 0 ? (
                <p className="empty-message">
                    No hay gastos categorizados para mostrar.
                </p>
            ) : (
                <SensitiveChart
                    className="chart-container"
                    tipo="importes"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={datos}
                                dataKey="importe"
                                nameKey="nombre"
                                cx="32%"
                                cy="50%"
                                outerRadius="72%"
                            >
                                {datos.map((dato, index) => (
                                    <Cell
                                        key={`${dato.nombre}-${index}`}
                                        fill={dato.color ?? "#808080"}
                                    />
                                ))}
                            </Pie>

                            <Tooltip
                                formatter={(value) =>
                                    `${Number(value).toFixed(2)} €`
                                }
                            />

                            <Legend
                                align="right"
                                verticalAlign="middle"
                                layout="vertical"
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </SensitiveChart>
            )}
        </section>
    );
}

export default CategoryChart;
