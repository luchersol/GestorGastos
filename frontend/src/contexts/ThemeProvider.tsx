import { useEffect, useState, type ReactNode } from "react";

import { ThemeContext, type ModoTema } from "./ThemeContext";

interface ThemeProviderProps {
    children: ReactNode;
}

const TEMA_STORAGE_KEY = "gestorgastos.tema";

function cargarModoTema(): ModoTema {
    const guardado = localStorage.getItem(TEMA_STORAGE_KEY);
    if (guardado === "oscuro" || guardado === "sistema") {
        return guardado;
    }
    return "normal";
}

export function ThemeProvider({ children }: ThemeProviderProps) {
    const [modoTema, setModoTema] = useState(cargarModoTema);
    const [prefiereOscuro, setPrefiereOscuro] = useState(
        () =>
            window.matchMedia("(prefers-color-scheme: dark)").matches
    );

    useEffect(() => {
        const preferenciaSistema = window.matchMedia(
            "(prefers-color-scheme: dark)"
        );

        function actualizarPreferenciaSistema(event: MediaQueryListEvent) {
            setPrefiereOscuro(event.matches);
        }

        preferenciaSistema.addEventListener(
            "change",
            actualizarPreferenciaSistema
        );
        return () =>
            preferenciaSistema.removeEventListener(
                "change",
                actualizarPreferenciaSistema
            );
    }, []);

    const modoOscuro =
        modoTema === "oscuro" ||
        (modoTema === "sistema" && prefiereOscuro);

    useEffect(() => {
        document.documentElement.dataset.theme = modoOscuro ? "dark" : "light";
        localStorage.setItem(TEMA_STORAGE_KEY, modoTema);
    }, [modoOscuro, modoTema]);

    function alternarModoOscuro() {
        setModoTema(modoOscuro ? "normal" : "oscuro");
    }

    return (
        <ThemeContext.Provider
            value={{
                modoOscuro,
                modoTema,
                establecerModoTema: setModoTema,
                alternarModoOscuro
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}
