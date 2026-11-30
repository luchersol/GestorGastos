import { useCallback, useEffect, useState } from "react";

import type { Categoria } from "../../../types/Categoria";

import categoriaService from "../services/categoriaService";

import CategoriaList from "../components/CategoriaList";
import CategoriaForm from "../components/CategoriaForm";
import ConfirmDialog from "../../../components/common/ConfirmDialog";

import "./CategoriasPage.css";

function CategoriasPage() {

    const [categorias, setCategorias] = useState<Categoria[]>([]);

    const [categoriaEditar, setCategoriaEditar] =
        useState<Categoria | null>(null);

    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [mostrarArchivadas, setMostrarArchivadas] = useState(false);
    const [categoriaAEliminarId, setCategoriaAEliminarId] =
        useState<number | null>(null);
    const [categoriaCambiandoActivaId, setCategoriaCambiandoActivaId] =
        useState<number | null>(null);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    // Cargar categorías desde el backend
    const cargarCategorias = useCallback(async (cargaInicial = false) => {

        try {
            if (!cargaInicial) {
                setCargando(true);
                setError("");
            }

            const datos = await categoriaService.obtenerTodos();
            setCategorias(datos);

        } catch (error) {
            console.error("Error al obtener categorías:", error);
            setError("No se han podido cargar las categorías.");
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        async function cargarDatosIniciales() {
            await cargarCategorias(true);
        }

        void cargarDatosIniciales();
    }, [cargarCategorias]);

    const abrirFormulario = (categoria?: Categoria) => {
        setCategoriaEditar(categoria ?? null);
        setMostrarFormulario(true);
    };

    const cerrarFormulario = () => {
        setMostrarFormulario(false);
        setCategoriaEditar(null);
    };

    // Crear o actualizar categoría
    const guardarCategoria = async (datos: Omit<Categoria, "id">) => {

        try {

            if (categoriaEditar) {
                await categoriaService.actualizar(
                    categoriaEditar.id,
                    datos
                );
            } else {
                await categoriaService.crear(datos);
            }

            cerrarFormulario();

            await cargarCategorias();

        } catch (error) {
            console.error("Error al guardar categoría:", error);
            throw error;
        }
    };

    // Eliminar categoría
    const eliminarCategoria = async () => {
        if (categoriaAEliminarId === null) return;
        const id = categoriaAEliminarId;
        setCategoriaAEliminarId(null);

        try {
            await categoriaService.eliminar(id);

            await cargarCategorias();

        } catch (error) {
            console.error("Error al eliminar categoría:", error);
            setError("No se ha podido eliminar la categoría.");
        }
    };

    const cambiarActivaCategoria = async (categoria: Categoria) => {
        try {
            setError("");
            setCategoriaCambiandoActivaId(categoria.id);
            await categoriaService.actualizar(categoria.id, {
                ...categoria,
                activa: !categoria.activa
            });
            await cargarCategorias();
        } catch (error) {
            console.error("Error al cambiar el estado de la categoría:", error);
            setError("No se ha podido actualizar el estado de la categoría.");
        } finally {
            setCategoriaCambiandoActivaId(null);
        }
    };

    const categoriasVisibles = categorias.filter(categoria =>
        mostrarArchivadas ? !categoria.activa : categoria.activa
    );

    return (
        <section className="page">

            <div className="page-heading">
                <div>
                    <h1>Categorías</h1>
                    <p>Organiza tus ingresos y gastos.</p>
                </div>

                <button
                    className="button button-primary"
                    onClick={() => abrirFormulario()}
                >
                    + Nueva categoría
                </button>
            </div>

            {mostrarFormulario && (
                <section className="content-card">

                    <h2>
                        {categoriaEditar
                            ? "Editar categoría"
                            : "Nueva categoría"}
                    </h2>

                    <CategoriaForm
                        key={categoriaEditar?.id ?? "nueva"}
                        categoria={categoriaEditar}
                        onGuardar={guardarCategoria}
                        onCancelar={cerrarFormulario}
                    />

                </section>
            )}

            <section className="content-card">

                <h2>
                    {mostrarArchivadas
                        ? "Categorías archivadas"
                        : "Tus categorías"}
                </h2>

                <div
                    className="category-list-tabs"
                    role="group"
                    aria-label="Filtrar categorías"
                >
                    <button
                        type="button"
                        className={`button ${
                            mostrarArchivadas
                                ? "button-secondary"
                                : "button-primary"
                        }`}
                        aria-pressed={!mostrarArchivadas}
                        onClick={() => setMostrarArchivadas(false)}
                    >
                        {`Activas (${categorias.filter(
                            categoria => categoria.activa
                        ).length})`}
                    </button>
                    <button
                        type="button"
                        className={`button ${
                            mostrarArchivadas
                                ? "button-primary"
                                : "button-secondary"
                        }`}
                        aria-pressed={mostrarArchivadas}
                        onClick={() => setMostrarArchivadas(true)}
                    >
                        {`Archivadas (${categorias.filter(
                            categoria => !categoria.activa
                        ).length})`}
                    </button>
                </div>

                {cargando ? (
                    <p>Cargando categorías...</p>
                ) : error ? (
                    <p className="form-error">{error}</p>
                ) : (
                    <CategoriaList
                        categorias={categoriasVisibles}
                        onEditar={abrirFormulario}
                        onEliminar={setCategoriaAEliminarId}
                        onCambiarActiva={categoria =>
                            void cambiarActivaCategoria(categoria)
                        }
                        categoriaCambiandoActivaId={categoriaCambiandoActivaId}
                    />
                )}

            </section>

            <ConfirmDialog
                open={categoriaAEliminarId !== null}
                title="Eliminar categoría"
                message="¿Quieres eliminar esta categoría?"
                confirmLabel="Eliminar"
                onCancel={() => setCategoriaAEliminarId(null)}
                onConfirm={() => void eliminarCategoria()}
            />

        </section>
    );
}

export default CategoriasPage;