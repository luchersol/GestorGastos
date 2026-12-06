import { createContext } from "react";

export type ModoTema = "normal" | "oscuro" | "sistema";

export interface ThemeContextValue {
    modoOscuro: boolean;
    modoTema: ModoTema;
    establecerModoTema: (modo: ModoTema) => void;
    alternarModoOscuro: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
