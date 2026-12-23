
import WalletPage from "./Wallet";
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Pencil,
  Search,
  Download,
  Sun,
  Moon,
  LayoutDashboard,
  ArrowUpRight,
  ArrowDownRight,
  X,
  Check,
  IndianRupee,
  BarChart3
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import "./App.css";

const initialTransactions = [];

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("spendwise-transactions")) || initialTransactions;
    } catch {
      return initialTransactions;
    }
  });

  const [darkMode, setDarkMode] = useState(() =>
    localStorage.getItem("spendwise-theme") === "dark"
  );

  const [activePage, setActivePage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    description: "",
    amount: "",
    type: "Expense",
    category: "Food",
    date: getToday()
  });

  useEffect(() => {
    localStorage.setItem("spendwise-transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("spendwise-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const totalIncome = useMemo(
    () => transactions
      .filter(t => t.type === "Income")
      .reduce((sum, t) => sum + Number(t.amount), 0),
    [transactions]
  );

  const totalExpenses = useMemo(
    () => transactions
      .filter(t => t.type === "Expense")
      .reduce((sum, t) => sum + Number(t.amount), 0),
    [transactions]
  );

  const balance = totalIncome - totalExpenses;

  const monthlyData = useMemo(() => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const year = date.getFullYear();
      const month = date.getMonth();

      const monthTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date + "T00:00:00");
        return (
          transactionDate.getFullYear() === year &&
          transactionDate.getMonth() === month
        );
      });

      months.push({
        month: date.toLocaleDateString("en-IN", { month: "short" }),
        Income: monthTransactions
          .filter(t => t.type === "Income")
          .reduce((sum, t) => sum + Number(t.amount), 0),
        Expenses: monthTransactions
          .filter(t => t.type === "Expense")
          .reduce((sum, t) => sum + Number(t.amount), 0)
      });
    }

    return months;
  }, [transactions]);

  const filteredTransactions = transactions
    .filter(t => filter === "All" || t.type === filter)
    .filter(t =>
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const formatMoney = amount =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(amount);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const resetForm = () => {
    setForm({
      description: "",
      amount: "",
      type: "Expense",
      category: "Food",
      date: getToday()
    });
    setEditingId(null);
    setError("");
  };

  const handleSubmit = e => {
    e.preventDefault();

    if (
      !form.description.trim() ||
      !form.amount ||
      !form.category ||
      !form.date
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    const transaction = {
      ...form,
      description: form.description.trim(),
      amount: Number(form.amount),
      id: editingId || Date.now()
    };

    if (editingId) {
      setTransactions(prev =>
        prev.map(t => t.id === editingId ? transaction : t)
      );
    } else {
      setTransactions(prev => [...prev, transaction]);
    }

    resetForm();
  };

  const handleEdit = transaction => {
    setForm({
      description: transaction.description,
      amount: String(transaction.amount),
      type: transaction.type,
      category: transaction.category,
      date: transaction.date
    });

    setEditingId(transaction.id);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = id => {
    setTransactions(prev => prev.filter(t => t.id !== id));

    if (editingId === id) {
      resetForm();
    }
  };

  const exportCSV = () => {
    if (!transactions.length) {
      alert("No transactions available to export.");
      return;
    }

    const rows = [
      ["Description", "Amount", "Type", "Category", "Date"],
      ...transactions.map(t => [
        t.description,
        t.amount,
        t.type,
        t.category,
        t.date
      ])
    ];

    const csv = rows.map(row =>
      row.map(value =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "SpendWise-Transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const categories = [
    "Food",
    "Shopping",
    "Transport",
    "Education",
    "Entertainment",
    "Health",
    "Salary",
    "Freelance",
    "Investment",
    "Other"
  ];

  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Wallet size={23} /></div>
          <span>Spend<span className="brand-highlight">Wise</span></span>
        </div>

        <div className="side-label">MENU</div>

        <button
          type="button"
          className={`nav-item ${activePage === "dashboard" ? "active" : ""}`}
          onClick={() => setActivePage("dashboard")}
        >
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </button>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="profile wallet-profile"
            onClick={() => setActivePage("wallet")}
          >
            <div className="avatar">SW</div>
            <div>
              <strong>My Wallet</strong>
              <small>Personal Account</small>
            </div>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">
              Pages / {activePage === "wallet" ? "My Wallet" : "Dashboard"}
            </p>
            <h2>{activePage === "wallet" ? "My Wallet" : "Dashboard"}</h2>
          </div>

          <div className="top-actions">
            <button
              className="icon-btn"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <div className="date-display">
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
              })}
            </div>
          </div>
        </header>

        {activePage === "wallet" ? (
          <WalletPage
            transactions={transactions}
            onBack={() => setActivePage("dashboard")}
          />
        ) : (
          <>
            <section className="welcome-section">
              <div>
                <p className="eyebrow">YOUR FINANCIAL OVERVIEW</p>
                <h1>Welcome to SpendWise 👋</h1>
                <p className="welcome-subtitle">
                  Manage your money smarter, one transaction at a time.
                </p>
              </div>

              <div className="welcome-icon"><Wallet size={38} /></div>
            </section>

            <section className="summary-grid">
              <div className="summary-card">
                <div className="card-top">
                  <div className="summary-icon income-icon">
                    <TrendingUp size={21} />
                  </div>
                  <span className="card-tag">INCOME</span>
                </div>
                <p>Total Income</p>
                <h2>{formatMoney(totalIncome)}</h2>
                <small>All recorded income</small>
              </div>

              <div className="summary-card">
                <div className="card-top">
                  <div className="summary-icon expense-icon">
                    <TrendingDown size={21} />
                  </div>
                  <span className="card-tag">EXPENSE</span>
                </div>
                <p>Total Expenses</p>
                <h2>{formatMoney(totalExpenses)}</h2>
                <small>All recorded expenses</small>
              </div>

              <div className="summary-card balance-card">
                <div className="card-top">
                  <div className="summary-icon balance-icon">
                    <Wallet size={21} />
                  </div>
                  <span className="card-tag">BALANCE</span>
                </div>
                <p>Available Balance</p>
                <h2>{formatMoney(balance)}</h2>
                <small>Income minus expenses</small>
              </div>
            </section>

            <section className="panel analytics-panel">
              <div className="panel-heading">
                <div>
                  <h3>Financial Analytics</h3>
                  <p>Monthly income and expense comparison</p>
                </div>
                <div className="heading-icon">
                  <BarChart3 size={20} />
                </div>
              </div>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyData}
                    margin={{ top: 10, right: 10, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9eeeb" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11, fill: "#87948e" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#87948e" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={value => `₹${value}`}
                    />
                    <Tooltip
                      formatter={value => formatMoney(value)}
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #e9eeeb",
                        fontSize: "12px"
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <Bar dataKey="Income" fill="#0c9168" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="Expenses" fill="#f08b76" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="content-grid">
              <div className="panel form-panel">
                <div className="panel-heading">
                  <div>
                    <h3>{editingId ? "Edit Transaction" : "Add Transaction"}</h3>
                    <p>Record your financial activity</p>
                  </div>
                  <div className="heading-icon"><Plus size={20} /></div>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label htmlFor="description">Description</label>
                    <input
                      id="description"
                      name="description"
                      type="text"
                      placeholder="e.g. Monthly salary"
                      value={form.description}
                      onChange={handleChange}
                      maxLength={60}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="amount">Amount (₹)</label>
                    <div className="amount-input">
                      <IndianRupee size={17} />
                      <input
                        id="amount"
                        name="amount"
                        type="number"
                        placeholder="Enter amount"
                        value={form.amount}
                        onChange={handleChange}
                        min="0.01"
                        step="0.01"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="type">Transaction Type</label>
                      <select
                        id="type"
                        name="type"
                        value={form.type}
                        onChange={handleChange}
                      >
                        <option>Expense</option>
                        <option>Income</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="category">Category</label>
                      <select
                        id="category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                      >
                        {categories.map(category => (
                          <option key={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="date">Date</label>
                    <input
                      id="date"
                      name="date"
                      type="date"
                      value={form.date}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {error && <p className="error-message">{error}</p>}

                  <button className="submit-btn" type="submit">
                    {editingId ? <Check size={18} /> : <Plus size={18} />}
                    {editingId ? "Update Transaction" : "Add Transaction"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={resetForm}
                    >
                      <X size={17} /> Cancel Editing
                    </button>
                  )}
                </form>
              </div>

              <div className="panel transactions-panel">
                <div className="panel-heading transaction-heading">
                  <div>
                    <h3>Recent Transactions</h3>
                    <p>Track where your money goes</p>
                  </div>
                  <button className="export-btn" onClick={exportCSV}>
                    <Download size={16} /> Export
                  </button>
                </div>

                <div className="toolbar">
                  <div className="search-box">
                    <Search size={17} />
                    <input
                      type="text"
                      placeholder="Search transactions..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                    />
                  </div>

                  <select
                    className="filter-select"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    aria-label="Filter transactions"
                  >
                    <option>All</option>
                    <option>Income</option>
                    <option>Expense</option>
                  </select>
                </div>

                <div className="transaction-list">
                  {filteredTransactions.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon"><Wallet size={30} /></div>
                      <h3>No transactions found</h3>
                      <p>
                        {transactions.length === 0
                          ? "Your transactions will appear here once you add them."
                          : "Try changing your search or filter."}
                      </p>
                    </div>
                  ) : (
                    filteredTransactions.map(transaction => (
                      <div className="transaction-item" key={transaction.id}>
                        <div className={`transaction-icon ${
                          transaction.type === "Income" ? "income-icon" : "expense-icon"
                        }`}>
                          {transaction.type === "Income"
                            ? <ArrowDownRight size={21} />
                            : <ArrowUpRight size={21} />}
                        </div>

                        <div className="transaction-details">
                          <strong>{transaction.description}</strong>
                          <span>
                            {transaction.category} · {new Date(
                              transaction.date + "T00:00:00"
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric"
                            })}
                          </span>
                        </div>

                        <div className="transaction-right">
                          <strong className={
                            transaction.type === "Income" ? "income-text" : "expense-text"
                          }>
                            {transaction.type === "Income" ? "+" : "-"}
                            {formatMoney(transaction.amount)}
                          </strong>

                          <div className="transaction-actions">
                            <button
                              onClick={() => handleEdit(transaction)}
                              aria-label="Edit transaction"
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => handleDelete(transaction.id)}
                              aria-label="Delete transaction"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="list-footer">
                  Showing {filteredTransactions.length} of {transactions.length} transactions
                </div>
              </div>
            </section>

            <footer className="footer">
              <p>© 2026 SpendWise. Manage your money, master your future.</p>
              <span>Made with care ♥</span>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
