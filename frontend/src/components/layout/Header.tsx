
import { Eye, EyeOff, Moon, Sun } from "lucide-react";

import { usePrivacy } from "../../contexts/usePrivacy";
import { useTheme } from "../../contexts/useTheme";

import "./Header.css";

function Header() {
    const { ocultarDatos, alternarOcultacion } = usePrivacy();
    const { modoOscuro, modoTema, alternarModoOscuro } = useTheme();
    const temaActual =
        modoTema === "sistema"
            ? `Sistema: ${modoOscuro ? "oscuro" : "claro"}`
            : modoOscuro
                ? "Modo oscuro"
                : "Modo claro";
    const accionTema = modoOscuro
        ? "Cambiar a modo claro"
        : "Cambiar a modo oscuro";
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
                    aria-label={accionTema}
                    aria-pressed={modoOscuro}
                    title={accionTema}
                    onClick={alternarModoOscuro}
                >
                    {modoOscuro ? (
                        <Moon size={16} aria-hidden="true" />
                    ) : (
                        <Sun size={16} aria-hidden="true" />
                    )}
                    <span>{temaActual}</span>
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
