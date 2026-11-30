import { useState, type ReactNode } from "react";

import { PrivacyContext } from "./PrivacyContext";

interface PrivacyProviderProps {
    children: ReactNode;
}

export function PrivacyProvider({ children }: PrivacyProviderProps) {
    const [ocultarDatos, setOcultarDatos] = useState(false);

    function alternarOcultacion() {
        setOcultarDatos(ocultar => !ocultar);
    }

    return (
        <PrivacyContext.Provider
            value={{ ocultarDatos, alternarOcultacion }}
        >
            {children}
        </PrivacyContext.Provider>
    );
}
