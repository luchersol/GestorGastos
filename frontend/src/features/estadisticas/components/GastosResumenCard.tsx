import type { ResumenGastos } from "../services/estadisticasService";

interface Props {
    datos: ResumenGastos;
}

const formatoEuro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
});

function GastosResumenCard({ datos }: Props) {
    return (
        <section className="content-card chart-card statistics-summary-card">
            <h2>Resumen de gastos</h2>
            <div className="statistics-summary-grid">
                <div className="statistics-summary-item">
                    <span>Gasto total</span>
                    <strong>{formatoEuro.format(datos.totalGastos)}</strong>
                </div>
                <div className="statistics-summary-item">
                    <span>Gastos registrados</span>
                    <strong>
                        {datos.numeroGastos.toLocaleString("es-ES")}
                    </strong>
                </div>
                <div className="statistics-summary-item">
                    <span>Media por movimiento</span>
                    <strong>
                        {formatoEuro.format(datos.gastoMedioPorMovimiento)}
                    </strong>
                </div>
                <div className="statistics-summary-item">
                    <span>Media mensual</span>
                    <strong>
                        {formatoEuro.format(datos.gastoMedioMensual)}
                    </strong>
                    <small>En meses con movimientos registrados</small>
                </div>
                <div className="statistics-summary-item">
                    <span>Mes con mayor gasto</span>
                    <strong className="statistics-summary-month">
                        {datos.mesMayorGasto ?? "Sin gastos"}
                    </strong>
                    {datos.mesMayorGasto && (
                        <small>
                            {formatoEuro.format(datos.importeMesMayorGasto)}
                        </small>
                    )}
                </div>
            </div>
        </section>
    );
}

export default GastosResumenCard;
