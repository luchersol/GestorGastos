
import type { Movimiento } from "../../../types/Movimiento";
import { SensitiveValue } from "../../../components/common/SensitiveData";

interface Props {
    movimiento: Movimiento;
    onEditar?: () => void;
    onEliminar?: () => void;
}

function MovimientoItem({ movimiento, onEditar, onEliminar }: Props) {

    const esIngreso = movimiento.tipo === "INGRESO";

    const formatoEuro = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR"
    });
    const importeReembolsado = movimiento.importeReembolsado ?? 0;
    const importe = formatoEuro.format(
        esIngreso
            ? movimiento.importe
            : Math.max(0, movimiento.importe - importeReembolsado)
    );

    const fecha = new Intl.DateTimeFormat("es-ES").format(
        new Date(`${movimiento.fecha}T00:00:00`)
    );

    return (
        <article className="movement-item">

            <div className="movement-item-info">

                <div
                    className={`movement-type-icon ${
                        esIngreso ? "income" : "expense"
                    }`}
                >
                    {esIngreso ? "+" : "−"}
                </div>

                <div>
                    <strong>
                        <SensitiveValue tipo="detalles">
                            {movimiento.concepto}
                        </SensitiveValue>
                    </strong>
                    <span>
                        {movimiento.categoriaNombre ??
                            movimiento.categoria?.nombre ??
                            "Sin categoría"}
                    </span>
                    {movimiento.gastoReembolsoId != null && (
                        <span className="movement-refund-label">
                            Reembolso de{" "}
                            {movimiento.gastoReembolsoConcepto ?? "un gasto"}
                        </span>
                    )}
                    {!esIngreso && (movimiento.importeReembolsado ?? 0) > 0 && (
                        <span className="movement-refund-label">
                            <SensitiveValue>
                                Original {formatoEuro.format(movimiento.importe)}
                                {" · Reembolsado "}
                                {formatoEuro.format(importeReembolsado)}
                            </SensitiveValue>
                        </span>
                    )}
                </div>

            </div>

            <span className="movement-item-date">
                {fecha}
            </span>

            <strong className={esIngreso ? "income-text" : "expense-text"}>
                <SensitiveValue>
                    {esIngreso ? "+" : "−"}{importe}
                </SensitiveValue>
            </strong>

            {onEditar && (
                <button
                    type="button"
                    className="button button-secondary"
                    onClick={onEditar}
                    title="Editar movimiento"
                >
                    Editar
                </button>
            )}

            {onEliminar && (
                <button
                    type="button"
                    className="button button-danger"
                    onClick={onEliminar}
                >
                    Eliminar
                </button>
            )}

        </article>
    );
}

export default MovimientoItem;
