import { createContext } from "react";

export interface StatisticsPreferencesContextValue {
    mesesSincronizados: boolean;
    establecerMesesSincronizados: (sincronizados: boolean) => void;
}

export const StatisticsPreferencesContext =
    createContext<StatisticsPreferencesContextValue | null>(null);
