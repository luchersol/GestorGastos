import {
    ChartNoAxesCombined,
    Eye,
    EyeOff,
    Monitor,
    Moon,
    Sun
} from "lucide-react";

import type { ChangeEvent } from "react";

import { usePrivacy } from "../../../contexts/usePrivacy";
import { useStatisticsPreferences } from "../../../contexts/useStatisticsPreferences";
import { useTheme } from "../../../contexts/useTheme";
import type { ModoTema } from "../../../contexts/ThemeContext";
import type { PreferenciasPrivacidad } from "../../../contexts/PrivacyContext";

import "./AjustesPage.css";

interface AjusteSwitchProps {
    titulo: string;
    descripcion: string;
    activado: boolean;
    onCambiar: (activado: boolean) => void;
}

function AjusteSwitch({
    titulo,
    descripcion,
    activado,
    onCambiar
}: AjusteSwitchProps) {
    function manejarCambio(event: ChangeEvent<HTMLInputElement>) {
        onCambiar(event.target.checked);
    }

    return (
        <label className="settings-toggle">
            <span className="settings-toggle-copy">
                <strong>{titulo}</strong>
                <small>{descripcion}</small>
            </span>
            <input
                type="checkbox"
                checked={activado}
                onChange={manejarCambio}
            />
            <span className="settings-toggle-switch" aria-hidden="true" />
        </label>
    );
}

const opcionesPrivacidad: {
    clave: keyof Pick<
        PreferenciasPrivacidad,
        "ocultarImportes" | "ocultarBalances" | "ocultarDetalles"
    >;
    titulo: string;
    descripcion: string;
}[] = [
    {
        clave: "ocultarImportes",
        titulo: "Importes y presupuestos",
        descripcion:
            "Oculta ingresos, gastos, límites y sus representaciones gráficas."
    },
    {
        clave: "ocultarBalances",
        titulo: "Balances",
        descripcion:
            "Oculta los balances y las gráficas de su evolución."
    },
    {
        clave: "ocultarDetalles",
        titulo: "Conceptos y observaciones",
        descripcion:
            "Oculta los detalles de los movimientos y el texto de búsqueda."
    }
];

const opcionesTema: {
    modo: ModoTema;
    titulo: string;
    Icono: typeof Sun;
}[] = [
    { modo: "normal", titulo: "Claro", Icono: Sun },
    { modo: "oscuro", titulo: "Oscuro", Icono: Moon },
    { modo: "sistema", titulo: "Sistema", Icono: Monitor }
];

function AjustesPage() {
    const {
        preferencias,
        actualizarPreferencia
    } = usePrivacy();
    const {
        mesesSincronizados,
        establecerMesesSincronizados
    } = useStatisticsPreferences();
    const { modoTema, establecerModoTema } = useTheme();

    return (
        <section className="page settings-page">
            <header className="page-heading">
                <div>
                    <h1>Ajustes</h1>
                    <p>
                        Personaliza la apariencia y el comportamiento de la
                        aplicación.
                    </p>
                </div>
            </header>

            <section className="content-card settings-card">
                <div className="settings-card-heading">
                    <Sun size={20} aria-hidden="true" />
                    <div>
                        <h2>Apariencia</h2>
                        <p>Selecciona cómo quieres ver la aplicación.</p>
                    </div>
                </div>

                <div
                    className="settings-theme-options"
                    role="group"
                    aria-label="Tema de la aplicación"
                >
                    {opcionesTema.map(({ modo, titulo, Icono }) => (
                        <button
                            key={modo}
                            type="button"
                            className="settings-theme-option"
                            aria-pressed={modoTema === modo}
                            onClick={() => establecerModoTema(modo)}
                        >
                            <Icono size={20} aria-hidden="true" />
                            <span>{titulo}</span>
                        </button>
                    ))}
                </div>
            </section>

            <section className="content-card settings-card">
                <div className="settings-card-heading">
                    <EyeOff size={20} aria-hidden="true" />
                    <div>
                        <h2>Modo oculto</h2>
                        <p>
                            El botón de la cabecera oculta solo las categorías
                            que selecciones aquí.
                        </p>
                    </div>
                </div>

                <div className="settings-options-list">
                    {opcionesPrivacidad.map(({ clave, titulo, descripcion }) => (
                        <AjusteSwitch
                            key={clave}
                            titulo={titulo}
                            descripcion={descripcion}
                            activado={preferencias[clave]}
                            onCambiar={activado =>
                                actualizarPreferencia(clave, activado)
                            }
                        />
                    ))}

                    <AjusteSwitch
                        titulo="Recordar el modo oculto"
                        descripcion="Al volver a abrir la aplicación, conserva si los datos estaban ocultos."
                        activado={preferencias.recordarModoOculto}
                        onCambiar={activado =>
                            actualizarPreferencia(
                                "recordarModoOculto",
                                activado
                            )
                        }
                    />
                </div>

                <p className="settings-note">
                    El modo oculto solo enmascara la información en pantalla;
                    no cifra los datos.
                </p>
            </section>

            <section className="content-card settings-card">
                <div className="settings-card-heading">
                    <ChartNoAxesCombined size={20} aria-hidden="true" />
                    <div>
                        <h2>Estadísticas</h2>
                        <p>
                            Ajusta cómo se relacionan los periodos de las
                            gráficas mensuales.
                        </p>
                    </div>
                </div>

                <AjusteSwitch
                    titulo="Sincronizar los meses"
                    descripcion="Al cambiar el mes de una gráfica, cambia también el de la otra."
                    activado={mesesSincronizados}
                    onCambiar={establecerMesesSincronizados}
                />
            </section>

            <div className="settings-local-note">
                <Eye size={16} aria-hidden="true" />
                <span>Estos ajustes se guardan localmente en este dispositivo.</span>
            </div>
        </section>
    );
}

export default AjustesPage;
