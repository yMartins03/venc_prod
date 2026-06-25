import {
  Bell,
  CalendarClock,
  CheckCircle2,
  Edit3,
  LogOut,
  PackagePlus,
  Save,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  XCircle
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const tokenKey = "vencprod_token";
const userKey = "vencprod_user";
const defaultThreshold = Number(import.meta.env.VITE_ALERT_THRESHOLD_DAYS ?? 30);

const statusMeta = {
  expired: {
    label: "Vencido",
    icon: XCircle
  },
  warning: {
    label: "Perto de vencer",
    icon: TriangleAlert
  },
  valid: {
    label: "Dentro do prazo",
    icon: CheckCircle2
  }
};

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

function formatDays(days) {
  if (days < 0) {
    const absoluteDays = Math.abs(days);
    return `venceu ha ${absoluteDays} ${absoluteDays === 1 ? "dia" : "dias"}`;
  }

  if (days === 0) {
    return "vence hoje";
  }

  if (days === 1) {
    return "vence amanha";
  }

  return `vence em ${days} dias`;
}

function getNotificationSupport() {
  return typeof window !== "undefined" && "Notification" in window;
}

function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await api.login({ username, password });
      onLogin(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-panel" aria-labelledby="login-title">
        <div className="brand-mark">
          <ShieldCheck size={30} aria-hidden="true" />
        </div>
        <div>
          <p className="eyebrow">VencProd</p>
          <h1 id="login-title">Controle de validade</h1>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Usuario
            <input
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </label>

          <label>
            Senha
            <input
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="primary-button" disabled={isLoading} type="submit">
            <ShieldCheck size={18} aria-hidden="true" />
            {isLoading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </section>
    </main>
  );
}

function SummaryCard({ title, value, tone, icon: Icon }) {
  return (
    <article className={`summary-card ${tone}`}>
      <div>
        <span>{title}</span>
        <strong>{value}</strong>
      </div>
      <Icon size={24} aria-hidden="true" />
    </article>
  );
}

function ProductForm({ editingProduct, onCancelEdit, onSubmit, isSaving }) {
  const [name, setName] = useState("");
  const [expirationDate, setExpirationDate] = useState("");

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setExpirationDate(editingProduct.expirationDate);
      return;
    }

    setName("");
    setExpirationDate("");
  }, [editingProduct]);

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ name, expirationDate });
  }

  return (
    <section className="tool-section product-form-section" aria-labelledby="product-form-title">
      <div className="section-heading">
        <PackagePlus size={22} aria-hidden="true" />
        <h2 id="product-form-title">{editingProduct ? "Editar produto" : "Cadastrar produto"}</h2>
      </div>

      <form className="product-form" onSubmit={handleSubmit}>
        <label>
          Nome do produto
          <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} />
        </label>

        <label>
          Data de validade
          <input
            type="date"
            value={expirationDate}
            onChange={(event) => setExpirationDate(event.target.value)}
            required
          />
        </label>

        <div className="form-actions">
          {editingProduct ? (
            <button className="ghost-button" type="button" onClick={onCancelEdit}>
              Cancelar
            </button>
          ) : null}
          <button className="primary-button" disabled={isSaving} type="submit">
            <Save size={18} aria-hidden="true" />
            {isSaving ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </section>
  );
}

function AlertsPanel({ alerts, notificationsEnabled, onEnableNotifications }) {
  return (
    <section className="tool-section alerts-section" aria-labelledby="alerts-title">
      <div className="section-heading heading-with-action">
        <div>
          <div className="inline-heading">
            <Bell size={22} aria-hidden="true" />
            <h2 id="alerts-title">Alertas</h2>
          </div>
          <p>{alerts.length} produto{alerts.length === 1 ? "" : "s"} precisam de atenção.</p>
        </div>

        {getNotificationSupport() ? (
          <button className="icon-text-button" type="button" onClick={onEnableNotifications}>
            <Bell size={18} aria-hidden="true" />
            {notificationsEnabled ? "Alertas ativos" : "Ativar alertas"}
          </button>
        ) : null}
      </div>

      {alerts.length ? (
        <div className="alerts-list">
          {alerts.map((product) => {
            const Icon = statusMeta[product.status].icon;

            return (
              <article className={`alert-item ${product.status}`} key={product.id}>
                <Icon size={20} aria-hidden="true" />
                <div>
                  <strong>{product.name}</strong>
                  <span>
                    {formatDate(product.expirationDate)} · {formatDays(product.daysUntilExpiration)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <CheckCircle2 size={26} aria-hidden="true" />
          <span>Nenhum produto em alerta.</span>
        </div>
      )}
    </section>
  );
}

function ProductsTable({ products, onEdit, onDelete }) {
  return (
    <section className="tool-section table-section" aria-labelledby="products-title">
      <div className="section-heading">
        <CalendarClock size={22} aria-hidden="true" />
        <h2 id="products-title">Produtos cadastrados</h2>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Produto</th>
              <th>Validade</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const Icon = statusMeta[product.status].icon;

              return (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                    <span className="muted">{formatDays(product.daysUntilExpiration)}</span>
                  </td>
                  <td>{formatDate(product.expirationDate)}</td>
                  <td>
                    <span className={`status-pill ${product.status}`}>
                      <Icon size={16} aria-hidden="true" />
                      {statusMeta[product.status].label}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-button" type="button" onClick={() => onEdit(product)} title="Editar">
                        <Edit3 size={17} aria-hidden="true" />
                      </button>
                      <button className="icon-button danger" type="button" onClick={() => onDelete(product)} title="Excluir">
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {!products.length ? (
          <div className="empty-state table-empty">
            <PackagePlus size={26} aria-hidden="true" />
            <span>Nenhum produto cadastrado.</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Dashboard({ user, token, onLogout }) {
  const [products, setProducts] = useState([]);
  const [thresholdDays, setThresholdDays] = useState(defaultThreshold);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    getNotificationSupport() && window.Notification.permission === "granted"
  );

  const alerts = useMemo(
    () => products.filter((product) => product.status === "expired" || product.status === "warning"),
    [products]
  );

  const summary = useMemo(
    () => ({
      total: products.length,
      expired: products.filter((product) => product.status === "expired").length,
      warning: products.filter((product) => product.status === "warning").length,
      valid: products.filter((product) => product.status === "valid").length
    }),
    [products]
  );

  function handleAuthError(err) {
    if (err.status === 401) {
      onLogout();
      return true;
    }

    return false;
  }

  async function loadProducts() {
    setError("");
    setIsLoading(true);

    try {
      const result = await api.listProducts(token, thresholdDays);
      setProducts(result.products);
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, [thresholdDays]);

  useEffect(() => {
    if (!notificationsEnabled || !alerts.length || !getNotificationSupport()) {
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const signature = `${today}:${alerts.map((product) => `${product.id}:${product.status}`).join("|")}`;

    if (localStorage.getItem("vencprod_alert_signature") === signature) {
      return;
    }

    const expiredCount = alerts.filter((product) => product.status === "expired").length;
    const warningCount = alerts.length - expiredCount;

    new window.Notification("VencProd", {
      body: `${expiredCount} vencido(s), ${warningCount} perto de vencer.`
    });
    localStorage.setItem("vencprod_alert_signature", signature);
  }, [alerts, notificationsEnabled]);

  async function handleEnableNotifications() {
    if (!getNotificationSupport()) {
      return;
    }

    const permission = await window.Notification.requestPermission();
    setNotificationsEnabled(permission === "granted");
  }

  async function handleSubmit(product) {
    setError("");
    setIsSaving(true);

    try {
      if (editingProduct) {
        await api.updateProduct(token, editingProduct.id, product);
      } else {
        await api.createProduct(token, product);
      }

      setEditingProduct(null);
      await loadProducts();
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.message);
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(`Excluir ${product.name}?`);

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await api.deleteProduct(token, product.id);
      await loadProducts();
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(err.message);
      }
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <div className="brand-mark small">
            <ShieldCheck size={23} aria-hidden="true" />
          </div>
          <div>
            <p className="eyebrow">VencProd</p>
            <h1>Controle de validade</h1>
          </div>
        </div>

        <div className="topbar-actions">
          <span className="user-chip">{user?.username ?? "admin"}</span>
          <button className="icon-button" type="button" onClick={onLogout} title="Sair">
            <LogOut size={19} aria-hidden="true" />
          </button>
        </div>
      </header>

      <section className="summary-grid" aria-label="Resumo">
        <SummaryCard title="Total" value={summary.total} tone="neutral" icon={PackagePlus} />
        <SummaryCard title="Vencidos" value={summary.expired} tone="danger" icon={XCircle} />
        <SummaryCard title={`${thresholdDays} dias`} value={summary.warning} tone="warning" icon={TriangleAlert} />
        <SummaryCard title="OK" value={summary.valid} tone="success" icon={CheckCircle2} />
      </section>

      <section className="threshold-strip" aria-label="Janela de alerta">
        <label>
          Alerta antes do vencimento
          <input
            type="number"
            min={1}
            max={365}
            value={thresholdDays}
            onChange={(event) => setThresholdDays(Number(event.target.value))}
          />
        </label>
        <span>dias</span>
      </section>

      {error ? <div className="page-error">{error}</div> : null}
      {isLoading ? <div className="loading-bar">Carregando produtos...</div> : null}

      <div className="workspace-grid">
        <div className="left-column">
          <ProductForm
            editingProduct={editingProduct}
            isSaving={isSaving}
            onCancelEdit={() => setEditingProduct(null)}
            onSubmit={handleSubmit}
          />
          <AlertsPanel
            alerts={alerts}
            notificationsEnabled={notificationsEnabled}
            onEnableNotifications={handleEnableNotifications}
          />
        </div>

        <ProductsTable products={products} onDelete={handleDelete} onEdit={setEditingProduct} />
      </div>
    </main>
  );
}

export function App() {
  const [session, setSession] = useState(() => {
    const token = localStorage.getItem(tokenKey);
    const user = localStorage.getItem(userKey);

    return token
      ? {
          token,
          user: user ? JSON.parse(user) : null
        }
      : null;
  });

  function handleLogin(result) {
    localStorage.setItem(tokenKey, result.token);
    localStorage.setItem(userKey, JSON.stringify(result.user));
    setSession(result);
  }

  function handleLogout() {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    setSession(null);
  }

  if (!session) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <Dashboard token={session.token} user={session.user} onLogout={handleLogout} />;
}
