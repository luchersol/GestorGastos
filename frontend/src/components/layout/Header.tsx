
import { Eye, EyeOff, Moon, Sun } from "lucide-react";

import { usePrivacy } from "../../contexts/usePrivacy";
import { useTheme } from "../../contexts/useTheme";

import "./Header.css";

function Header() {
    const { ocultarDatos, alternarOcultacion } = usePrivacy();
    const { modoOscuro, alternarModoOscuro } = useTheme();
    const fecha = new Intl.DateTimeFormat("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date());

    return (
        <header className="app-header">
            <div>
                <span className="header-date">{fecha}</span>
            </div>

            <div className="header-actions">
                <button
                    type="button"
                    className="button button-secondary privacy-toggle"
                    aria-pressed={ocultarDatos}
                    onClick={alternarOcultacion}
                >
                    {ocultarDatos ? (
                        <Eye size={16} aria-hidden="true" />
                    ) : (
                        <EyeOff size={16} aria-hidden="true" />
                    )}
                    <span>
                        {ocultarDatos ? "Mostrar datos" : "Ocultar datos"}
                    </span>
                </button>

                <button
                    type="button"
                    className="button button-secondary privacy-toggle theme-toggle"
                    aria-label={
                        modoOscuro ? "Cambiar a modo normal" : "Cambiar a modo oscuro"
                    }
                    aria-pressed={modoOscuro}
                    title={modoOscuro ? "Cambiar a modo normal" : "Cambiar a modo oscuro"}
                    onClick={alternarModoOscuro}
                >
                    {modoOscuro ? (
                        <Sun size={16} aria-hidden="true" />
                    ) : (
                        <Moon size={16} aria-hidden="true" />
                    )}
                    <span>{modoOscuro ? "Modo normal" : "Modo oscuro"}</span>
                </button>

                <div className="header-status">
                    <span className="status-indicator" />
                    <span>Almacenamiento local</span>
                </div>
            </div>
        </header>
    );
}

export default Header;
