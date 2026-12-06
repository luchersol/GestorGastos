import type { ResumenAhorro } from "../services/estadisticasService";
import { SensitiveValue } from "../../../components/common/SensitiveData";

interface Props {
    datos: ResumenAhorro;
}

const formatoEuro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
});

function AhorroResumenCard({ datos }: Props) {
    return (
        <section className="content-card chart-card statistics-summary-card">
            <h2>Resumen de ahorro</h2>
            <div className="statistics-summary-grid">
                <div className="statistics-summary-item">
                    <span>Ahorro total</span>
                    <strong>
                        <SensitiveValue>
                            {formatoEuro.format(datos.ahorroTotal)}
                        </SensitiveValue>
                    </strong>
                </div>
                <div className="statistics-summary-item">
                    <span>Tasa de ahorro</span>
                    <strong>{datos.tasaAhorro.toFixed(2)} %</strong>
                </div>
                <div className="statistics-summary-item">
                    <span>Ahorro medio mensual</span>
                    <strong>
                        <SensitiveValue>
                            {formatoEuro.format(datos.ahorroMedioMensual)}
                        </SensitiveValue>
                    </strong>
                </div>
                <div className="statistics-summary-item">
                    <span>Mejor mes</span>
                    <strong className="statistics-summary-month">
                        {datos.mejorMesAhorro ?? "Sin datos"}
                    </strong>
                    {datos.mejorMesAhorro && (
                        <small>
                            <SensitiveValue>
                                {formatoEuro.format(datos.importeMejorMesAhorro)}
                            </SensitiveValue>
                        </small>
                    )}
                </div>
                <div className="statistics-summary-item">
                    <span>Mes con mayor déficit</span>
                    <strong className="statistics-summary-month">
                        {datos.peorMesAhorro ?? "Sin datos"}
                    </strong>
                    {datos.peorMesAhorro && (
                        <small>
                            <SensitiveValue>
                                {formatoEuro.format(datos.importePeorMesAhorro)}
                            </SensitiveValue>
                        </small>
                    )}
                </div>
                <div className="statistics-summary-item">
                    <span>Meses con ahorro</span>
                    <strong>{datos.mesesConAhorro}</strong>
                </div>
                <div className="statistics-summary-item">
                    <span>Meses con déficit</span>
                    <strong>{datos.mesesConDeficit}</strong>
                </div>
                <div className="statistics-summary-item">
                    <span>Racha máxima de ahorro</span>
                    <strong>
                        {datos.rachaMesesAhorro}{" "}
                        {datos.rachaMesesAhorro === 1 ? "mes" : "meses"}
                    </strong>
                </div>
            </div>
        </section>
    );
}

export default AhorroResumenCard;
