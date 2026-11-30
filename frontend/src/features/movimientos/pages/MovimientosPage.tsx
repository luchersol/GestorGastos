
import { useState } from "react";

import { useMovimientos } from "../hooks/useMovimientos";
import movimientoService from "../services/movimientoService";
import MovimientoFilters from "../components/MovimientoFilters";
import MovimientoList from "../components/MovimientoList";
import MovimientoForm from "../components/MovimientoForm";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import { usePrivacy } from "../../../contexts/usePrivacy";

import type {
    TipoMovimiento,
    Movimiento
} from "../../../types/Movimiento";

import "./MovimientosPage.css";

function formatearMes(mes: string) {
    return new Intl.DateTimeFormat("es-ES", {
        month: "long",
        year: "numeric"
    }).format(new Date(`${mes}-01T12:00:00`));
}

function MovimientosPage() {
    const { ocultarDatos, preferencias } = usePrivacy();

    const {
        movimientosFiltrados,
        filtros,
        mesSeleccionado,
        mostrarPaginacionMensual,
        mesActual,
        cargando,
        error,
        actualizarFiltro,
        aplicarFiltros,
        limpiarFiltros,
        moverMes,
        recargar
    } = useMovimientos();

    const [tipoFormulario, setTipoFormulario] =
        useState<TipoMovimiento | null>(null);

    const [movimientoEditar, setMovimientoEditar] =
        useState<Movimiento | null>(null);
    const [movimientoAEliminar, setMovimientoAEliminar] =
        useState<Movimiento | null>(null);

    // Abrir formulario para crear
    function abrirFormulario(tipo: TipoMovimiento) {
        setMovimientoEditar(null);
        setTipoFormulario(tipo);
    }

    // Abrir formulario para editar
    function editarMovimiento(movimiento: Movimiento) {
        setMovimientoEditar(movimiento);
        setTipoFormulario(movimiento.tipo);
    }

    async function eliminarMovimiento() {
        if (!movimientoAEliminar) return;
        const movimiento = movimientoAEliminar;
        setMovimientoAEliminar(null);

        try {
            await movimientoService.eliminar(
                movimiento.id,
                movimiento.tipo
            );

            await recargar();
        } catch (error) {
            console.error("Error al eliminar movimiento:", error);
            alert("No se ha podido eliminar el movimiento.");
        }
    }

    // Cerrar formulario
    function cerrarFormulario() {
        setTipoFormulario(null);
        setMovimientoEditar(null);
    }

    // Finalizar operación
    async function finalizarGuardado() {
        cerrarFormulario();
        await recargar();
    }

    return (
        <section className="page">

            <div className="page-heading">
                <div>
                    <h1>Movimientos</h1>
                    <p>
                        Consulta y administra tus ingresos y gastos.
                    </p>
                </div>

                <div className="movement-actions">

                    <button
                        className="button button-income"
                        onClick={() => abrirFormulario("INGRESO")}
                    >
                        + Ingreso
                    </button>

                    <button
                        className="button button-expense"
                        onClick={() => abrirFormulario("GASTO")}
                    >
                        + Gasto
                    </button>

                </div>
            </div>

            <div className="content-card">

                <div className="movement-toolbar">
                    <div>
                        <h2>Movimientos</h2>
                        <p>
                            {movimientosFiltrados.length} movimientos
                            encontrados
                        </p>
                    </div>

                    {mostrarPaginacionMensual && (
                        <div className="movement-month-pagination">
                            <button
                                type="button"
                                className="button button-secondary"
                                aria-label="Mostrar mes anterior"
                                onClick={() => moverMes(-1)}
                            >
                                ‹
                            </button>
                            <span>{formatearMes(mesSeleccionado)}</span>
                            <button
                                type="button"
                                className="button button-secondary"
                                aria-label="Mostrar mes siguiente"
                                disabled={mesSeleccionado >= mesActual}
                                onClick={() => moverMes(1)}
                            >
                                ›
                            </button>
                        </div>
                    )}
                </div>

                <MovimientoFilters
                    filtros={filtros}
                    actualizarFiltro={actualizarFiltro}
                    aplicarFiltros={aplicarFiltros}
                    limpiarFiltros={limpiarFiltros}
                />

                <MovimientoList
                    movimientos={movimientosFiltrados}
                    cargando={cargando}
                    error={error}
                    onEditar={editarMovimiento}
                    onEliminar={setMovimientoAEliminar}
                />

            </div>

            {tipoFormulario && (
                <MovimientoForm
                    key={`${tipoFormulario}-${movimientoEditar?.id ?? "nuevo"}`}
                    tipo={tipoFormulario}
                    movimiento={movimientoEditar}
                    onCerrar={cerrarFormulario}
                    onGuardado={finalizarGuardado}
                />
            )}

            <ConfirmDialog
                open={movimientoAEliminar !== null}
                title="Eliminar movimiento"
                message={
                    movimientoAEliminar
                        ? ocultarDatos && preferencias.ocultarDetalles
                            ? "¿Estás seguro de que quieres eliminar este movimiento?"
                            : `¿Estás seguro de que quieres eliminar el movimiento "${movimientoAEliminar.concepto}"?`
                        : ""
                }
                confirmLabel="Eliminar"
                onCancel={() => setMovimientoAEliminar(null)}
                onConfirm={() => void eliminarMovimiento()}
            />

        </section>
    );
}

export default MovimientosPage;
