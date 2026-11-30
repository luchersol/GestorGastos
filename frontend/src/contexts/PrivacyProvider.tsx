import { useEffect, useState, type ReactNode } from "react";

import {
    PrivacyContext,
    type PreferenciasPrivacidad
} from "./PrivacyContext";

interface PrivacyProviderProps {
    children: ReactNode;
}

interface EstadoPrivacidad {
    ocultarDatos: boolean;
    preferencias: PreferenciasPrivacidad;
}

const PREFERENCIAS_STORAGE_KEY = "gestorgastos.privacidad";
const MODO_OCULTO_STORAGE_KEY = "gestorgastos.modo-oculto";

const preferenciasIniciales: PreferenciasPrivacidad = {
    ocultarImportes: true,
    ocultarBalances: true,
    ocultarDetalles: true,
    recordarModoOculto: false
};

function cargarPreferencias(): PreferenciasPrivacidad {
    const guardadas = localStorage.getItem(PREFERENCIAS_STORAGE_KEY);

    if (!guardadas) {
        return preferenciasIniciales;
    }

    try {
        const valor: unknown = JSON.parse(guardadas);
        if (typeof valor !== "object" || valor === null) {
            return preferenciasIniciales;
        }

        const datos = valor as Partial<PreferenciasPrivacidad>;
        return {
            ocultarImportes:
                typeof datos.ocultarImportes === "boolean"
                    ? datos.ocultarImportes
                    : preferenciasIniciales.ocultarImportes,
            ocultarBalances:
                typeof datos.ocultarBalances === "boolean"
                    ? datos.ocultarBalances
                    : preferenciasIniciales.ocultarBalances,
            ocultarDetalles:
                typeof datos.ocultarDetalles === "boolean"
                    ? datos.ocultarDetalles
                    : preferenciasIniciales.ocultarDetalles,
            recordarModoOculto:
                typeof datos.recordarModoOculto === "boolean"
                    ? datos.recordarModoOculto
                    : preferenciasIniciales.recordarModoOculto
        };
    } catch (error) {
        console.error("No se pudieron leer los ajustes de privacidad.", error);
        return preferenciasIniciales;
    }
}

function crearEstadoInicial(): EstadoPrivacidad {
    const preferencias = cargarPreferencias();
    const recordarModoOculto =
        preferencias.recordarModoOculto &&
        localStorage.getItem(MODO_OCULTO_STORAGE_KEY) === "true";

    return {
        ocultarDatos: recordarModoOculto,
        preferencias
    };
}

export function PrivacyProvider({ children }: PrivacyProviderProps) {
    const [estado, setEstado] = useState(crearEstadoInicial);

    useEffect(() => {
        localStorage.setItem(
            PREFERENCIAS_STORAGE_KEY,
            JSON.stringify(estado.preferencias)
        );
        if (estado.preferencias.recordarModoOculto) {
            localStorage.setItem(
                MODO_OCULTO_STORAGE_KEY,
                String(estado.ocultarDatos)
            );
        } else {
            localStorage.removeItem(MODO_OCULTO_STORAGE_KEY);
        }
    }, [estado]);

    function alternarOcultacion() {
        setEstado(actual => ({
            ...actual,
            ocultarDatos: !actual.ocultarDatos
        }));
    }

    function actualizarPreferencia<K extends keyof PreferenciasPrivacidad>(
        clave: K,
        valor: PreferenciasPrivacidad[K]
    ) {
        setEstado(actual => ({
            ...actual,
            preferencias: {
                ...actual.preferencias,
                [clave]: valor
            }
        }));
    }

    return (
        <PrivacyContext.Provider
            value={{
                ocultarDatos: estado.ocultarDatos,
                alternarOcultacion,
                preferencias: estado.preferencias,
                actualizarPreferencia
            }}
        >
            {children}
        </PrivacyContext.Provider>
    );
}
