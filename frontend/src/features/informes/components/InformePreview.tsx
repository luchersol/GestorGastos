import type { TipoMovimiento } from "../../../types/Movimiento";
import { SensitiveValue } from "../../../components/common/SensitiveData";
import InformeStatisticsPreview from "./InformeStatisticsPreview";
import type {
    EstadisticaInforme,
    FormatoInforme,
    SeccionInforme
} from "../services/plantillaInformeService";
import type { DatosInforme, MovimientoInforme } from "../types";

interface Props {
    informe: DatosInforme;
    nombreInforme: string;
    desde: string;
    hasta: string;
    formato: FormatoInforme;
    estadisticasSeleccionadas: EstadisticaInforme[];
    secciones: { id: SeccionInforme; titulo: string }[];
    nombrePlantilla: string;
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

function tablaMovimientos(
    movimientos: MovimientoInforme[],
    incluirTipo: boolean
) {
    return (
        <div className="pdf-report-table-wrap">
            <table className="pdf-report-table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        {incluirTipo && <th>Tipo</th>}
                        <th>Concepto</th>
                        <th>Categoría</th>
                        <th className="pdf-report-number">Importe</th>
                        <th>Observaciones</th>
                    </tr>
                </thead>
                <tbody>
                    {movimientos.length === 0 ? (
                        <tr>
                            <td colSpan={incluirTipo ? 6 : 5}>
                                No hay movimientos en el periodo seleccionado.
                            </td>
                        </tr>
                    ) : (
                        movimientos.map(movimiento => (
                            <tr key={`${movimiento.tipo}-${movimiento.id}`}>
                                <td>{formatearFecha(movimiento.fecha)}</td>
                                {incluirTipo && (
                                    <td>
                                        {movimiento.tipo === "GASTO"
                                            ? "Gasto"
                                            : "Ingreso"}
                                    </td>
                                )}
                                <td>
                                    <SensitiveValue tipo="detalles">
                                        {movimiento.concepto}
                                    </SensitiveValue>
                                    {movimiento.gastoReembolsoId != null && (
                                        <small>Reembolso asociado a un gasto</small>
                                    )}
                                </td>
                                <td>{movimiento.categoriaNombre}</td>
                                <td className="pdf-report-number">
                                    <SensitiveValue>
                                        {formatoEuro.format(movimiento.importe)}
                                    </SensitiveValue>
                                </td>
                                <td>
                                    <SensitiveValue tipo="detalles">
                                        {movimiento.observaciones || "—"}
                                    </SensitiveValue>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

function InformePreview({
    informe,
    nombreInforme,
    desde,
    hasta,
    formato,
    estadisticasSeleccionadas,
    secciones,
    nombrePlantilla
}: Props) {
    const movimientos = informe.movimientos;
    const gastos = movimientos.filter(movimiento => movimiento.tipo === "GASTO");
    const ingresos = movimientos.filter(movimiento => movimiento.tipo === "INGRESO");
    const ingresosOrdinarios = ingresos.filter(
        ingreso => ingreso.gastoReembolsoId == null
    );
    const reembolsosPorGasto = new Map<number, number>();
    for (const reembolso of informe.reembolsos) {
        reembolsosPorGasto.set(
            reembolso.gastoId,
            (reembolsosPorGasto.get(reembolso.gastoId) ?? 0) +
                reembolso.importe
        );
    }
    const totalGastosBrutos = gastos.reduce(
        (total, gasto) => total + gasto.importe,
        0
    );
    const totalReembolsado = gastos.reduce(
        (total, gasto) =>
            total + (reembolsosPorGasto.get(gasto.id) ?? 0),
        0
    );
    const totalGastos = totalGastosBrutos - totalReembolsado;
    const totalIngresos = ingresosOrdinarios.reduce(
        (total, ingreso) => total + ingreso.importe,
        0
    );

    const totalesPorCategoria = new Map<
        number,
        { nombre: string; importe: number }
    >();
    const mayorGastoDia = new Map<string, number>();
    const totalesPorMes = new Map<
        string,
        { ingresos: number; gastos: number }
    >();
    const movimientosPorCategoria = new Map<string, number>();

    for (const movimiento of movimientos) {
        if (
            movimiento.tipo === "INGRESO" &&
            movimiento.gastoReembolsoId != null
        ) {
            continue;
        }
        const importe = movimiento.tipo === "GASTO"
            ? Math.max(
                0,
                movimiento.importe -
                    (reembolsosPorGasto.get(movimiento.id) ?? 0)
            )
            : movimiento.importe;
        const categoriaKey = `${movimiento.categoriaId}-${movimiento.tipo}`;
        movimientosPorCategoria.set(
            categoriaKey,
            (movimientosPorCategoria.get(categoriaKey) ?? 0) +
                importe
        );

        const mes = movimiento.fecha.slice(0, 7);
        const totalesMes = totalesPorMes.get(mes) ?? {
            ingresos: 0,
            gastos: 0
        };
        if (movimiento.tipo === "GASTO") {
            totalesMes.gastos += importe;
        } else {
            totalesMes.ingresos += importe;
        }
        totalesPorMes.set(mes, totalesMes);

        if (movimiento.tipo === "GASTO") {
            const categoria = totalesPorCategoria.get(
                movimiento.categoriaId
            );
            totalesPorCategoria.set(movimiento.categoriaId, {
                nombre: movimiento.categoriaNombre,
                importe: (categoria?.importe ?? 0) + importe
            });
            mayorGastoDia.set(
                movimiento.fecha,
                (mayorGastoDia.get(movimiento.fecha) ?? 0) +
                    importe
            );
        }
    }

    const gastosPorCategoria = [...totalesPorCategoria.entries()]
        .map(([id, categoria]) => ({ id, ...categoria }))
        .sort((a, b) => b.importe - a.importe);
    const [fechaMayorGasto] = [...mayorGastoDia.entries()]
        .sort((a, b) => b[1] - a[1])[0] ?? [];
    const importeMayorGastoDia = fechaMayorGasto
        ? mayorGastoDia.get(fechaMayorGasto) ?? 0
        : 0;
    const gastosPorDia = [...mayorGastoDia.entries()]
        .sort(([fechaA], [fechaB]) => fechaA.localeCompare(fechaB));
    const totalDiaMaximo = Math.max(0, ...mayorGastoDia.values());
    const importeMaximoCategoria = gastosPorCategoria[0]?.importe ?? 0;
    const comparacionMensual = [...totalesPorMes.entries()]
        .sort(([mesA], [mesB]) => mesA.localeCompare(mesB));

    function obtenerTotalCategoria(categoriaId: number, tipo: TipoMovimiento) {
        return movimientosPorCategoria.get(`${categoriaId}-${tipo}`) ?? 0;
    }

    return (
        <article className="content-card pdf-report-preview">
            <header className="pdf-report-document-header">
                <div>
                    <p className="pdf-report-eyebrow">
                        GESTORGASTOS · INFORME FINANCIERO
                    </p>
                    <h2>{nombreInforme.trim() || "Informe de gastos"}</h2>
                    <p>
                        Periodo: {desde ? formatearFecha(desde) : "inicio"}
                        {" – "}
                        {hasta ? formatearFecha(hasta) : "actualidad"}
                    </p>
                </div>
                <time dateTime={new Date().toISOString().slice(0, 10)}>
                    Generado el{" "}
                    {new Intl.DateTimeFormat("es-ES").format(new Date())}
                </time>
            </header>

            {secciones.map((seccion, indice) => (
                <section
                    className={`pdf-report-section ${
                        formato === "separado" && indice > 0
                            ? "pdf-report-section-separated"
                            : ""
                    }`}
                    key={seccion.id}
                >
                    <h3>{seccion.titulo}</h3>

                    {seccion.id === "resumen" && (
                        <div className="pdf-report-metrics">
                            <div>
                                <span>Ingresos</span>
                                <strong className="income-text">
                                    <SensitiveValue>
                                        {formatoEuro.format(totalIngresos)}
                                    </SensitiveValue>
                                </strong>
                            </div>
                            <div>
                                <span>Gastos brutos</span>
                                <strong className="expense-text">
                                    <SensitiveValue>
                                        {formatoEuro.format(totalGastosBrutos)}
                                    </SensitiveValue>
                                </strong>
                            </div>
                            <div>
                                <span>Reembolsos</span>
                                <strong className="income-text">
                                    <SensitiveValue>
                                        {formatoEuro.format(totalReembolsado)}
                                    </SensitiveValue>
                                </strong>
                            </div>
                            <div>
                                <span>Gastos netos</span>
                                <strong className="expense-text">
                                    <SensitiveValue>
                                        {formatoEuro.format(totalGastos)}
                                    </SensitiveValue>
                                </strong>
                            </div>
                            <div>
                                <span>Balance</span>
                                <strong>
                                    <SensitiveValue tipo="balances">
                                        {formatoEuro.format(
                                            totalIngresos - totalGastos
                                        )}
                                    </SensitiveValue>
                                </strong>
                            </div>
                            <div>
                                <span>Movimientos</span>
                                <strong>
                                    {movimientos.length.toLocaleString("es-ES")}
                                </strong>
                            </div>
                        </div>
                    )}

                    {seccion.id === "movimientos" &&
                        (formato === "conjunto" ? (
                            tablaMovimientos(movimientos, true)
                        ) : (
                            <div className="pdf-report-split-movements pdf-report-split-pages">
                                {gastos.length > 0 && (
                                    <div>
                                        <h4>Gastos</h4>
                                        {tablaMovimientos(gastos, false)}
                                    </div>
                                )}
                                {ingresos.length > 0 && (
                                    <div>
                                        <h4>Ingresos</h4>
                                        {tablaMovimientos(ingresos, false)}
                                    </div>
                                )}
                                {gastos.length === 0 &&
                                    ingresos.length === 0 && (
                                        <p>
                                            No hay movimientos en el periodo y
                                            tipos elegidos.
                                        </p>
                                    )}
                            </div>
                        ))}

                    {seccion.id === "categorias" && (
                        <div className="pdf-report-table-wrap">
                            <table className="pdf-report-table">
                                <thead>
                                    <tr>
                                        <th>Categoría</th>
                                        <th>Tipo</th>
                                        <th>Estado</th>
                                        <th className="pdf-report-number">
                                            Límite mensual
                                        </th>
                                        <th className="pdf-report-number">
                                            Gastos
                                        </th>
                                        <th className="pdf-report-number">
                                            Ingresos
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {informe.categorias.length === 0 ? (
                                        <tr>
                                            <td colSpan={6}>
                                                No hay categorías registradas.
                                            </td>
                                        </tr>
                                    ) : (
                                        informe.categorias.map(categoria => (
                                            <tr key={categoria.id}>
                                                <td>{categoria.nombre}</td>
                                                <td>
                                                    {categoria.tipo === "GASTO"
                                                        ? "Gasto"
                                                        : "Ingreso"}
                                                </td>
                                                <td>
                                                    {categoria.activa
                                                        ? "Activa"
                                                        : "Archivada"}
                                                </td>
                                                <td className="pdf-report-number">
                                                    {categoria.limiteMensual ===
                                                    null
                                                        ? "—"
                                                        : (
                                                            <SensitiveValue>
                                                                {formatoEuro.format(
                                                                    categoria.limiteMensual
                                                                )}
                                                            </SensitiveValue>
                                                        )}
                                                </td>
                                                <td className="pdf-report-number">
                                                    <SensitiveValue>
                                                        {formatoEuro.format(
                                                            obtenerTotalCategoria(
                                                                categoria.id,
                                                                "GASTO"
                                                            )
                                                        )}
                                                    </SensitiveValue>
                                                </td>
                                                <td className="pdf-report-number">
                                                    <SensitiveValue>
                                                        {formatoEuro.format(
                                                            obtenerTotalCategoria(
                                                                categoria.id,
                                                                "INGRESO"
                                                            )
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

                    {seccion.id === "estadisticas" && (
                        <InformeStatisticsPreview
                            estadisticas={estadisticasSeleccionadas}
                            totalGastos={totalGastos}
                            numeroGastos={gastos.length}
                            fechaMayorGasto={fechaMayorGasto}
                            importeMayorGasto={importeMayorGastoDia}
                            gastosPorDia={gastosPorDia}
                            maximoGastoDiario={totalDiaMaximo}
                            comparacionMensual={comparacionMensual}
                            gastosPorCategoria={gastosPorCategoria}
                            maximoGastoCategoria={importeMaximoCategoria}
                        />
                    )}
                </section>
            ))}

            <footer className="pdf-report-footer">
                Plantilla: {nombrePlantilla}
                {" · "}
                {formato === "conjunto"
                    ? "Informe conjunto"
                    : "Separado por secciones"}
            </footer>
        </article>
    );
}

export default InformePreview;
