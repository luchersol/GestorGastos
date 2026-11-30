import { useEffect, useState, type ReactNode } from "react";

import { ThemeContext } from "./ThemeContext";

interface ThemeProviderProps {
    children: ReactNode;
}

const TEMA_STORAGE_KEY = "gestorgastos.tema";

export function ThemeProvider({ children }: ThemeProviderProps) {
    const [modoOscuro, setModoOscuro] = useState(
        () => localStorage.getItem(TEMA_STORAGE_KEY) === "oscuro"
    );

    useEffect(() => {
        document.documentElement.dataset.theme = modoOscuro ? "dark" : "light";
        localStorage.setItem(
            TEMA_STORAGE_KEY,
            modoOscuro ? "oscuro" : "normal"
        );
    }, [modoOscuro]);

    function alternarModoOscuro() {
        setModoOscuro(oscuro => !oscuro);
    }

    return (
        <ThemeContext.Provider value={{ modoOscuro, alternarModoOscuro }}>
            {children}
        </ThemeContext.Provider>
    );
}
