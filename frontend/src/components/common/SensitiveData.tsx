import type { ReactNode } from "react";

import type { CategoriaDatoSensible } from "../../contexts/PrivacyContext";
import { usePrivacy } from "../../contexts/usePrivacy";

interface SensitiveDataProps {
    children: ReactNode;
    className?: string;
    tipo?: CategoriaDatoSensible;
}

function useDebeOcultar(tipo: CategoriaDatoSensible) {
    const { ocultarDatos, preferencias } = usePrivacy();

    if (!ocultarDatos) {
        return false;
    }

    switch (tipo) {
        case "importes":
            return preferencias.ocultarImportes;
        case "balances":
            return preferencias.ocultarBalances;
        case "detalles":
            return preferencias.ocultarDetalles;
    }
}

export function SensitiveValue({
    children,
    className,
    tipo = "importes"
}: SensitiveDataProps) {
    const ocultar = useDebeOcultar(tipo);

    if (!ocultar) {
        return <>{children}</>;
    }

    return (
        <span
            className={`privacy-hidden-value ${className ?? ""}`}
            aria-label="Información oculta"
        >
            ••••••
        </span>
    );
}

export function SensitiveRegion({
    children,
    className,
    tipo = "importes"
}: SensitiveDataProps) {
    const ocultar = useDebeOcultar(tipo);

    if (!ocultar) {
        return <>{children}</>;
    }

    return (
        <div
            className={`privacy-hidden-region ${className ?? ""}`}
            role="status"
        >
            Información oculta
        </div>
    );
}

export function SensitiveChart({
    children,
    className,
    tipo = "importes"
}: SensitiveDataProps) {
    const ocultar = useDebeOcultar(tipo);

    return (
        <div
            className={className}
            role={ocultar ? "status" : undefined}
        >
            {ocultar ? "Información oculta" : children}
        </div>
    );
}
