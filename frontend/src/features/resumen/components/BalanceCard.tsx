
import { SensitiveValue } from "../../../components/common/SensitiveData";

interface Props {
    balance: number;
}

function BalanceCard({ balance }: Props) {
    const formatoImporte = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR"
    });

    const positivo = balance >= 0;

    return (
        <article className="summary-card balance-card">
            <span>Balance</span>

            <strong className={positivo ? "income-text" : "expense-text"}>
                <SensitiveValue tipo="balances">
                    {formatoImporte.format(balance)}
                </SensitiveValue>
            </strong>

            <small>
                <SensitiveValue tipo="balances">
                    {positivo
                        ? "Tus ingresos superan tus gastos"
                        : "Tus gastos superan tus ingresos"}
                </SensitiveValue>
            </small>
        </article>
    );
}

export default BalanceCard;
