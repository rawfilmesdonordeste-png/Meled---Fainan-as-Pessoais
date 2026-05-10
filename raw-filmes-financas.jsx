import { useState, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

const EXPENSE_LABELS = {
  aluguel: "Aluguel",
  moto: "Parcela da moto",
  cartao1: "Cartão 1",
  cartao2: "Cartão 2",
  feira: "Feira / mercado",
  lazer: "Lazer",
  outros: "Outras despesas",
};
const EXPENSE_ICONS = {
  aluguel: "ti-home",
  moto: "ti-motorbike",
  cartao1: "ti-credit-card",
  cartao2: "ti-credit-card",
  feira: "ti-shopping-cart",
  lazer: "ti-confetti",
  outros: "ti-dots",
};
const C = {
  teal: "#1D9E75",
  coral: "#D85A30",
  blue: "#378ADD",
  amber: "#BA7517",
  purple: "#7F77DD",
  green: "#639922",
  gray: "#888780",
};
const PIE_COLORS = [C.coral, C.amber, C.purple, C.blue, C.teal, C.green, C.gray];
const MONTH_NAMES = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez","Mês 13","Mês 14","Mês 15","Mês 16","Mês 17","Mês 18","Mês 19","Mês 20","Mês 21","Mês 22","Mês 23","Mês 24"];

const brl = (v) => {
  const n = Math.round(v);
  return "R$ " + n.toLocaleString("pt-BR");
};
const pct = (v, total) => (total > 0 ? Math.round((v / total) * 100) : 0);
const num = (v) => parseFloat(v) || 0;

const s = {
  card: {
    background: "var(--color-background-primary)",
    borderRadius: "var(--border-radius-lg)",
    border: "0.5px solid var(--color-border-tertiary)",
    padding: "1rem 1.25rem",
  },
  metric: {
    background: "var(--color-background-secondary)",
    borderRadius: "var(--border-radius-md)",
    padding: "1rem",
  },
  input: {
    width: "100%",
    padding: "8px 10px",
    borderRadius: "var(--border-radius-md)",
    border: "0.5px solid var(--color-border-secondary)",
    background: "var(--color-background-secondary)",
    color: "var(--color-text-primary)",
    fontSize: "14px",
    boxSizing: "border-box",
  },
  label: {
    fontSize: 12,
    color: "var(--color-text-secondary)",
    marginBottom: 4,
    display: "block",
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 500,
    color: "var(--color-text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    margin: "1.5rem 0 0.75rem",
  },
};

function MetricCard({ label, value, color, icon, sub }) {
  return (
    <div style={{ ...s.metric, flex: 1, minWidth: 130 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 3 }}>
        {icon && <i className={`ti ${icon}`} style={{ fontSize: 13, color }} aria-hidden="true" />}
        <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{label}</span>
      </div>
      <div style={{ fontSize: 18, fontWeight: 500, color: color || "var(--color-text-primary)" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function Alert({ type, text }) {
  const cfg = {
    danger: { bg: "var(--color-background-danger)", color: "var(--color-text-danger)", icon: "ti-alert-triangle" },
    warning: { bg: "var(--color-background-warning)", color: "var(--color-text-warning)", icon: "ti-alert-circle" },
    success: { bg: "var(--color-background-success)", color: "var(--color-text-success)", icon: "ti-circle-check" },
    info: { bg: "var(--color-background-info)", color: "var(--color-text-info)", icon: "ti-bulb" },
  }[type] || {};
  return (
    <div style={{ background: cfg.bg, borderRadius: "var(--border-radius-md)", padding: "10px 12px", display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 8 }}>
      <i className={`ti ${cfg.icon}`} style={{ color: cfg.color, fontSize: 15, marginTop: 1, flexShrink: 0 }} aria-hidden="true" />
      <span style={{ fontSize: 13, color: cfg.color, lineHeight: 1.5 }}>{text}</span>
    </div>
  );
}

function CurrencyInput({ label, value, onChange, placeholder = "0,00", icon }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={s.label}>
        {icon && <i className={`ti ${icon}`} style={{ fontSize: 12, marginRight: 4 }} aria-hidden="true" />}
        {label}
      </label>
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <span style={{ position: "absolute", left: 10, fontSize: 12, color: "var(--color-text-secondary)", pointerEvents: "none" }}>R$</span>
        <input
          type="number"
          min="0"
          step="0.01"
          value={value || ""}
          onChange={(e) => onChange(num(e.target.value))}
          placeholder={placeholder}
          style={{ ...s.input, paddingLeft: 30 }}
        />
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", padding: "8px 12px", fontSize: 12 }}>
      <p style={{ fontWeight: 500, marginBottom: 4, color: "var(--color-text-primary)" }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, margin: "2px 0" }}>{p.name}: {brl(p.value)}</p>
      ))}
    </div>
  );
};

export default function App() {
  const [tab, setTab] = useState("painel");
  const [prazo, setPrazo] = useState(12);
  const [meta, setMeta] = useState(0);
  const [income, setIncome] = useState({ rawFilmes: 0, outros: 0 });
  const [expenses, setExpenses] = useState({ aluguel: 0, moto: 0, cartao1: 0, cartao2: 0, feira: 0, lazer: 0, outros: 0 });
  const [nome1, setNome1] = useState("Eu");
  const [nome2, setNome2] = useState("Esposa");

  const setInc = (k) => (v) => setIncome((p) => ({ ...p, [k]: v }));
  const setExp = (k) => (v) => setExpenses((p) => ({ ...p, [k]: v }));

  const totalIncome = income.rawFilmes + income.outros;
  const totalExpenses = useMemo(() => Object.values(expenses).reduce((a, b) => a + b, 0), [expenses]);
  const balance = totalIncome - totalExpenses;
  const savingsRate = pct(balance, totalIncome);
  const suggestedSavings = balance > 0 ? Math.round(balance * 0.7) : 0;
  const emergencyFund = totalExpenses * 6;

  const planData = useMemo(() => {
    return Array.from({ length: prazo }, (_, i) => ({
      mes: MONTH_NAMES[i],
      poupado: Math.round(suggestedSavings * (i + 1)),
      meta: meta > 0 ? Math.round(meta) : undefined,
    }));
  }, [prazo, suggestedSavings, meta]);

  const pieData = useMemo(() =>
    Object.entries(expenses).filter(([, v]) => v > 0).map(([k, v]) => ({ name: EXPENSE_LABELS[k], value: v })),
    [expenses]
  );

  const monthsToMeta = meta > 0 && suggestedSavings > 0 ? Math.ceil(meta / suggestedSavings) : null;
  const monthsToEmergency = suggestedSavings > 0 ? Math.ceil(emergencyFund / suggestedSavings) : null;

  const suggestions = useMemo(() => {
    const s = [];
    if (totalIncome === 0) {
      s.push({ type: "info", text: "Preencha suas receitas e despesas nas abas acima para receber sugestões personalizadas." });
      return s;
    }
    if (balance < 0) s.push({ type: "danger", text: `⚠ Suas despesas superam a renda em ${brl(Math.abs(balance))}. Reduza despesas ou aumente a renda urgente.` });
    else if (balance === 0) s.push({ type: "warning", text: "Seu saldo está zerado. Não sobra nada para guardar." });
    else s.push({ type: "success", text: `Você tem ${brl(balance)} de sobra por mês. Guarde pelo menos ${brl(suggestedSavings)} (70% do saldo).` });
    const cartoes = expenses.cartao1 + expenses.cartao2;
    if (cartoes > totalIncome * 0.3) s.push({ type: "warning", text: `Cartões consomem ${pct(cartoes, totalIncome)}% da renda (${brl(cartoes)}). Tente reduzir parcelamentos.` });
    if (expenses.lazer > totalIncome * 0.15) s.push({ type: "warning", text: `Lazer representa ${pct(expenses.lazer, totalIncome)}% da renda. O ideal é manter abaixo de 10-15%.` });
    if (savingsRate >= 20) s.push({ type: "success", text: `Parabéns! Você poupa ${savingsRate}% da renda — acima da média brasileira.` });
    if (suggestedSavings > 0) {
      if (monthsToEmergency) s.push({ type: "info", text: `Reserva de emergência (6 meses de despesas = ${brl(emergencyFund)}): atingida em ${monthsToEmergency} meses poupando ${brl(suggestedSavings)}/mês.` });
      if (meta > 0 && monthsToMeta) s.push({ type: "info", text: `Sua meta de ${brl(meta)} será atingida em ${monthsToMeta} meses (${(monthsToMeta / 12).toFixed(1)} anos).` });
    }
    return s;
  }, [totalIncome, totalExpenses, balance, expenses, suggestedSavings, meta, savingsRate, emergencyFund, monthsToEmergency, monthsToMeta]);

  const tabs = [
    { id: "painel", label: "Painel", icon: "ti-layout-dashboard" },
    { id: "receitas", label: "Receitas", icon: "ti-trending-up" },
    { id: "despesas", label: "Despesas", icon: "ti-trending-down" },
    { id: "plano", label: "Plano", icon: "ti-target" },
  ];

  const actionPlan = useMemo(() => {
    if (totalIncome === 0) return [];
    const plan = [];
    const months = prazo;
    if (balance < 0) {
      plan.push({ step: 1, icon: "ti-scissors", color: C.coral, title: "Corte despesas desnecessárias", desc: `Reduza lazer (${brl(expenses.lazer)}) e revise cartões (${brl(expenses.cartao1 + expenses.cartao2)}). Meta: equilibrar o orçamento.` });
    }
    if (suggestedSavings > 0) {
      plan.push({ step: plan.length + 1, icon: "ti-piggy-bank", color: C.teal, title: `Guarde ${brl(suggestedSavings)} todo mês`, desc: "Faça uma transferência automática no dia do pagamento. Pague-se primeiro." });
      plan.push({ step: plan.length + 1, icon: "ti-shield", color: C.blue, title: `Reserve de emergência em ${monthsToEmergency || "?"} meses`, desc: `Acumule ${brl(emergencyFund)} (6× despesas mensais). Guarde em conta separada.` });
    }
    if (expenses.cartao1 + expenses.cartao2 > 0) {
      plan.push({ step: plan.length + 1, icon: "ti-credit-card", color: C.amber, title: "Quite os cartões de crédito", desc: "Pague mais que o mínimo sempre. Comece pelo cartão com menor saldo (método bola de neve)." });
    }
    if (meta > 0 && monthsToMeta) {
      plan.push({ step: plan.length + 1, icon: "ti-star", color: C.purple, title: `Atinja sua meta em ${monthsToMeta} meses`, desc: `${brl(meta)} guardados em ${(monthsToMeta / 12).toFixed(1)} anos poupando ${brl(suggestedSavings)}/mês.` });
    }
    plan.push({ step: plan.length + 1, icon: "ti-chart-line", color: C.green, title: "Invista o excedente", desc: `Após a reserva, invista o restante em Tesouro Direto, CDB ou fundos. Até ${brl(suggestedSavings * months)} em ${months} meses.` });
    return plan;
  }, [totalIncome, balance, expenses, suggestedSavings, emergencyFund, monthsToEmergency, meta, monthsToMeta, prazo]);

  return (
    <div style={{ fontFamily: "var(--font-sans)", maxWidth: 680, margin: "0 auto", padding: "0.5rem 0 2rem" }}>
      <h2 className="sr-only">Controle financeiro familiar — RAW FILMES</h2>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", paddingBottom: "1rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <i className="ti ti-movie" style={{ fontSize: 18, color: C.amber }} aria-hidden="true" />
            <span style={{ fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)" }}>RAW FILMES</span>
            <span style={{ fontSize: 11, padding: "2px 8px", background: "var(--color-background-warning)", color: "var(--color-text-warning)", borderRadius: "var(--border-radius-md)" }}>Controle financeiro</span>
          </div>
          <p style={{ fontSize: 12, color: "var(--color-text-tertiary)", margin: "3px 0 0" }}>{nome1} & {nome2} · {new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input value={nome1} onChange={e => setNome1(e.target.value)} placeholder="Seu nome" style={{ ...s.input, width: 90, fontSize: 12 }} />
          <input value={nome2} onChange={e => setNome2(e.target.value)} placeholder="Nome parceira" style={{ ...s.input, width: 100, fontSize: 12 }} />
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: "1.25rem" }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              flex: 1, padding: "8px 4px", borderRadius: "var(--border-radius-md)", border: tab === t.id ? `1.5px solid var(--color-border-info)` : "0.5px solid var(--color-border-tertiary)",
              background: tab === t.id ? "var(--color-background-info)" : "transparent",
              color: tab === t.id ? "var(--color-text-info)" : "var(--color-text-secondary)",
              cursor: "pointer", fontSize: 12, fontWeight: tab === t.id ? 500 : 400, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
            }}
          >
            <i className={`ti ${t.icon}`} style={{ fontSize: 16 }} aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ─── PAINEL ─── */}
      {tab === "painel" && (
        <div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: "1rem" }}>
            <MetricCard label="Renda total" value={brl(totalIncome)} color={C.teal} icon="ti-trending-up" sub={`RAW: ${brl(income.rawFilmes)} + outros: ${brl(income.outros)}`} />
            <MetricCard label="Despesas totais" value={brl(totalExpenses)} color={C.coral} icon="ti-trending-down" sub={`${pct(totalExpenses, totalIncome)}% da renda`} />
            <MetricCard label="Saldo mensal" value={brl(balance)} color={balance >= 0 ? C.teal : C.coral} icon="ti-wallet" sub={balance >= 0 ? "positivo" : "negativo ⚠"} />
            <MetricCard label="Guardar por mês" value={brl(suggestedSavings)} color={C.blue} icon="ti-piggy-bank" sub="sugestão (70% do saldo)" />
          </div>

          {/* Sugestões */}
          <p style={s.sectionTitle}>Diagnóstico</p>
          {suggestions.map((sg, i) => <Alert key={i} type={sg.type} text={sg.text} />)}

          {/* Pie chart */}
          {pieData.length > 0 && (
            <div style={{ ...s.card, marginTop: "1rem" }}>
              <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 1rem", color: "var(--color-text-primary)" }}>Distribuição das despesas</p>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ width: 160, height: 160, flexShrink: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" paddingAngle={2}>
                        {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v) => brl(v)} contentStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ flex: 1 }}>
                  {pieData.map((d, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, fontSize: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                        <span style={{ color: "var(--color-text-secondary)" }}>{d.name}</span>
                      </div>
                      <span style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>{brl(d.value)} <span style={{ color: "var(--color-text-tertiary)", fontWeight: 400 }}>({pct(d.value, totalExpenses)}%)</span></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── RECEITAS ─── */}
      {tab === "receitas" && (
        <div>
          <div style={s.card}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1rem" }}>
              <i className="ti ti-movie" style={{ fontSize: 16, color: C.amber }} aria-hidden="true" />
              <span style={{ fontWeight: 500, fontSize: 14 }}>RAW FILMES</span>
            </div>
            <CurrencyInput label="Receita da empresa (mensal)" value={income.rawFilmes} onChange={setInc("rawFilmes")} icon="ti-building" />
            <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginTop: -8, marginBottom: 12 }}>Inclua todos os projetos, freelas e contratos do mês</div>
          </div>

          <div style={{ ...s.card, marginTop: "1rem" }}>
            <p style={{ fontWeight: 500, fontSize: 14, margin: "0 0 1rem" }}>Outras receitas</p>
            <CurrencyInput label={`Renda de ${nome1}`} value={income.outros} onChange={setInc("outros")} icon="ti-user" />
          </div>

          <div style={{ ...s.metric, marginTop: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Total de receitas</span>
              <div style={{ fontSize: 22, fontWeight: 500, color: C.teal }}>{brl(totalIncome)}</div>
            </div>
            <i className="ti ti-trending-up" style={{ fontSize: 32, color: C.teal, opacity: 0.3 }} aria-hidden="true" />
          </div>
        </div>
      )}

      {/* ─── DESPESAS ─── */}
      {tab === "despesas" && (
        <div>
          <div style={s.card}>
            <p style={{ fontWeight: 500, fontSize: 14, margin: "0 0 1rem" }}>Despesas fixas</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
              <CurrencyInput label="Aluguel" value={expenses.aluguel} onChange={setExp("aluguel")} icon="ti-home" />
              <CurrencyInput label="Parcela da moto" value={expenses.moto} onChange={setExp("moto")} icon="ti-motorbike" />
            </div>
          </div>

          <div style={{ ...s.card, marginTop: "1rem" }}>
            <p style={{ fontWeight: 500, fontSize: 14, margin: "0 0 1rem" }}>Cartões de crédito</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
              <CurrencyInput label="Cartão 1 (fatura)" value={expenses.cartao1} onChange={setExp("cartao1")} icon="ti-credit-card" />
              <CurrencyInput label="Cartão 2 (fatura)" value={expenses.cartao2} onChange={setExp("cartao2")} icon="ti-credit-card" />
            </div>
            {(expenses.cartao1 + expenses.cartao2) > 0 && (
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "8px 10px", marginTop: -4 }}>
                <i className="ti ti-info-circle" style={{ marginRight: 4 }} aria-hidden="true" />
                Total cartões: <strong>{brl(expenses.cartao1 + expenses.cartao2)}</strong> · {pct(expenses.cartao1 + expenses.cartao2, totalIncome)}% da renda
              </div>
            )}
          </div>

          <div style={{ ...s.card, marginTop: "1rem" }}>
            <p style={{ fontWeight: 500, fontSize: 14, margin: "0 0 1rem" }}>Despesas variáveis</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
              <CurrencyInput label="Feira / mercado" value={expenses.feira} onChange={setExp("feira")} icon="ti-shopping-cart" />
              <CurrencyInput label="Lazer" value={expenses.lazer} onChange={setExp("lazer")} icon="ti-confetti" />
              <CurrencyInput label="Outras despesas" value={expenses.outros} onChange={setExp("outros")} icon="ti-dots" />
            </div>
          </div>

          <div style={{ ...s.metric, marginTop: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Total de despesas</span>
              <div style={{ fontSize: 22, fontWeight: 500, color: totalExpenses > totalIncome ? C.coral : "var(--color-text-primary)" }}>{brl(totalExpenses)}</div>
              {totalIncome > 0 && <div style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{pct(totalExpenses, totalIncome)}% da renda</div>}
            </div>
            <i className="ti ti-trending-down" style={{ fontSize: 32, color: C.coral, opacity: 0.3 }} aria-hidden="true" />
          </div>
        </div>
      )}

      {/* ─── PLANO ─── */}
      {tab === "plano" && (
        <div>
          {/* Prazo selector */}
          <div style={{ display: "flex", gap: 8, marginBottom: "1rem" }}>
            {[6, 12, 24].map((p) => (
              <button key={p} onClick={() => setPrazo(p)} style={{
                flex: 1, padding: "10px", borderRadius: "var(--border-radius-md)",
                border: prazo === p ? `1.5px solid var(--color-border-info)` : "0.5px solid var(--color-border-tertiary)",
                background: prazo === p ? "var(--color-background-info)" : "transparent",
                color: prazo === p ? "var(--color-text-info)" : "var(--color-text-secondary)",
                cursor: "pointer", fontWeight: prazo === p ? 500 : 400, fontSize: 13,
              }}>
                {p === 6 ? "6 meses" : p === 12 ? "1 ano" : "2 anos"}
              </button>
            ))}
          </div>

          {/* Meta */}
          <div style={{ ...s.card, marginBottom: "1rem" }}>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-end" }}>
              <div style={{ flex: 1 }}>
                <CurrencyInput label="Sua meta financeira (opcional)" value={meta} onChange={setMeta} icon="ti-star" />
              </div>
              <div style={{ marginBottom: 12, fontSize: 12, color: "var(--color-text-secondary)", flexShrink: 0 }}>
                {meta > 0 && suggestedSavings > 0 && (
                  <span style={{ color: C.purple }}>
                    <i className="ti ti-clock" style={{ marginRight: 3 }} aria-hidden="true" />
                    {monthsToMeta} meses
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Resumo do plano */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: "1rem" }}>
            <MetricCard label="Guardar/mês" value={brl(suggestedSavings)} color={C.teal} icon="ti-piggy-bank" />
            <MetricCard label={`Em ${prazo} meses`} value={brl(suggestedSavings * prazo)} color={C.blue} icon="ti-coin" />
            <MetricCard label="Reserva emergência" value={brl(emergencyFund)} color={C.amber} icon="ti-shield" sub={monthsToEmergency ? `${monthsToEmergency} meses` : "—"} />
          </div>

          {/* Gráfico de projeção */}
          {suggestedSavings > 0 ? (
            <div style={s.card}>
              <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 1rem", color: "var(--color-text-primary)" }}>Projeção de poupança acumulada</p>
              <div style={{ width: "100%", height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={planData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-tertiary)" />
                    <XAxis dataKey="mes" tick={{ fontSize: 10, fill: "var(--color-text-tertiary)" }} interval={prazo === 6 ? 0 : prazo === 12 ? 1 : 3} />
                    <YAxis tick={{ fontSize: 10, fill: "var(--color-text-tertiary)" }} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="poupado" name="Poupado" stroke={C.teal} fill={C.teal} fillOpacity={0.15} strokeWidth={2} />
                    {meta > 0 && <Area type="monotone" dataKey="meta" name="Meta" stroke={C.purple} fill="none" strokeDasharray="5 3" strokeWidth={1.5} />}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 11, color: "var(--color-text-secondary)" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: C.teal }} />Poupança acumulada</span>
                {meta > 0 && <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 10, height: 2, background: C.purple }} />Meta</span>}
              </div>
            </div>
          ) : (
            <Alert type="warning" text="Preencha receitas e despesas para ver a projeção do plano." />
          )}

          {/* Plano de ação */}
          {actionPlan.length > 0 && (
            <div style={{ ...s.card, marginTop: "1rem" }}>
              <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 1rem", color: "var(--color-text-primary)" }}>Plano de ação — {prazo === 6 ? "6 meses" : prazo === 12 ? "1 ano" : "2 anos"}</p>
              {actionPlan.map((item) => (
                <div key={item.step} style={{ display: "flex", gap: 12, marginBottom: 14, paddingBottom: 14, borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--color-background-secondary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <i className={`ti ${item.icon}`} style={{ fontSize: 15, color: item.color }} aria-hidden="true" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 2 }}>
                      <span style={{ fontSize: 10, color: "var(--color-text-tertiary)", marginRight: 6 }}>#{item.step}</span>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.5 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
