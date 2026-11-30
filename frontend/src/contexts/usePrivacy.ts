import { useContext } from "react";

import { PrivacyContext } from "./PrivacyContext";

export function usePrivacy() {
    const context = useContext(PrivacyContext);

    if (!context) {
        throw new Error("usePrivacy debe usarse dentro de PrivacyProvider.");
    }

    return context;
}
