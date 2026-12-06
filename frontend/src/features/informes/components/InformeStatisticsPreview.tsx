import type { EstadisticaInforme } from "../services/plantillaInformeService";
import {
    SensitiveRegion,
    SensitiveValue
} from "../../../components/common/SensitiveData";

interface Props {
    estadisticas: EstadisticaInforme[];
    totalGastos: number;
    numeroGastos: number;
    fechaMayorGasto: string | undefined;
    importeMayorGasto: number;
    gastosPorDia: [string, number][];
    maximoGastoDiario: number;
    comparacionMensual: [
        string,
        { ingresos: number; gastos: number }
    ][];
    gastosPorCategoria: {
        id: number;
        nombre: string;
        importe: number;
    }[];
    maximoGastoCategoria: number;
}

const formatoEuro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
});

function formatearFecha(fecha: string) {
    return new Intl.DateTimeFormat("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    }).format(new Date(`${fecha}T12:00:00`));
}

function InformeStatisticsPreview({
    estadisticas,
    totalGastos,
    numeroGastos,
    fechaMayorGasto,
    importeMayorGasto,
    gastosPorDia,
    maximoGastoDiario,
    comparacionMensual,
    gastosPorCategoria,
    maximoGastoCategoria
}: Props) {
    return (
        <>
            {estadisticas.includes("mediaGasto") && (
                <div className="pdf-report-metrics">
                    <div>
                        <span>Gasto medio por movimiento</span>
                        <strong>
                            <SensitiveValue>
                                {formatoEuro.format(
                                    numeroGastos > 0
                                        ? totalGastos / numeroGastos
                                        : 0
                                )}
                            </SensitiveValue>
                        </strong>
                    </div>
                </div>
            )}

            {estadisticas.includes("diaMayorGasto") && (
                <div className="pdf-report-metrics pdf-report-statistic-block">
                    <div>
                        <span>Día de mayor gasto</span>
                        <strong>
                            <SensitiveValue>
                                {fechaMayorGasto
                                    ? formatearFecha(fechaMayorGasto)
                                    : "Sin gastos"}
                            </SensitiveValue>
                        </strong>
                        {fechaMayorGasto && (
                            <small>
                                <SensitiveValue>
                                    {formatoEuro.format(importeMayorGasto)}
                                </SensitiveValue>
                            </small>
                        )}
                    </div>
                </div>
            )}

            {estadisticas.includes("evolucionDiaria") && (
                <div className="pdf-report-statistic-block">
                    <h4>Gastos por día</h4>
                    {gastosPorDia.length === 0 ? (
                        <p>No hay gastos en el periodo seleccionado.</p>
                    ) : (
                        <div className="pdf-report-category-bars">
                            {gastosPorDia.map(([fecha, importe]) => (
                                <SensitiveRegion
                                    className="pdf-report-bar-placeholder"
                                    key={fecha}
                                >
                                    <div className="pdf-report-category-bar">
                                        <span>{formatearFecha(fecha)}</span>
                                        <div>
                                            <i
                                                style={{
                                                    width: `${Math.max(
                                                        3,
                                                        maximoGastoDiario > 0
                                                            ? (importe /
                                                                  maximoGastoDiario) *
                                                                  100
                                                            : 0
                                                    )}%`
                                                }}
                                            />
                                        </div>
                                        <strong>
                                            <SensitiveValue>
                                                {formatoEuro.format(importe)}
                                            </SensitiveValue>
                                        </strong>
                                    </div>
                                </SensitiveRegion>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {estadisticas.includes("comparacionMensual") && (
                <div className="pdf-report-table-wrap pdf-report-statistic-block">
                    <h4>Comparativa mensual</h4>
                    <table className="pdf-report-table">
                        <thead>
                            <tr>
                                <th>Mes</th>
                                <th className="pdf-report-number">Ingresos</th>
                                <th className="pdf-report-number">Gastos</th>
                                <th className="pdf-report-number">Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comparacionMensual.length === 0 ? (
                                <tr>
                                    <td colSpan={4}>No hay datos en el periodo.</td>
                                </tr>
                            ) : (
                                comparacionMensual.map(([mes, totales]) => (
                                    <tr key={mes}>
                                        <td>
                                            {new Intl.DateTimeFormat("es-ES", {
                                                month: "long",
                                                year: "numeric"
                                            }).format(
                                                new Date(`${mes}-01T12:00:00`)
                                            )}
                                        </td>
                                        <td className="pdf-report-number">
                                            <SensitiveValue>
                                                {formatoEuro.format(
                                                    totales.ingresos
                                                )}
                                            </SensitiveValue>
                                        </td>
                                        <td className="pdf-report-number">
                                            <SensitiveValue>
                                                {formatoEuro.format(totales.gastos)}
                                            </SensitiveValue>
                                        </td>
                                        <td className="pdf-report-number">
                                            <SensitiveValue tipo="balances">
                                                {formatoEuro.format(
                                                    totales.ingresos -
                                                        totales.gastos
                                                )}
                                            </SensitiveValue>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {estadisticas.includes("gastosPorCategoria") &&
                gastosPorCategoria.length > 0 && (
                    <div className="pdf-report-category-bars">
                        <h4>Gastos por categoría</h4>
                        {gastosPorCategoria.slice(0, 10).map(categoria => (
                            <SensitiveRegion
                                className="pdf-report-bar-placeholder"
                                key={categoria.id}
                            >
                                <div className="pdf-report-category-bar">
                                    <span>{categoria.nombre}</span>
                                    <div>
                                        <i
                                            style={{
                                                width: `${Math.max(
                                                    3,
                                                    maximoGastoCategoria > 0
                                                        ? (categoria.importe /
                                                              maximoGastoCategoria) *
                                                              100
                                                        : 0
                                                )}%`
                                            }}
                                        />
                                    </div>
                                    <strong>
                                        <SensitiveValue>
                                            {formatoEuro.format(categoria.importe)}
                                        </SensitiveValue>
                                    </strong>
                                </div>
                            </SensitiveRegion>
                        ))}
                    </div>
                )}
        </>
    );
}

export default InformeStatisticsPreview;
