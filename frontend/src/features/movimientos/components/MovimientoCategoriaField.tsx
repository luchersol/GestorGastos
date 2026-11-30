import type { Categoria } from "../../../types/Categoria";
import FormField from "../../../components/forms/FormField";

interface Props {
    categorias: Categoria[];
    categoriaId: string;
    cargando: boolean;
    error: string;
    sinCategorias: boolean;
    categoriaActualArchivada: boolean;
    onCambiar: (categoriaId: string) => void;
}

function MovimientoCategoriaField({
    categorias,
    categoriaId,
    cargando,
    error,
    sinCategorias,
    categoriaActualArchivada,
    onCambiar
}: Props) {
    return (
        <FormField
            className="form-group"
            htmlFor="categoriaId"
            label="Categoría"
        >
            {cargando ? (
                <select id="categoriaId" disabled>
                    <option>Cargando categorías...</option>
                </select>
            ) : error ? (
                <p className="form-error">{error}</p>
            ) : sinCategorias ? (
                <p className="form-error">
                    No existen categorías disponibles para este tipo de
                    movimiento. Crea primero una categoría.
                </p>
            ) : (
                <select
                    id="categoriaId"
                    value={categoriaId}
                    onChange={event => onCambiar(event.target.value)}
                    required
                >
                    <option value="">Selecciona una categoría</option>
                    {categorias.map(categoria => (
                        <option key={categoria.id} value={categoria.id}>
                            {categoria.nombre}
                        </option>
                    ))}
                </select>
            )}

            {categoriaActualArchivada && (
                <p className="form-error">
                    La categoría de este movimiento está archivada. Elige una
                    categoría activa para actualizarlo.
                </p>
            )}
        </FormField>
    );
}

export default MovimientoCategoriaField;
