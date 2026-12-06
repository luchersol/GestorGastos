
import type { Movimiento } from "../../../types/Movimiento";
import MovimientoItem from "../../movimientos/components/MovimientoItem";

interface Props {
    movimientos: Movimiento[];
}

function RecentMovements({ movimientos }: Props) {
    return (
        <section className="content-card">
            <h2>Últimos movimientos</h2>

            {movimientos.length === 0 ? (
                <p className="empty-message">
                    Todavía no hay movimientos.
                </p>
            ) : (
                <div>
                    {movimientos.map((movimiento) => (
                        <MovimientoItem
                            key={`${movimiento.tipo}-${movimiento.id}`}
                            movimiento={movimiento}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export default RecentMovements;
