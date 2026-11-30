import { createContext } from "react";

export interface PrivacyContextValue {
    ocultarDatos: boolean;
    alternarOcultacion: () => void;
}

export const PrivacyContext = createContext<PrivacyContextValue | null>(null);
