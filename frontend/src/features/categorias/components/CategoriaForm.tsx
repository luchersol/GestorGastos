import { useState } from "react";
import type { Categoria } from "../../../types/Categoria";
import type { TipoMovimiento } from "../../../types/Movimiento";
import FormField from "../../../components/forms/FormField";
import { SensitiveRegion } from "../../../components/common/SensitiveData";


interface CategoriaFormProps {
    categoria: Categoria | null;
    onGuardar: (datos: Omit<Categoria, "id">) => void | Promise<void>;
    onCancelar: () => void;
}

function CategoriaForm({
    categoria,
    onGuardar,
    onCancelar
}: CategoriaFormProps) {
    const [nombre, setNombre] = useState(categoria?.nombre ?? "");
    const [color, setColor] = useState(categoria?.color ?? "#5369D8");
    const [tipo, setTipo] = useState<TipoMovimiento>(
        categoria?.tipo ?? "GASTO"
    );
    const [limiteMensual, setLimiteMensual] = useState(
        categoria?.limiteMensual == null
            ? ""
            : String(categoria.limiteMensual)
    );

    const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        const datos: Omit<Categoria, "id"> = {
            nombre,
            color,
            tipo,
            descripcion: categoria?.descripcion ?? "",
            activa: categoria?.activa ?? true,
            limiteMensual:
                tipo === "GASTO" && limiteMensual !== ""
                    ? Number(limiteMensual)
                    : null
        };

        onGuardar(datos);
    };

    return (
        <form className="category-form" onSubmit={handleSubmit}>
            <FormField
                className="form-field"
                htmlFor="categoria-nombre"
                label="Nombre"
            >
                <input
                    id="categoria-nombre"
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Alimentación"
                    maxLength={60}
                    required
                />
            </FormField>

            {tipo === "GASTO" && (
                <FormField
                    className="form-field"
                    htmlFor="categoria-limite-mensual"
                    label="Límite mensual de gasto"
                >
                    <SensitiveRegion className="form-sensitive-placeholder">
                        <input
                            id="categoria-limite-mensual"
                            type="number"
                            min="0"
                            step="0.01"
                            value={limiteMensual}
                            onChange={(event) =>
                                setLimiteMensual(event.target.value)
                            }
                            placeholder="Sin límite"
                        />
                    </SensitiveRegion>
                    <small className="form-field-hint">
                        Déjalo vacío si no quieres establecer un límite.
                    </small>
                </FormField>
            )}

            <div className="form-field">
                {categoria ? (
                    <>
                        <span className="form-field-label">Tipo</span>
                        <p>{tipo === "GASTO" ? "Gasto" : "Ingreso"}</p>
                    </>
                ) : (
                    <>
                        <label htmlFor="categoria-tipo">Tipo</label>
                        <select
                            id="categoria-tipo"
                            value={tipo}
                            onChange={(e) =>
                                setTipo(e.target.value as TipoMovimiento)
                            }
                        >
                            <option value="GASTO">Gasto</option>
                            <option value="INGRESO">Ingreso</option>
                        </select>
                    </>
                )}
            </div>

            <FormField
                className="form-field"
                htmlFor="categoria-color"
                label="Color"
            >
                <div className="color-input">
                    <input
                        id="categoria-color"
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                    />

                    <span>{color.toUpperCase()}</span>
                </div>
            </FormField>

            <div className="form-actions">
                <button
                    type="button"
                    className="button button-secondary"
                    onClick={onCancelar}
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    className="button button-primary"
                >
                    {categoria ? "Guardar cambios" : "Crear categoría"}
                </button>
            </div>
        </form>
    );
}

export default CategoriaForm;
