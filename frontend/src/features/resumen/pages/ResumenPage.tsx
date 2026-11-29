
import { useEffect, useState } from "react";

import BalanceCard from "../components/BalanceCard";
import IncomeExpenseCards from "../components/IncomeExpenseCards";
import RecentMovements from "../components/RecentMovements";

import estadisticasService, {
    type ResumenFinanciero
} from "../../estadisticas/services/estadisticasService";

import "./ResumenPage.css";

function ResumenPage() {

    const [resumen, setResumen] = useState<ResumenFinanciero>({
        totalIngresos: 0,
        totalGastos: 0,
        balance: 0,
        movimientosRecientes: []
    });
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        async function cargarResumen() {
            try {
                setCargando(true);
                setError("");

                const datos =
                    await estadisticasService.obtenerResumenFinanciero();
                setResumen(datos);

            } catch (e) {
                console.error("Error al cargar el resumen:", e);
                setError("No se ha podido cargar el resumen financiero.");
            } finally {
                setCargando(false);
            }
        }

        cargarResumen();

    }, []);

    if (cargando) {
        return (
            <section className="page">
                <div className="page-heading">
                    <div>
                        <h1>Resumen</h1>
                        <p>Consulta el estado general de tus finanzas.</p>
                    </div>
                </div>

                <p>Cargando información financiera...</p>
            </section>
        );
    }

    if (error) {
        return (
            <section className="page">
                <div className="page-heading">
                    <div>
                        <h1>Resumen</h1>
                        <p>Consulta el estado general de tus finanzas.</p>
                    </div>
                </div>

                <p className="error-message">{error}</p>
            </section>
        );
    }

    return (
        <section className="page">

            <div className="page-heading">
                <div>
                    <h1>Resumen</h1>
                    <p>Consulta el estado general de tus finanzas.</p>
                </div>
            </div>

            <div className="summary-grid">

                <BalanceCard balance={resumen.balance} />

                <IncomeExpenseCards
                    ingresos={resumen.totalIngresos}
                    gastos={resumen.totalGastos}
                />

            </div>

            <RecentMovements movimientos={resumen.movimientosRecientes} />

        </section>
    );
}

export default ResumenPage;
