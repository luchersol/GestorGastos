
import { Plus, RefreshCw } from "lucide-react";

interface Props {
    onCrear: () => void;
    onActualizar: () => void;
    creando: boolean;
    cargando: boolean;
    restaurando: boolean;
}

function BackupActions({
    onCrear,
    onActualizar,
    creando,
    cargando,
    restaurando
}: Props) {

    return (
        <div className="backup-actions">

            <button
                className="button button-secondary"
                onClick={onActualizar}
                disabled={cargando || creando || restaurando}
            >
                <RefreshCw size={17} />
                Actualizar
            </button>

            <button
                className="button button-primary"
                onClick={onCrear}
                disabled={creando || cargando || restaurando}
            >
                {creando ? (
                    <>
                        <RefreshCw size={17} className="backup-spin" />
                        Creando...
                    </>
                ) : (
                    <>
                        <Plus size={17} />
                        Crear copia
                    </>
                )}
            </button>

        </div>
    );
}

export default BackupActions;
