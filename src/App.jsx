
import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line
} from "recharts";

import {
  Wallet, LayoutDashboard, ArrowLeftRight, ChartNoAxesCombined,
  Settings, TrendingUp, TrendingDown, Plus, Trash2, Download,
  Search, IndianRupee, CalendarDays, ReceiptText, ArrowUpRight,
  ArrowDownRight, Sparkles
} from "lucide-react";

const CATEGORIES = [
  "Food", "Transport", "Shopping", "Bills", "Entertainment",
  "Health", "Education", "Salary", "Freelance", "Other"
];

const COLORS = [
  "#7567F8", "#22B58A", "#F5A34A", "#F07882",
  "#54A3E8", "#A77BEA", "#E5BD54", "#48A9A6"
];

const STORAGE_KEY = "expense-tracker-transactions-v1";

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(amount || 0));

const today = new Date().toISOString().slice(0, 10);
const currentMonth = today.slice(0, 7);

function readTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export default function App() {
  const [transactions, setTransactions] = useState(readTransactions);
  const [type, setType] = useState("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(today);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  const monthTransactions = useMemo(
    () => transactions.filter(item =>
      item.date.slice(0, 7) === selectedMonth
    ),
    [transactions, selectedMonth]
  );

  const income = monthTransactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = monthTransactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expenses;

  const visibleTransactions = useMemo(() => {
    return [...monthTransactions]
      .filter(item =>
        filterCategory === "All" || item.category === filterCategory
      )
      .filter(item => {
        const term = search.toLowerCase().trim();
        return !term ||
          item.title.toLowerCase().includes(term) ||
          item.category.toLowerCase().includes(term);
      })
      .sort((a, b) =>
        b.date.localeCompare(a.date) || b.id - a.id
      );
  }, [monthTransactions, filterCategory, search]);

  const expenseByCategory = useMemo(() => {
    const totals = {};

    monthTransactions
      .filter(item => item.type === "expense")
      .forEach(item => {
        totals[item.category] =
          (totals[item.category] || 0) + item.amount;
      });

    return Object.entries(totals).map(([name, value]) => ({
      name,
      value
    }));
  }, [monthTransactions]);

  const incomeExpenseData = [
    { name: "This month", Income: income, Expense: expenses }
  ];

  const dailyTrend = useMemo(() => {
    const totals = {};

    monthTransactions
      .filter(item => item.type === "expense")
      .forEach(item => {
        totals[item.date] =
          (totals[item.date] || 0) + item.amount;
      });

    return Object.entries(totals)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, total]) => ({
        day: new Date(`${day}T00:00:00`).toLocaleDateString(
          "en-IN",
          { day: "numeric", month: "short" }
        ),
        Expense: total
      }));
  }, [monthTransactions]);

  function handleSubmit(event) {
    event.preventDefault();

    const parsedAmount = Number(amount);

    if (
      !title.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0 ||
      !date
    ) {
      alert("Please enter valid transaction details.");
      return;
    }

    const newItem = {
      id: Date.now(),
      title: title.trim(),
      amount: parsedAmount,
      type,
      category,
      date
    };

    setTransactions(previous => [newItem, ...previous]);
    setTitle("");
    setAmount("");
    setDate(today);
  }

  function deleteTransaction(id) {
    if (window.confirm("Delete this transaction?")) {
      setTransactions(previous =>
        previous.filter(item => item.id !== id)
      );
    }
  }

  function exportCSV() {
    const headings = [
      "Description", "Type", "Category", "Amount (INR)", "Date"
    ];

    const rows = visibleTransactions.map(item => [
      item.title, item.type, item.category, item.amount, item.date
    ]);

    const csv = [headings, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value).replaceAll('"', '""')}"`
        ).join(",")
      ).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `transactions-${selectedMonth}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  const monthName = new Date(
    `${selectedMonth}-01T00:00:00`
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  });

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">
            <Wallet size={23} />
          </div>
          <div>
            <h2>SpendWise</h2>
            <span>Finance Manager</span>
          </div>
        </div>

        <p className="nav-label">MENU</p>

        <nav className="sidebar-nav">
          <a href="#overview" className="nav-item active">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a href="#transactions" className="nav-item">
            <ArrowLeftRight size={19} />
            Transactions
          </a>

          <a href="#analytics" className="nav-item">
            <ChartNoAxesCombined size={19} />
            Analytics
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Sparkles size={20} />
            <strong>Smart spending</strong>
            <p>Stay aware of where your money goes.</p>
          </div>

          <div className="sidebar-user">
            <div className="user-avatar">S</div>
            <div>
              <strong>My Account</strong>
              <span>Personal Finance</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOP HEADER */}
        <header className="dashboard-header">
          <div>
            <p className="header-date">PERSONAL FINANCE / OVERVIEW</p>
            <h1>Dashboard</h1>
          </div>

          <div className="header-actions">
            <div className="month-picker">
              <CalendarDays size={17} />
              <input
                type="month"
                aria-label="Select month"
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
              />
            </div>
          </div>
        </header>

        {/* WELCOME */}
        <section className="welcome-banner" id="overview">
          <div className="welcome-content">
            <span className="welcome-tag">
              <Sparkles size={14} /> YOUR FINANCIAL SPACE
            </span>

            <h2>Take control of your money.</h2>

            <p>
              A clearer picture of your finances starts here.
              Track your income, manage expenses and make
              smarter financial decisions.
            </p>
          </div>

          <div className="banner-art">
            <div className="banner-circle">
              <Wallet size={45} />
            </div>
          </div>
        </section>

        {/* SUMMARY */}
        <section className="summary-grid">

          <SummaryCard
            label="Total Balance"
            value={money(balance)}
            note="Income minus expenses"
            icon={<Wallet />}
            tone="purple"
            trend="Current balance"
          />

          <SummaryCard
            label="Total Income"
            value={money(income)}
            note="Money received this month"
            icon={<TrendingUp />}
            tone="green"
            trend="Monthly earnings"
          />

          <SummaryCard
            label="Total Expenses"
            value={money(expenses)}
            note="Money spent this month"
            icon={<TrendingDown />}
            tone="orange"
            trend="Monthly spending"
          />

        </section>

        {/* MAIN PANELS */}
        <section className="main-grid">

          {/* ADD TRANSACTION */}
          <div className="panel form-panel" id="add-transaction">

            <div className="panel-heading">
              <div>
                <span className="panel-kicker">TRANSACTION MANAGER</span>
                <h3>Add transaction</h3>
              </div>

              <div className="heading-icon">
                <Plus size={21} />
              </div>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="type-switch">
                <button
                  type="button"
                  className={type === "expense" ? "active expense" : ""}
                  onClick={() => {
                    setType("expense");
                    setCategory("Food");
                  }}
                >
                  Expense
                </button>

                <button
                  type="button"
                  className={type === "income" ? "active income" : ""}
                  onClick={() => {
                    setType("income");
                    setCategory("Salary");
                  }}
                >
                  Income
                </button>
              </div>

              <label>Description</label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Grocery shopping"
                maxLength={60}
                required
              />

              <label>Amount (₹)</label>
              <div className="amount-input">
                <IndianRupee size={17} />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <label>Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {(type === "expense"
                  ? CATEGORIES.filter(c =>
                      !["Salary", "Freelance"].includes(c)
                    )
                  : ["Salary", "Freelance", "Other"]
                ).map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />

              <button className="submit-button" type="submit">
                <Plus size={18} />
                Add {type}
              </button>
            </form>
          </div>

          {/* TRANSACTIONS */}
          <div className="panel transactions-panel" id="transactions">

            <div className="panel-heading">
              <div>
                <span className="panel-kicker">YOUR ACTIVITY</span>
                <h3>Recent transactions</h3>
              </div>

              <button
                className="export-button"
                onClick={exportCSV}
              >
                <Download size={16} />
                Export
              </button>
            </div>

            <div className="filters">
              <div className="search-box">
                <Search size={17} />
                <input
                  placeholder="Search transactions..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select
                aria-label="Filter by category"
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
              >
                <option>All</option>
                {CATEGORIES.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="transaction-list">
              {visibleTransactions.length === 0 ? (
                <div className="empty-state">
                  <ReceiptText size={34} />
                  <strong>No transactions found</strong>
                  <span>
                    Add a transaction or change your filters.
                  </span>
                </div>
              ) : (
                visibleTransactions.map(item => (
                  <div className="transaction-row" key={item.id}>

                    <div className={`transaction-symbol ${item.type}`}>
                      {item.type === "income"
                        ? <ArrowDownRight size={19} />
                        : <ArrowUpRight size={19} />
                      }
                    </div>

                    <div className="transaction-info">
                      <strong>{item.title}</strong>
                      <span>
                        {item.category} ·{" "}
                        {new Date(
                          `${item.date}T00:00:00`
                        ).toLocaleDateString("en-IN")}
                      </span>
                    </div>

                    <strong className={`transaction-amount ${item.type}`}>
                      {item.type === "income" ? "+" : "−"}
                      {money(item.amount)}
                    </strong>

                    <button
                      className="delete-button"
                      title="Delete transaction"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => deleteTransaction(item.id)}
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>
                ))
              )}
            </div>

            <p className="list-footer">
              {visibleTransactions.length} transactions · {monthName}
            </p>

          </div>
        </section>

        {/* ANALYTICS */}
        <section className="charts-section" id="analytics">

          <div className="section-title">
            <div>
              <span className="panel-kicker">FINANCIAL INSIGHTS</span>
              <h3>Analytics overview</h3>
            </div>

            <span>{monthName}</span>
          </div>

          <div className="chart-grid">

            <ChartPanel title="Spending by category">
              {expenseByCategory.length ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={55}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {expenseByCategory.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={value => money(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : <ChartEmpty />}
            </ChartPanel>

            <ChartPanel title="Income vs expenses">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={incomeExpenseData}
                  margin={{ top: 12, right: 8, left: 0, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#eceef5"
                  />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip formatter={value => money(value)} />
                  <Legend />
                  <Bar
                    dataKey="Income"
                    fill="#20b486"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="Expense"
                    fill="#ef6b73"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartPanel>

            <ChartPanel title="Daily expense trend" wide>
              {dailyTrend.length ? (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart
                    data={dailyTrend}
                    margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#eceef5"
                    />
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip formatter={value => money(value)} />
                    <Line
                      type="monotone"
                      dataKey="Expense"
                      stroke="#7567F8"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#7567F8" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : <ChartEmpty />}
            </ChartPanel>

          </div>
        </section>

        <footer className="app-footer">
          SpendWise © {new Date().getFullYear()} · Your personal finance dashboard
          <br />
          Your data is stored locally in this browser.
        </footer>

      </main>
    </div>
  );
}

function SummaryCard({ label, value, icon, tone, note, trend }) {
  return (
    <article className="summary-card">
      <div className="summary-top">
        <div className={`summary-icon ${tone}`}>{icon}</div>
        <span className="summary-trend">{trend}</span>
      </div>
      <p>{label}</p>
      <h3>{value}</h3>
      <span className="summary-note">{note}</span>
    </article>
  );
}

function ChartPanel({ title, children, wide }) {
  return (
    <article className={`panel chart-panel ${wide ? "wide" : ""}`}>
      <h4>{title}</h4>
      {children}
    </article>
  );
}

function ChartEmpty() {
  return (
    <div className="chart-empty">
      No expense data for this month yet.
    </div>
  );
}
