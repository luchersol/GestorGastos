
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Movimiento, TipoMovimiento } from "../../../types/Movimiento";
import movimientoService from "../services/movimientoService";

export interface FiltrosMovimiento {
    tipo: TipoMovimiento | "TODOS";
    categoriaId: number | "TODAS";
    fechaInicio: string;
    fechaFin: string;
    todosLosMeses: boolean;
    busqueda: string;
}

function obtenerMesActual() {
    const ahora = new Date();
    return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}`;
}

const filtrosIniciales: FiltrosMovimiento = {
    tipo: "TODOS",
    categoriaId: "TODAS",
    fechaInicio: "",
    fechaFin: "",
    todosLosMeses: false,
    busqueda: ""
};

export function useMovimientos() {
    const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
    const [filtros, setFiltros] = useState<FiltrosMovimiento>(filtrosIniciales);
    const [filtrosAplicados, setFiltrosAplicados] =
        useState<FiltrosMovimiento>(filtrosIniciales);
    const [mesSeleccionado, setMesSeleccionado] =
        useState(obtenerMesActual);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const cargarMovimientos = useCallback(async (cargaInicial = false) => {
        try {
            if (!cargaInicial) {
                setCargando(true);
                setError(null);
            }

            const datos = await movimientoService.obtenerTodos();
            setMovimientos(datos);
        } catch (err) {
            console.error("Error al cargar movimientos:", err);
            setError("No se han podido cargar los movimientos.");
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        async function cargarDatosIniciales() {
            await cargarMovimientos(true);
        }

        void cargarDatosIniciales();
    }, [cargarMovimientos]);

    const movimientosFiltrados = useMemo(() => {
        const usarMesSeleccionado =
            !filtrosAplicados.todosLosMeses &&
            !filtrosAplicados.fechaInicio &&
            !filtrosAplicados.fechaFin;

        return movimientos.filter((movimiento) => {
            const coincideTipo =
                filtrosAplicados.tipo === "TODOS" ||
                movimiento.tipo === filtrosAplicados.tipo;

            const coincideCategoria =
                filtrosAplicados.categoriaId === "TODAS" ||
                movimiento.categoriaId === filtrosAplicados.categoriaId;

            const coincideFechaInicio =
                filtrosAplicados.todosLosMeses ||
                !filtrosAplicados.fechaInicio ||
                movimiento.fecha >= filtrosAplicados.fechaInicio;

            const coincideFechaFin =
                filtrosAplicados.todosLosMeses ||
                !filtrosAplicados.fechaFin ||
                movimiento.fecha <= filtrosAplicados.fechaFin;

            const coincideMes =
                !usarMesSeleccionado ||
                movimiento.fecha.substring(0, 7) === mesSeleccionado;

            const coincideBusqueda =
                !filtrosAplicados.busqueda ||
                movimiento.concepto
                    .toLowerCase()
                    .includes(filtrosAplicados.busqueda.trim().toLowerCase());

            return (
                coincideTipo &&
                coincideCategoria &&
                coincideFechaInicio &&
                coincideFechaFin &&
                coincideMes &&
                coincideBusqueda
            );
        });
    }, [movimientos, filtrosAplicados, mesSeleccionado]);

    const actualizarFiltro = <K extends keyof FiltrosMovimiento>(
        campo: K,
        valor: FiltrosMovimiento[K]
    ) => {
        setFiltros((actuales) => {
            if (campo === "todosLosMeses") {
                const todosLosMeses = Boolean(valor);
                return {
                    ...actuales,
                    todosLosMeses,
                    fechaInicio: todosLosMeses ? "" : actuales.fechaInicio,
                    fechaFin: todosLosMeses ? "" : actuales.fechaFin
                };
            }

            if (campo === "fechaInicio" || campo === "fechaFin") {
                return {
                    ...actuales,
                    [campo]: String(valor),
                    todosLosMeses: false
                };
            }

            return {
                ...actuales,
                [campo]: valor
            };
        });
    };

    const aplicarFiltros = () => {
        setFiltrosAplicados({ ...filtros });
    };

    const limpiarFiltros = () => {
        const filtrosVacios = { ...filtrosIniciales };
        setFiltros(filtrosVacios);
        setFiltrosAplicados(filtrosVacios);
        setMesSeleccionado(obtenerMesActual());
    };

    const moverMes = (desplazamiento: number) => {
        setMesSeleccionado((mesActual) => {
            const [anio, mes] = mesActual.split("-").map(Number);
            const nuevaFecha = new Date(anio, mes - 1 + desplazamiento, 1);
            return `${nuevaFecha.getFullYear()}-${String(
                nuevaFecha.getMonth() + 1
            ).padStart(2, "0")}`;
        });
    };

    return {
        movimientos,
        movimientosFiltrados,
        filtros,
        mesSeleccionado,
        mostrarPaginacionMensual:
            !filtrosAplicados.todosLosMeses &&
            !filtrosAplicados.fechaInicio &&
            !filtrosAplicados.fechaFin,
        mesActual: obtenerMesActual(),
        cargando,
        error,
        actualizarFiltro,
        aplicarFiltros,
        limpiarFiltros,
        moverMes,
        recargar: cargarMovimientos
    };
}
