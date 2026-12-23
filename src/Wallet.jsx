
import {
  Wallet as WalletIcon,
  TrendingUp,
  TrendingDown,
  ArrowLeft,
  ArrowDownRight,
  ArrowUpRight
} from "lucide-react";

function Wallet({ transactions = [], onBack }) {
  const income = transactions
    .filter(t => t.type === "Income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const expenses = transactions
    .filter(t => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = income - expenses;

  const formatMoney = amount =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(amount);

  const sortedTransactions = [...transactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  return (
    <div style={{ padding: "10px 0" }}>
      <button
        onClick={onBack}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          border: "none",
          background: "transparent",
          color: "#087f5b",
          fontWeight: "700",
          cursor: "pointer",
          marginBottom: "25px"
        }}
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <div className="welcome-section">
        <div>
          <p className="eyebrow">PERSONAL FINANCE</p>
          <h1>My Wallet</h1>
          <p className="welcome-subtitle">
            Your money, all in one place.
          </p>
        </div>
        <div className="welcome-icon">
          <WalletIcon size={38} />
        </div>
      </div>

      <section className="summary-grid">
        <div className="summary-card balance-card">
          <div className="card-top">
            <div className="summary-icon balance-icon">
              <WalletIcon size={21} />
            </div>
            <span className="card-tag">AVAILABLE BALANCE</span>
          </div>
          <p>Current Balance</p>
          <h2>{formatMoney(balance)}</h2>
          <small>Your income minus expenses</small>
        </div>

        <div className="summary-card">
          <div className="card-top">
            <div className="summary-icon income-icon">
              <TrendingUp size={21} />
            </div>
            <span className="card-tag">TOTAL INCOME</span>
          </div>
          <p>Money Received</p>
          <h2>{formatMoney(income)}</h2>
          <small>All recorded income</small>
        </div>

        <div className="summary-card">
          <div className="card-top">
            <div className="summary-icon expense-icon">
              <TrendingDown size={21} />
            </div>
            <span className="card-tag">TOTAL EXPENSES</span>
          </div>
          <p>Money Spent</p>
          <h2>{formatMoney(expenses)}</h2>
          <small>All recorded expenses</small>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Wallet Transactions</h3>
            <p>Your complete financial activity</p>
          </div>
          <div className="heading-icon">
            <WalletIcon size={20} />
          </div>
        </div>

        {sortedTransactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <WalletIcon size={30} />
            </div>
            <h3>Your wallet is empty</h3>
            <p>Add your first transaction from the Dashboard.</p>
          </div>
        ) : (
          <div className="transaction-list">
            {sortedTransactions.map(transaction => (
              <div className="transaction-item" key={transaction.id}>
                <div className={`transaction-icon ${
                  transaction.type === "Income"
                    ? "income-icon"
                    : "expense-icon"
                }`}>
                  {transaction.type === "Income"
                    ? <ArrowDownRight size={21} />
                    : <ArrowUpRight size={21} />}
                </div>

                <div className="transaction-details">
                  <strong>{transaction.description}</strong>
                  <span>
                    {transaction.category} · {
                      new Date(transaction.date + "T00:00:00")
                        .toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        })
                    }
                  </span>
                </div>

                <div className="transaction-right">
                  <strong className={
                    transaction.type === "Income"
                      ? "income-text"
                      : "expense-text"
                  }>
                    {transaction.type === "Income" ? "+" : "-"}
                    {formatMoney(transaction.amount)}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="list-footer">
          Total transactions: {transactions.length}
        </div>
      </section>
    </div>
  );
}

export default Wallet;
