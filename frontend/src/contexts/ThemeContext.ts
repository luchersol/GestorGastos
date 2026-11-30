import { createContext } from "react";

export interface ThemeContextValue {
    modoOscuro: boolean;
    alternarModoOscuro: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
