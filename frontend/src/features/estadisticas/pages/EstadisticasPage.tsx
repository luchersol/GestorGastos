
import { useEffect, useRef, useState } from "react";

import IncomeExpenseChart, {
    type ComparacionMensual
} from "../components/IncomeExpenseCart";

import CategoryChart from "../components/CategoryChart";

import BalanceChart, {
    type BalanceMensual
} from "../components/BalanceChart";
import DailyBalanceChart from "../components/DailyBalanceChart";
import GastosResumenCard from "../components/GastosResumenCard";
import MonthlyExpensesChart from "../components/MonthlyExpensesChart";
import PresupuestosCategoriasCard from "../components/PresupuestosCategoriasCard";

import estadisticasService, {
    type BalanceDiario,
    type EstadisticasMensuales,
    type GastoPorCategoria,
    type ResumenGastos
} from "../services/estadisticasService";

import "./EstadisticasPage.css";

type SeccionEstadisticas = "resumen" | "gastos" | "balance" | "todas";

function obtenerMesActual() {
    const ahora = new Date();
    return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}`;
}

function EstadisticasPage() {

    const [comparacionMensual, setComparacionMensual] =
        useState<ComparacionMensual[]>([]);

    const [gastosPorCategoria, setGastosPorCategoria] =
        useState<GastoPorCategoria[]>([]);

    const [evolucionBalance, setEvolucionBalance] =
        useState<BalanceMensual[]>([]);
    const [evolucionDiariaBalance, setEvolucionDiariaBalance] =
        useState<BalanceDiario[]>([]);

    const [resumenGastos, setResumenGastos] = useState<ResumenGastos>({
        totalGastos: 0,
        numeroGastos: 0,
        gastoMedioPorMovimiento: 0,
        gastoMedioMensual: 0,
        mesMayorGasto: null,
        importeMesMayorGasto: 0
    });
    const [modoVisualizacion, setModoVisualizacion] =
        useState<"grid" | "list" | "carousel">("grid");
    const [seccionActiva, setSeccionActiva] =
        useState<SeccionEstadisticas>("resumen");
    const [indiceCarrusel, setIndiceCarrusel] = useState(0);
    const [mesGastos, setMesGastos] =
        useState(obtenerMesActual);
    const [mesPresupuestos, setMesPresupuestos] =
        useState(obtenerMesActual);
    const [mesesSincronizados, setMesesSincronizados] = useState(false);
    const [estadisticasPorMes, setEstadisticasPorMes] =
        useState<Record<string, EstadisticasMensuales>>({});
    const [mesesCargando, setMesesCargando] =
        useState<Record<string, boolean>>({});
    const [erroresPorMes, setErroresPorMes] =
        useState<Record<string, string>>({});
    const solicitudesMensuales = useRef(new Set<string>());

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const esCarrusel = modoVisualizacion === "carousel";
    const mostrarGastosMensuales =
        (seccionActiva === "gastos" &&
            (!esCarrusel || indiceCarrusel === 2)) ||
        (seccionActiva === "todas" &&
            (!esCarrusel || indiceCarrusel === 1));
    const mostrarPresupuestosMensuales =
        (seccionActiva === "gastos" &&
            (!esCarrusel || indiceCarrusel === 1)) ||
        (seccionActiva === "todas" &&
            (!esCarrusel || indiceCarrusel === 5));

    useEffect(() => {

        async function cargarEstadisticas() {
            try {
                setCargando(true);
                setError("");

                const estadisticas =
                    await estadisticasService.obtenerEstadisticas();

                setComparacionMensual(estadisticas.comparacionMensual);
                setGastosPorCategoria(estadisticas.gastosPorCategoria);
                setEvolucionBalance(estadisticas.evolucionBalance);
                setEvolucionDiariaBalance(
                    estadisticas.evolucionDiariaBalance
                );
                setResumenGastos(estadisticas.resumenGastos);

            } catch (e) {
                console.error("Error al cargar las estadísticas:", e);
                setError("No se han podido cargar las estadísticas.");
            } finally {
                setCargando(false);
            }
        }

        cargarEstadisticas();

    }, []);

    useEffect(() => {
        const mesesNecesarios = new Set<string>();
        if (mostrarGastosMensuales) {
            mesesNecesarios.add(mesGastos);
        }
        if (mostrarPresupuestosMensuales) {
            mesesNecesarios.add(mesPresupuestos);
        }

        for (const mes of mesesNecesarios) {
            if (
                estadisticasPorMes[mes] ||
                solicitudesMensuales.current.has(mes)
            ) {
                continue;
            }

            solicitudesMensuales.current.add(mes);
            setMesesCargando(actual => ({ ...actual, [mes]: true }));
            setErroresPorMes(actual => ({ ...actual, [mes]: "" }));

            void estadisticasService.obtenerEstadisticasMensuales(mes)
                .then(resultado => {
                    setEstadisticasPorMes(actual => ({
                        ...actual,
                        [mes]: resultado
                    }));
                })
                .catch(e => {
                    console.error(
                        `Error al cargar las estadísticas de ${mes}:`,
                        e
                    );
                    setErroresPorMes(actual => ({
                        ...actual,
                        [mes]: "No se han podido cargar las estadísticas del mes."
                    }));
                })
                .finally(() => {
                    solicitudesMensuales.current.delete(mes);
                    setMesesCargando(actual => ({
                        ...actual,
                        [mes]: false
                    }));
                });
        }
    }, [
        mesGastos,
        mesPresupuestos,
        estadisticasPorMes,
        mostrarGastosMensuales,
        mostrarPresupuestosMensuales
    ]);

    function cambiarMesGastos(mes: string) {
        setMesGastos(mes);
        if (mesesSincronizados) {
            setMesPresupuestos(mes);
        }
    }

    function cambiarMesPresupuestos(mes: string) {
        setMesPresupuestos(mes);
        if (mesesSincronizados) {
            setMesGastos(mes);
        }
    }

    function cambiarSincronizacionMeses(sincronizar: boolean) {
        setMesesSincronizados(sincronizar);
        if (sincronizar) {
            setMesPresupuestos(mesGastos);
        }
    }

    const panelesPorSeccion = {
        resumen: [
            <div
                key="resumen-visual"
                className="statistics-chart-summary"
            >
                <IncomeExpenseChart datos={comparacionMensual} />
                <GastosResumenCard datos={resumenGastos} />
            </div>
        ],
        gastos: [
            <div
                key="resumen-categorias"
                className="statistics-chart-summary"
            >
                <CategoryChart datos={gastosPorCategoria} />
                <GastosResumenCard datos={resumenGastos} />
            </div>,
            <PresupuestosCategoriasCard
                key="presupuestos-categoria"
                mes={mesPresupuestos}
                onCambiarMes={cambiarMesPresupuestos}
                presupuestos={
                    estadisticasPorMes[mesPresupuestos]?.presupuestos ?? []
                }
                cargando={mesesCargando[mesPresupuestos] ?? false}
                error={erroresPorMes[mesPresupuestos] ?? ""}
            />,
            <MonthlyExpensesChart
                key="gastos-diarios"
                mes={mesGastos}
                onCambiarMes={cambiarMesGastos}
                datos={estadisticasPorMes[mesGastos]?.gastosDiarios ?? []}
                cargando={mesesCargando[mesGastos] ?? false}
                error={erroresPorMes[mesGastos] ?? ""}
            />
        ],
        balance: [
            <BalanceChart
                key="balance"
                datos={evolucionBalance}
            />,
            <DailyBalanceChart
                key="balance-diario"
                datos={evolucionDiariaBalance}
            />
        ],
        todas: [
            <IncomeExpenseChart
                key="ingresos-gastos"
                datos={comparacionMensual}
            />,
            <MonthlyExpensesChart
                key="gastos-diarios"
                mes={mesGastos}
                onCambiarMes={cambiarMesGastos}
                datos={estadisticasPorMes[mesGastos]?.gastosDiarios ?? []}
                cargando={mesesCargando[mesGastos] ?? false}
                error={erroresPorMes[mesGastos] ?? ""}
            />,
            <div
                key="resumen-categorias"
                className="statistics-chart-summary"
            >
                <CategoryChart datos={gastosPorCategoria} />
                <GastosResumenCard datos={resumenGastos} />
            </div>,
            <BalanceChart
                key="balance"
                datos={evolucionBalance}
            />,
            <DailyBalanceChart
                key="balance-diario"
                datos={evolucionDiariaBalance}
            />,
            <PresupuestosCategoriasCard
                key="presupuestos-categoria"
                mes={mesPresupuestos}
                onCambiarMes={cambiarMesPresupuestos}
                presupuestos={
                    estadisticasPorMes[mesPresupuestos]?.presupuestos ?? []
                }
                cargando={mesesCargando[mesPresupuestos] ?? false}
                error={erroresPorMes[mesPresupuestos] ?? ""}
            />
        ]
    };
    const panelesVisibles = panelesPorSeccion[seccionActiva];

    function mostrarPanelAnterior() {
        setIndiceCarrusel(actual =>
            (actual + panelesVisibles.length - 1) % panelesVisibles.length
        );
    }

    function mostrarPanelSiguiente() {
        setIndiceCarrusel(actual =>
            (actual + 1) % panelesVisibles.length
        );
    }

    function cambiarSeccion(seccion: SeccionEstadisticas) {
        setSeccionActiva(seccion);
        setIndiceCarrusel(0);
    }

    if (cargando) {
        return (
            <section className="page">
                <div className="page-heading">
                    <div>
                        <h1>Estadísticas</h1>
                        <p>Analiza la evolución de tus ingresos y gastos.</p>
                    </div>
                </div>

                <p>Cargando estadísticas...</p>
            </section>
        );
    }

    if (error) {
        return (
            <section className="page">
                <div className="page-heading">
                    <div>
                        <h1>Estadísticas</h1>
                        <p>Analiza la evolución de tus ingresos y gastos.</p>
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
                    <h1>Estadísticas</h1>
                    <p>
                        Analiza la evolución de tus ingresos y gastos.
                    </p>
                </div>

            </div>

            <nav
                className="statistics-sections"
                aria-label="Secciones de estadísticas"
            >
                <button
                    type="button"
                    className="statistics-section-button"
                    aria-pressed={seccionActiva === "resumen"}
                    onClick={() => cambiarSeccion("resumen")}
                >
                    Resumen
                </button>
                <button
                    type="button"
                    className="statistics-section-button"
                    aria-pressed={seccionActiva === "gastos"}
                    onClick={() => cambiarSeccion("gastos")}
                >
                    Gastos
                </button>
                <button
                    type="button"
                    className="statistics-section-button"
                    aria-pressed={seccionActiva === "balance"}
                    onClick={() => cambiarSeccion("balance")}
                >
                    Balance
                </button>
                <button
                    type="button"
                    className="statistics-section-button"
                    aria-pressed={seccionActiva === "todas"}
                    onClick={() => cambiarSeccion("todas")}
                >
                    Todas
                </button>
            </nav>

            <div className="statistics-layout-toolbar">
                <span>Visualizar como</span>
                <div
                    className="statistics-view-controls"
                    role="group"
                    aria-label="Modo de visualización de estadísticas"
                >
                    <button
                        type="button"
                        className="button button-secondary statistics-view-button"
                        aria-pressed={modoVisualizacion === "grid"}
                        onClick={() => setModoVisualizacion("grid")}
                    >
                        Cuadrícula
                    </button>
                    <button
                        type="button"
                        className="button button-secondary statistics-view-button"
                        aria-pressed={modoVisualizacion === "list"}
                        onClick={() => setModoVisualizacion("list")}
                    >
                        Listado
                    </button>
                    <button
                        type="button"
                        className="button button-secondary statistics-view-button"
                        aria-pressed={modoVisualizacion === "carousel"}
                        onClick={() => setModoVisualizacion("carousel")}
                    >
                        Carrusel
                    </button>
                </div>
                <label className="statistics-month-sync">
                    <span className="statistics-month-sync-copy">
                        <strong>Sincronizar meses</strong>
                        <small>Usar el mismo mes en ambas gráficas</small>
                    </span>
                    <input
                        type="checkbox"
                        checked={mesesSincronizados}
                        onChange={event =>
                            cambiarSincronizacionMeses(event.target.checked)
                        }
                    />
                    <span
                        className="statistics-month-sync-switch"
                        aria-hidden="true"
                    />
                </label>
            </div>

            {modoVisualizacion === "carousel" ? (
                <div className="statistics-carousel">
                    <button
                        type="button"
                        className="button button-secondary"
                        aria-label="Mostrar estadística anterior"
                        onClick={mostrarPanelAnterior}
                    >
                        Anterior
                    </button>

                    <div className="statistics-carousel-content">
                        <div aria-live="polite">
                            {panelesVisibles[indiceCarrusel]}
                        </div>
                        <p className="statistics-carousel-position">
                            {indiceCarrusel + 1} / {panelesVisibles.length}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="button button-secondary"
                        aria-label="Mostrar siguiente estadística"
                        onClick={mostrarPanelSiguiente}
                    >
                        Siguiente
                    </button>
                </div>
            ) : (
                <div
                    className={`statistics-grid ${
                        modoVisualizacion === "list"
                            ? "statistics-view-list"
                            : ""
                    }`}
                >
                    {panelesVisibles}
                </div>
            )}

        </section>
    );
}

export default EstadisticasPage;
