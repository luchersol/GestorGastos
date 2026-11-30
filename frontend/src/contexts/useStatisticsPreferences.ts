import { useContext } from "react";

import { StatisticsPreferencesContext } from "./StatisticsPreferencesContext";

export function useStatisticsPreferences() {
    const context = useContext(StatisticsPreferencesContext);

    if (!context) {
        throw new Error(
            "useStatisticsPreferences debe usarse dentro de StatisticsPreferencesProvider."
        );
    }

    return context;
}
