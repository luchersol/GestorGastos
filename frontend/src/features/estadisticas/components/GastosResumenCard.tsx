import type { ResumenGastos } from "../services/estadisticasService";
import { SensitiveValue } from "../../../components/common/SensitiveData";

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
                    <strong>
                        <SensitiveValue>
                            {formatoEuro.format(datos.totalGastos)}
                        </SensitiveValue>
                    </strong>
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
                        <SensitiveValue>
                            {formatoEuro.format(datos.gastoMedioPorMovimiento)}
                        </SensitiveValue>
                    </strong>
                </div>
                <div className="statistics-summary-item">
                    <span>Media mensual</span>
                    <strong>
                        <SensitiveValue>
                            {formatoEuro.format(datos.gastoMedioMensual)}
                        </SensitiveValue>
                    </strong>
                    <small>En meses con movimientos registrados</small>
                </div>
                <div className="statistics-summary-item">
                    <span>Mes con mayor gasto</span>
                    <strong className="statistics-summary-month">
                        <SensitiveValue>
                            {datos.mesMayorGasto ?? "Sin gastos"}
                        </SensitiveValue>
                    </strong>
                    {datos.mesMayorGasto && (
                        <small>
                            <SensitiveValue>
                                {formatoEuro.format(datos.importeMesMayorGasto)}
                            </SensitiveValue>
                        </small>
                    )}
                </div>
            </div>
        </section>
    );
}

export default GastosResumenCard;
