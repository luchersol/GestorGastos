import { useEffect, useState, type ReactNode } from "react";

import { StatisticsPreferencesContext } from "./StatisticsPreferencesContext";

interface StatisticsPreferencesProviderProps {
    children: ReactNode;
}

const SINCRONIZACION_STORAGE_KEY =
    "gestorgastos.estadisticas.sincronizar-meses";

export function StatisticsPreferencesProvider({
    children
}: StatisticsPreferencesProviderProps) {
    const [mesesSincronizados, establecerMesesSincronizados] = useState(
        () => localStorage.getItem(SINCRONIZACION_STORAGE_KEY) === "true"
    );

    useEffect(() => {
        localStorage.setItem(
            SINCRONIZACION_STORAGE_KEY,
            String(mesesSincronizados)
        );
    }, [mesesSincronizados]);

    return (
        <StatisticsPreferencesContext.Provider
            value={{
                mesesSincronizados,
                establecerMesesSincronizados
            }}
        >
            {children}
        </StatisticsPreferencesContext.Provider>
    );
}
