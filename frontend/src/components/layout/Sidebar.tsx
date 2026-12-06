
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    ArrowLeftRight,
    ChartNoAxesCombined,
    Tags,
    FileSpreadsheet,
    FileDown,
    DatabaseBackup,
    Settings
} from "lucide-react";

import "./Sidebar.css";

const navigation = [
    {
        label: "Resumen",
        path: "/",
        icon: LayoutDashboard
    },
    {
        label: "Movimientos",
        path: "/movimientos",
        icon: ArrowLeftRight
    },
    {
        label: "Estadísticas",
        path: "/estadisticas",
        icon: ChartNoAxesCombined
    },
    {
        label: "Categorías",
        path: "/categorias",
        icon: Tags
    },
    {
        label: "Importa / Exportar",
        path: "/importacion-exportacion",
        icon: FileSpreadsheet
    },
    {
        label: "Informes PDF",
        path: "/informes-pdf",
        icon: FileDown
    },
    {
        label: "Copias de seguridad",
        path: "/backups",
        icon: DatabaseBackup
    },
    {
        label: "Ajustes",
        path: "/ajustes",
        icon: Settings
    }
];

function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <img className="sidebar-logo" src="/favicon.svg" alt="" />
                <span>GestorGastos</span>
            </div>

            <nav className="sidebar-navigation">
                <span className="sidebar-section-title">
                    GENERAL
                </span>

                {navigation.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === "/"}
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? "active" : ""}`
                        }
                    >
                        <Icon size={19} />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <span>GestorGastos</span>
                <small>Gestión personal</small>
            </div>
        </aside>
    );
}

export default Sidebar;
