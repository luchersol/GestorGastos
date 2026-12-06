import type { ReactNode } from "react";

interface Props {
    className: string;
    htmlFor: string;
    label: string;
    children: ReactNode;
}

function FormField({ className, htmlFor, label, children }: Props) {
    return (
        <div className={className}>
            <label htmlFor={htmlFor}>{label}</label>
            {children}
        </div>
    );
}

export default FormField;
