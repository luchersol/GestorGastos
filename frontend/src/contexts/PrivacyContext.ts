import { createContext } from "react";

export type CategoriaDatoSensible = "importes" | "balances" | "detalles";

export interface PreferenciasPrivacidad {
    ocultarImportes: boolean;
    ocultarBalances: boolean;
    ocultarDetalles: boolean;
    recordarModoOculto: boolean;
}

export interface PrivacyContextValue {
    ocultarDatos: boolean;
    alternarOcultacion: () => void;
    preferencias: PreferenciasPrivacidad;
    actualizarPreferencia: <K extends keyof PreferenciasPrivacidad>(
        clave: K,
        valor: PreferenciasPrivacidad[K]
    ) => void;
}

export const PrivacyContext = createContext<PrivacyContextValue | null>(null);
