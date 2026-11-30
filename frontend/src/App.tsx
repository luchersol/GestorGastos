import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";

import ResumenPage from "./features/resumen/pages/ResumenPage";
import MovimientosPage from "./features/movimientos/pages/MovimientosPage";
import EstadisticasPage from "./features/estadisticas/pages/EstadisticasPage";
import CategoriasPage from "./features/categorias/pages/CategoriasPage";
import ImportacionExportacionPage from "./features/importacion-exportacion/pages/ImportacionExportacionPage";
import BackupPage from "./features/backups/pages/BackupsPage";
import InformesPdfPage from "./features/informes/pages/InformesPdfPage";
import AjustesPage from "./features/ajustes/pages/AjustesPage";

function App() {
    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route path="/" element={<ResumenPage />} />
                <Route path="/movimientos" element={<MovimientosPage />} />
                <Route path="/estadisticas" element={<EstadisticasPage />} />
                <Route path="/categorias" element={<CategoriasPage />} />
                <Route path="/importacion-exportacion" element={<ImportacionExportacionPage />} />
                <Route path="/informes-pdf" element={<InformesPdfPage />} />
                <Route path="/backups" element={<BackupPage />} />
                <Route path="/ajustes" element={<AjustesPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;
