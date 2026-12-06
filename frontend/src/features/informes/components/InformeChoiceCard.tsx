interface Props {
    type: "checkbox" | "radio";
    name?: string;
    className?: string;
    checked: boolean;
    disabled: boolean;
    title: string;
    description: string;
    onChange: () => void;
}

function InformeChoiceCard({
    type,
    name,
    className,
    checked,
    disabled,
    title,
    description,
    onChange
}: Props) {
    return (
        <label className={`${className ?? ""}${checked ? " selected" : ""}`.trim()}>
            <input
                type={type}
                name={name}
                checked={checked}
                disabled={disabled}
                onChange={onChange}
            />
            <span>
                <strong>{title}</strong>
                <small>{description}</small>
            </span>
        </label>
    );
}

export default InformeChoiceCard;
