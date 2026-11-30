import type { ReactNode } from "react";

import { usePrivacy } from "../../contexts/usePrivacy";

interface SensitiveDataProps {
    children: ReactNode;
    className?: string;
}

export function SensitiveValue({
    children,
    className
}: SensitiveDataProps) {
    const { ocultarDatos } = usePrivacy();

    if (!ocultarDatos) {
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
    className
}: SensitiveDataProps) {
    const { ocultarDatos } = usePrivacy();

    if (!ocultarDatos) {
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
    className
}: SensitiveDataProps) {
    const { ocultarDatos } = usePrivacy();

    return (
        <div
            className={className}
            role={ocultarDatos ? "status" : undefined}
        >
            {ocultarDatos ? "Información oculta" : children}
        </div>
    );
}
