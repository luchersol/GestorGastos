
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import type { TipoMovimiento, Movimiento } from "../../../types/Movimiento";
import type { Categoria } from "../../../types/Categoria";
import type { Gasto } from "../../../types/Gasto";
import type { Ingreso } from "../../../types/Ingreso";

import FormField from "../../../components/forms/FormField";
import { SensitiveRegion } from "../../../components/common/SensitiveData";
import movimientoService from "../services/movimientoService";
import categoriaService from "../../categorias/services/categoriaService";
import gastoService from "../services/gastoService";
import ingresoService from "../services/ingresoService";
import MovimientoCategoriaField from "./MovimientoCategoriaField";

import "./MovimientoForm.css";

interface MovimientoFormProps {
    tipo: TipoMovimiento;
    movimiento: Movimiento | null;
    onCerrar: () => void;
    onGuardado: () => void;
}

function MovimientoForm({
    tipo,
    movimiento,
    onCerrar,
    onGuardado
}: MovimientoFormProps) {

    const [concepto, setConcepto] = useState(
        movimiento?.concepto ?? ""
    );

    const [importe, setImporte] = useState(
        movimiento?.importe?.toString() ?? ""
    );

    const [fecha, setFecha] = useState(
        movimiento?.fecha ?? new Date().toISOString().split("T")[0]
    );

    const [categoriaId, setCategoriaId] = useState(
        movimiento?.categoria?.id?.toString() ?? ""
    );

    const [observaciones, setObservaciones] = useState(
        movimiento?.observaciones ?? ""
    );

    const [gastoReembolsoId, setGastoReembolsoId] = useState(
        movimiento?.gastoReembolsoId?.toString() ?? ""
    );
    const [gastosParaReembolso, setGastosParaReembolso] = useState<Gasto[]>([]);
    const [ingresosParaReembolso, setIngresosParaReembolso] =
        useState<Ingreso[]>([]);
    const [cargandoReembolsos, setCargandoReembolsos] =
        useState(tipo === "INGRESO");
    const [errorReembolsos, setErrorReembolsos] = useState("");

    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [cargandoCategorias, setCargandoCategorias] = useState(true);
    const [errorCategorias, setErrorCategorias] = useState("");

    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    const esGasto = tipo === "GASTO";
    const esEdicion = movimiento !== null;
    const movimientoTieneCategoriaArchivada =
        esEdicion &&
        !cargandoCategorias &&
        !errorCategorias &&
        !categorias.some(
            categoria =>
                categoria.id === movimiento?.categoriaId &&
                categoria.tipo === tipo
        );

    // Cargar categorías disponibles
    useEffect(() => {

        async function cargarCategorias() {

            try {
                setCargandoCategorias(true);
                setErrorCategorias("");

                const datos = await categoriaService.obtenerTodos();

                const disponibles = datos.filter(
                    categoria => categoria.tipo === tipo && categoria.activa
                );

                setCategorias(disponibles);

            } catch (error) {

                console.error("Error al cargar las categorías:", error);

                setErrorCategorias(
                    "No se han podido cargar las categorías."
                );

            } finally {
                setCargandoCategorias(false);
            }
        }

        cargarCategorias();

    }, [tipo]);

    useEffect(() => {
        if (tipo !== "INGRESO") {
            return;
        }

        let cancelado = false;

        async function cargarReembolsos() {
            try {
                setCargandoReembolsos(true);
                setErrorReembolsos("");
                const [gastos, ingresos] = await Promise.all([
                    gastoService.obtenerTodos(),
                    ingresoService.obtenerTodos()
                ]);
                if (!cancelado) {
                    setGastosParaReembolso(gastos);
                    setIngresosParaReembolso(ingresos);
                }
            } catch (error) {
                console.error("Error al cargar los gastos para reembolso:", error);
                if (!cancelado) {
                    setErrorReembolsos(
                        "No se han podido cargar los gastos para asociar."
                    );
                }
            } finally {
                if (!cancelado) {
                    setCargandoReembolsos(false);
                }
            }
        }

        void cargarReembolsos();

        return () => {
            cancelado = true;
        };
    }, [tipo]);

    const opcionesGastoReembolso = gastosParaReembolso
        .map(gasto => {
            const importeReembolsado = ingresosParaReembolso
                .filter(ingreso =>
                    ingreso.gastoReembolsoId === gasto.id &&
                    ingreso.id !== movimiento?.id
                )
                .reduce((total, ingreso) => total + ingreso.importe, 0);

            return {
                gasto,
                disponible: gasto.importe - importeReembolsado
            };
        })
        .filter(({ gasto, disponible }) =>
            disponible > 0 || gasto.id === Number(gastoReembolsoId)
        )
        .sort((a, b) =>
            b.gasto.fecha.localeCompare(a.gasto.fecha) ||
            a.gasto.concepto.localeCompare(b.gasto.concepto, "es")
        );

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        setError("");

        const valorImporte = Number(importe);
        const valorCategoria = Number(categoriaId);
        const conceptoValidado = concepto.trim();

        if (!conceptoValidado) {
            setError("Introduce un concepto válido.");
            return;
        }

        if (!Number.isFinite(valorImporte) || valorImporte <= 0) {
            setError("Introduce un importe válido.");
            return;
        }

        if (
            !Number.isInteger(valorCategoria) ||
            !categorias.some(
                categoria => categoria.id === valorCategoria
            )
        ) {
            setError("Selecciona una categoría válida.");
            return;
        }

        const gastoReembolsoSeleccionado = gastoReembolsoId
            ? opcionesGastoReembolso.find(
                opcion => opcion.gasto.id === Number(gastoReembolsoId)
            )
            : undefined;
        if (gastoReembolsoId && !gastoReembolsoSeleccionado) {
            setError("Selecciona un gasto disponible para asociar el reembolso.");
            return;
        }
        if (
            gastoReembolsoSeleccionado &&
            valorImporte > gastoReembolsoSeleccionado.disponible
        ) {
            setError(
                "El reembolso no puede superar el importe pendiente del gasto."
            );
            return;
        }

        const datos = {
            concepto: conceptoValidado,
            importe: valorImporte,
            fecha,
            categoriaId: valorCategoria,
            observaciones: observaciones.trim(),
            tipo,
            gastoReembolsoId: esGasto
                ? null
                : gastoReembolsoId
                    ? Number(gastoReembolsoId)
                    : null
        };

        try {

            setGuardando(true);

            if (esEdicion) {

                await movimientoService.actualizar(
                    movimiento.id,
                    datos
                );

            } else {

                await movimientoService.crear(datos);

            }

            onGuardado();

        } catch (error) {

            console.error(
                "Error al guardar el movimiento:",
                error
            );

            setError(
                esEdicion
                    ? "No se ha podido actualizar el movimiento."
                    : "No se ha podido guardar el movimiento."
            );

        } finally {
            setGuardando(false);
        }
    }

    const sinCategorias =
        !cargandoCategorias && categorias.length === 0;

    return (
        <div className="modal-overlay" onClick={onCerrar}>

            <div
                className="movement-modal"
                onClick={event => event.stopPropagation()}
            >

                <div className="modal-heading">

                    <div>
                        <h2>
                            {esEdicion
                                ? `Editar ${esGasto ? "gasto" : "ingreso"}`
                                : `Nuevo ${esGasto ? "gasto" : "ingreso"}`
                            }
                        </h2>

                        <p>
                            {esEdicion
                                ? "Modifica los datos del movimiento."
                                : "Introduce los datos del movimiento."
                            }
                        </p>
                    </div>

                    <button
                        type="button"
                        className="modal-close"
                        onClick={onCerrar}
                    >
                        ×
                    </button>

                </div>

                <form onSubmit={handleSubmit}>

                    <FormField
                        className="form-group"
                        htmlFor="concepto"
                        label="Concepto"
                    >
                        <SensitiveRegion
                            className="form-sensitive-placeholder"
                            tipo="detalles"
                        >
                            <input
                                id="concepto"
                                type="text"
                                value={concepto}
                                onChange={e => setConcepto(e.target.value)}
                                placeholder="Ej. Compra supermercado"
                                required
                            />
                        </SensitiveRegion>

                    </FormField>

                    <div className="form-row">

                        <FormField
                            className="form-group"
                            htmlFor="importe"
                            label="Importe (€)"
                        >
                            <SensitiveRegion className="form-sensitive-placeholder">
                                <input
                                    id="importe"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={importe}
                                    onChange={e => setImporte(e.target.value)}
                                    placeholder="0,00"
                                    required
                                />
                            </SensitiveRegion>

                        </FormField>

                        <FormField
                            className="form-group"
                            htmlFor="fecha"
                            label="Fecha"
                        >
                            <input
                                id="fecha"
                                type="date"
                                value={fecha}
                                onChange={e => setFecha(e.target.value)}
                                required
                            />

                        </FormField>

                    </div>

                    <MovimientoCategoriaField
                        categorias={categorias}
                        categoriaId={categoriaId}
                        cargando={cargandoCategorias}
                        error={errorCategorias}
                        sinCategorias={sinCategorias}
                        categoriaActualArchivada={
                            movimientoTieneCategoriaArchivada
                        }
                        onCambiar={setCategoriaId}
                    />

                    {!esGasto && (
                        <FormField
                            className="form-group"
                            htmlFor="gastoReembolsoId"
                            label="Asociar como reembolso de un gasto"
                        >
                            <select
                                id="gastoReembolsoId"
                                value={gastoReembolsoId}
                                onChange={event =>
                                    setGastoReembolsoId(event.target.value)
                                }
                                disabled={cargandoReembolsos}
                            >
                                <option value="">No es un reembolso</option>
                                {opcionesGastoReembolso.map(
                                    ({ gasto, disponible }) => (
                                        <option
                                            key={gasto.id}
                                            value={gasto.id}
                                        >
                                            {new Intl.DateTimeFormat("es-ES").format(
                                                new Date(`${gasto.fecha}T00:00:00`)
                                            )}{" "}
                                            · {gasto.concepto} · quedan{" "}
                                            {new Intl.NumberFormat("es-ES", {
                                                style: "currency",
                                                currency: "EUR"
                                            }).format(disponible)}
                                        </option>
                                    )
                                )}
                            </select>
                            <small>
                                Los reembolsos vinculados reducen el gasto neto y no
                                se cuentan como ingresos ordinarios.
                            </small>
                            {errorReembolsos && (
                                <p className="form-error">{errorReembolsos}</p>
                            )}
                        </FormField>
                    )}

                    <FormField
                        className="form-group"
                        htmlFor="observaciones"
                        label="Observaciones"
                    >
                        <SensitiveRegion
                            className="form-sensitive-placeholder form-sensitive-placeholder-multiline"
                            tipo="detalles"
                        >
                            <textarea
                                id="observaciones"
                                value={observaciones}
                                onChange={e => setObservaciones(e.target.value)}
                                placeholder="Información adicional (opcional)"
                                rows={3}
                            />
                        </SensitiveRegion>

                    </FormField>

                    {error && (
                        <p className="form-error">
                            {error}
                        </p>
                    )}

                    <div className="modal-actions">

                        <button
                            type="button"
                            className="button button-secondary"
                            onClick={onCerrar}
                            disabled={guardando}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className={`button ${
                                esGasto ? "button-expense" : "button-income"
                            }`}
                            disabled={
                                guardando ||
                                cargandoCategorias ||
                                sinCategorias ||
                                !!errorCategorias
                            }
                        >
                            {guardando
                                ? "Guardando..."
                                : esEdicion
                                    ? "Actualizar"
                                    : esGasto
                                        ? "Guardar gasto"
                                        : "Guardar ingreso"
                            }
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default MovimientoForm;
