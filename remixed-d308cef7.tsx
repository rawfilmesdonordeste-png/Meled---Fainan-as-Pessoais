import { useState, useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const ios = {
  bg: "#F2F2F7", card: "#FFFFFF", sep: "rgba(60,60,67,0.12)",
  blue: "#007AFF", green: "#34C759", red: "#FF3B30", orange: "#FF9500",
  purple: "#AF52DE", teal: "#32ADE6", yellow: "#FFCC00", indigo: "#5856D6",
  textPrimary: "#000000", textSecondary: "rgba(60,60,67,0.6)", textTertiary: "rgba(60,60,67,0.36)",
  fill1: "rgba(120,120,128,0.2)",
};
const PIE_COLORS = [ios.blue, ios.orange, ios.purple, ios.teal, ios.green, ios.red, ios.yellow, ios.indigo];
const MONTH_NAMES = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez","M13","M14","M15","M16","M17","M18","M19","M20","M21","M22","M23","M24"];
const BANK_ICONS = { nubank: "💜", itau: "🟠", bradesco: "🔴", bb: "🟡", caixa: "🔵", inter: "🟠", c6: "⚫", picpay: "🟢", sicoob: "🟢", outro: "🏦" };
const EXPENSE_CATS = [
  { label: "Moradia", icon: "🏠" }, { label: "Transporte", icon: "🚗" }, { label: "Alimentação", icon: "🛒" },
  { label: "Saúde", icon: "💊" }, { label: "Educação", icon: "📚" }, { label: "Lazer", icon: "🎉" },
  { label: "Assinaturas", icon: "📱" }, { label: "Cartão", icon: "💳" }, { label: "Parcela", icon: "🏍️" }, { label: "Outros", icon: "📦" },
];
const INCOME_CATS = [
  { label: "Salário", icon: "💼" }, { label: "Freela", icon: "🎬" }, { label: "Aluguel recebido", icon: "🏘️" },
  { label: "Investimentos", icon: "📈" }, { label: "Pensão", icon: "👨‍👩‍👧" }, { label: "Outros", icon: "💰" },
];

const brl = v => "R$\u00a0" + Math.round(v).toLocaleString("pt-BR");
const pct = (v, t) => t > 0 ? Math.round(v / t * 100) : 0;
const num = v => parseFloat(v) || 0;
let _id = 1;
const uid = () => String(_id++);

/* ── Primitives ── */
const Card = ({ children, style }) => (
  <div style={{ background: ios.card, borderRadius: 16, overflow: "hidden", ...style }}>{children}</div>
);
const SectionHeader = ({ title, action, onAction }) => (
  <div style={{ padding: "18px 16px 6px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
    <span style={{ fontSize: 13, fontWeight: 600, color: ios.textSecondary, textTransform: "uppercase", letterSpacing: "0.04em" }}>{title}</span>
    {action && <span onClick={onAction} style={{ fontSize: 14, color: ios.blue, cursor: "pointer", fontWeight: 500 }}>{action}</span>}
  </div>
);
const Pill = ({ label, active, onPress }) => (
  <button onClick={onPress} style={{ padding: "7px 18px", borderRadius: 20, border: "none", background: active ? ios.blue : ios.fill1, color: active ? "#fff" : ios.textSecondary, fontSize: 15, fontWeight: active ? 600 : 400, cursor: "pointer" }}>
    {label}
  </button>
);
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "rgba(255,255,255,0.96)", border: `0.5px solid ${ios.sep}`, borderRadius: 12, padding: "8px 14px", fontSize: 13, boxShadow: "0 4px 20px rgba(0,0,0,0.12)" }}>
      <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color, margin: "2px 0" }}>{p.name}: {brl(p.value)}</p>)}
    </div>
  );
};
function BannerAlert({ type, text }) {
  const cfg = { danger: [ios.red, "🚨"], warning: [ios.orange, "⚠️"], success: [ios.green, "✅"], info: [ios.blue, "💡"] }[type] || [ios.blue, "ℹ️"];
  return (
    <div style={{ margin: "0 16px 10px", background: cfg[0] + "18", borderRadius: 12, padding: "10px 14px", display: "flex", gap: 10, alignItems: "flex-start" }}>
      <span style={{ fontSize: 16, flexShrink: 0 }}>{cfg[1]}</span>
      <span style={{ fontSize: 14, color: ios.textPrimary, lineHeight: 1.5 }}>{text}</span>
    </div>
  );
}

/* ── Modal Sheet ── */
function Sheet({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 999, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)" }} />
      <div style={{ position: "relative", background: ios.bg, borderRadius: "20px 20px 0 0", padding: "0 0 40px", maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px 12px", borderBottom: `0.5px solid ${ios.sep}` }}>
          <span style={{ fontSize: 17, fontWeight: 600, color: ios.textPrimary }}>{title}</span>
          <button onClick={onClose} style={{ border: "none", background: ios.fill1, borderRadius: 50, width: 28, height: 28, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: ios.textSecondary }}>✕</button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

function FieldRow({ label, children, last }) {
  return (
    <div style={{ padding: "12px 16px", borderBottom: last ? "none" : `0.5px solid ${ios.sep}`, display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ fontSize: 15, color: ios.textSecondary, width: 100, flexShrink: 0 }}>{label}</span>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
}
const FInput = ({ value, onChange, placeholder, type = "text" }) => (
  <input type={type} value={value} onChange={e => onChange(type === "number" ? num(e.target.value) : e.target.value)} placeholder={placeholder}
    style={{ border: "none", outline: "none", background: "transparent", fontSize: 15, color: ios.textPrimary, width: "100%", textAlign: "right", fontFamily: "inherit" }} />
);
const FSelect = ({ value, onChange, options }) => (
  <select value={value} onChange={e => onChange(e.target.value)}
    style={{ border: "none", outline: "none", background: "transparent", fontSize: 15, color: ios.blue, textAlign: "right", fontFamily: "inherit", cursor: "pointer", width: "100%" }}>
    {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
  </select>
);

/* ── Tabs ── */
const TABS = [
  { id: "painel", label: "Início", icon: "🏠" },
  { id: "receitas", label: "Receitas", icon: "📈" },
  { id: "despesas", label: "Despesas", icon: "📉" },
  { id: "contas", label: "Contas", icon: "🏦" },
  { id: "plano", label: "Plano", icon: "🎯" },
];

export default function App() {
  const [tab, setTab] = useState("painel");
  const [prazo, setPrazo] = useState(12);
  const [meta, setMeta] = useState(0);

  // Receitas dinâmicas
  const [incomes, setIncomes] = useState([
    { id: uid(), label: "RAW Filmes", cat: "Freela", icon: "🎬", value: 0 },
  ]);
  // Despesas dinâmicas
  const [expenses, setExpenses] = useState([
    { id: uid(), label: "Aluguel", cat: "Moradia", icon: "🏠", value: 0 },
    { id: uid(), label: "Parcela da moto", cat: "Parcela", icon: "🏍️", value: 0 },
    { id: uid(), label: "Cartão 1", cat: "Cartão", icon: "💳", value: 0 },
    { id: uid(), label: "Feira / mercado", cat: "Alimentação", icon: "🛒", value: 0 },
  ]);
  // Contas bancárias
  const [banks, setBanks] = useState([]);

  // Modals
  const [incomeModal, setIncomeModal] = useState(false);
  const [expenseModal, setExpenseModal] = useState(false);
  const [bankModal, setBankModal] = useState(false);
  const [editIncome, setEditIncome] = useState(null);
  const [editExpense, setEditExpense] = useState(null);
  const [editBank, setEditBank] = useState(null);

  // Draft states
  const [draftIncome, setDraftIncome] = useState({ label: "", cat: "Salário", icon: "💼", value: 0 });
  const [draftExpense, setDraftExpense] = useState({ label: "", cat: "Outros", icon: "📦", value: 0 });
  const [draftBank, setDraftBank] = useState({ label: "", bank: "outro", saldo: 0 });

  const di = k => v => setDraftIncome(p => ({ ...p, [k]: v }));
  const de = k => v => setDraftExpense(p => ({ ...p, [k]: v }));
  const db = k => v => setDraftBank(p => ({ ...p, [k]: v }));

  const openAddIncome = () => { setEditIncome(null); setDraftIncome({ label: "", cat: "Salário", icon: "💼", value: 0 }); setIncomeModal(true); };
  const openEditIncome = (item) => { setEditIncome(item.id); setDraftIncome({ ...item }); setIncomeModal(true); };
  const saveIncome = () => {
    if (!draftIncome.label) return;
    if (editIncome) setIncomes(p => p.map(x => x.id === editIncome ? { ...draftIncome, id: editIncome } : x));
    else setIncomes(p => [...p, { ...draftIncome, id: uid() }]);
    setIncomeModal(false);
  };
  const deleteIncome = (id) => setIncomes(p => p.filter(x => x.id !== id));

  const openAddExpense = () => { setEditExpense(null); setDraftExpense({ label: "", cat: "Outros", icon: "📦", value: 0 }); setExpenseModal(true); };
  const openEditExpense = (item) => { setEditExpense(item.id); setDraftExpense({ ...item }); setExpenseModal(true); };
  const saveExpense = () => {
    if (!draftExpense.label) return;
    if (editExpense) setExpenses(p => p.map(x => x.id === editExpense ? { ...draftExpense, id: editExpense } : x));
    else setExpenses(p => [...p, { ...draftExpense, id: uid() }]);
    setExpenseModal(false);
  };
  const deleteExpense = (id) => setExpenses(p => p.filter(x => x.id !== id));

  const openAddBank = () => { setEditBank(null); setDraftBank({ label: "", bank: "outro", saldo: 0 }); setBankModal(true); };
  const openEditBank = (item) => { setEditBank(item.id); setDraftBank({ ...item }); setBankModal(true); };
  const saveBank = () => {
    if (!draftBank.label) return;
    if (editBank) setBanks(p => p.map(x => x.id === editBank ? { ...draftBank, id: editBank } : x));
    else setBanks(p => [...p, { ...draftBank, id: uid() }]);
    setBankModal(false);
  };
  const deleteBank = (id) => setBanks(p => p.filter(x => x.id !== id));

  // Calculations
  const totalIncome = useMemo(() => incomes.reduce((a, b) => a + b.value, 0), [incomes]);
  const totalExpenses = useMemo(() => expenses.reduce((a, b) => a + b.value, 0), [expenses]);
  const totalSaldo = useMemo(() => banks.reduce((a, b) => a + b.saldo, 0), [banks]);
  const balance = totalIncome - totalExpenses;
  const savingsRate = pct(balance, totalIncome);
  const suggestedSavings = balance > 0 ? Math.round(balance * 0.7) : 0;
  const emergencyFund = totalExpenses * 6;
  const monthsToMeta = meta > 0 && suggestedSavings > 0 ? Math.ceil(meta / suggestedSavings) : null;
  const monthsToEmergency = suggestedSavings > 0 ? Math.ceil(emergencyFund / suggestedSavings) : null;

  const planData = useMemo(() => Array.from({ length: prazo }, (_, i) => ({
    mes: MONTH_NAMES[i],
    poupado: Math.round(suggestedSavings * (i + 1)),
    meta: meta > 0 ? Math.round(meta) : undefined,
  })), [prazo, suggestedSavings, meta]);

  const pieData = useMemo(() => expenses.filter(e => e.value > 0).map(e => ({ name: e.label, value: e.value })), [expenses]);

  const suggestions = useMemo(() => {
    if (totalIncome === 0) return [{ type: "info", text: "Adicione suas receitas e despesas para ver o diagnóstico." }];
    const s = [];
    if (balance < 0) s.push({ type: "danger", text: `Despesas superam a renda em ${brl(Math.abs(balance))}. Reduza gastos.` });
    else if (balance === 0) s.push({ type: "warning", text: "Saldo zerado. Não sobra nada para guardar." });
    else s.push({ type: "success", text: `Você tem ${brl(balance)} de sobra. Guarde ${brl(suggestedSavings)}/mês (70%).` });
    if (savingsRate >= 20) s.push({ type: "success", text: `Você poupa ${savingsRate}% da renda — acima da média. Parabéns!` });
    if (suggestedSavings > 0 && monthsToEmergency) s.push({ type: "info", text: `Reserva de emergência (${brl(emergencyFund)}) em ${monthsToEmergency} meses.` });
    if (meta > 0 && monthsToMeta) s.push({ type: "info", text: `Meta de ${brl(meta)} em ${monthsToMeta} meses.` });
    return s;
  }, [totalIncome, balance, savingsRate, suggestedSavings, emergencyFund, monthsToEmergency, meta, monthsToMeta]);

  const balColor = balance > 0 ? ios.green : balance < 0 ? ios.red : ios.textSecondary;

  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif", background: ios.bg, minHeight: "100vh", maxWidth: 430, margin: "0 auto", paddingBottom: 95 }}>
      <div style={{ height: 14 }} />

      {/* Header */}
      <div style={{ padding: "8px 20px 0" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: ios.blue, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 2 }}>Meled</div>
        <h1 style={{ fontSize: 34, fontWeight: 700, color: ios.textPrimary, margin: 0, letterSpacing: "-0.5px", lineHeight: 1.1 }}>
          {({ painel: "Início", receitas: "Receitas", despesas: "Despesas", contas: "Contas", plano: "Plano" })[tab]}
        </h1>
        <div style={{ fontSize: 13, color: ios.textTertiary, marginTop: 2 }}>finanças pessoais</div>
      </div>

      <div style={{ height: 20 }} />

      {/* ══ PAINEL ══ */}
      {tab === "painel" && (
        <div>
          <div style={{ margin: "0 16px 20px", background: "linear-gradient(135deg, #1C1C1E 0%, #2C2C2E 100%)", borderRadius: 20, padding: "24px 20px", boxShadow: "0 8px 32px rgba(0,0,0,0.18)" }}>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>Saldo mensal</div>
            <div style={{ fontSize: 42, fontWeight: 700, color: balColor, letterSpacing: "-1px" }}>{brl(balance)}</div>
            <div style={{ height: 1, background: "rgba(255,255,255,0.1)", margin: "16px 0" }} />
            <div style={{ display: "flex" }}>
              <div style={{ flex: 1, borderRight: "0.5px solid rgba(255,255,255,0.1)", paddingRight: 16 }}>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginBottom: 4 }}>Receitas</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: ios.green }}>{brl(totalIncome)}</div>
              </div>
              <div style={{ flex: 1, paddingLeft: 16 }}>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginBottom: 4 }}>Despesas</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: ios.red }}>{brl(totalExpenses)}</div>
              </div>
            </div>
            {banks.length > 0 && (
              <>
                <div style={{ height: 1, background: "rgba(255,255,255,0.1)", margin: "14px 0" }} />
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginBottom: 4 }}>Saldo em contas</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: "rgba(255,255,255,0.9)" }}>{brl(totalSaldo)}</div>
              </>
            )}
          </div>

          <Card style={{ margin: "0 16px 20px" }}>
            <div style={{ padding: "12px 16px", borderBottom: `0.5px solid ${ios.sep}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: ios.green + "28", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>💰</div>
                <div><div style={{ fontSize: 15 }}>Guardar por mês</div><div style={{ fontSize: 12, color: ios.textSecondary }}>70% do saldo</div></div>
              </div>
              <span style={{ fontSize: 17, color: ios.green, fontWeight: 600 }}>{brl(suggestedSavings)}</span>
            </div>
            <div style={{ padding: "12px 16px", borderBottom: `0.5px solid ${ios.sep}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: ios.blue + "28", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>📊</div>
                <div><div style={{ fontSize: 15 }}>Taxa de poupança</div><div style={{ fontSize: 12, color: ios.textSecondary }}>{savingsRate >= 20 ? "🎉 Acima da média!" : "Meta: ≥ 20%"}</div></div>
              </div>
              <span style={{ fontSize: 17, fontWeight: 600 }}>{savingsRate}%</span>
            </div>
            <div style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: ios.purple + "28", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🛡️</div>
                <div><div style={{ fontSize: 15 }}>Reserva emergência</div><div style={{ fontSize: 12, color: ios.textSecondary }}>{monthsToEmergency ? `${monthsToEmergency} meses para atingir` : "6× despesas"}</div></div>
              </div>
              <span style={{ fontSize: 17, fontWeight: 600 }}>{brl(emergencyFund)}</span>
            </div>
          </Card>

          <SectionHeader title="Diagnóstico" />
          <div style={{ marginBottom: 8 }}>{suggestions.map((sg, i) => <BannerAlert key={i} type={sg.type} text={sg.text} />)}</div>

          {pieData.length > 0 && (
            <>
              <SectionHeader title="Despesas por categoria" />
              <Card style={{ margin: "0 16px 24px" }}>
                <div style={{ display: "flex", alignItems: "center", padding: "14px 16px 8px" }}>
                  <div style={{ width: 140, height: 140, flexShrink: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={66} dataKey="value" paddingAngle={2}>
                          {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={v => brl(v)} contentStyle={{ fontSize: 12, borderRadius: 10 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ flex: 1 }}>
                    {pieData.map((d, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7, fontSize: 13 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                          <span style={{ width: 10, height: 10, borderRadius: 3, background: PIE_COLORS[i % PIE_COLORS.length], display: "block" }} />
                          <span style={{ color: ios.textSecondary }}>{d.name}</span>
                        </div>
                        <span style={{ fontWeight: 600 }}>{pct(d.value, totalExpenses)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>
      )}

      {/* ══ RECEITAS ══ */}
      {tab === "receitas" && (
        <div>
          <div style={{ margin: "0 16px 20px", background: ios.green + "18", borderRadius: 16, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 13, color: ios.green, fontWeight: 600, marginBottom: 4 }}>Total de receitas</div>
              <div style={{ fontSize: 34, fontWeight: 700, color: ios.green, letterSpacing: "-0.5px" }}>{brl(totalIncome)}</div>
            </div>
            <span style={{ fontSize: 40 }}>📈</span>
          </div>

          <SectionHeader title="Fontes de renda" action="+ Adicionar" onAction={openAddIncome} />
          <Card style={{ margin: "0 16px 24px" }}>
            {incomes.length === 0 && (
              <div style={{ padding: "24px", textAlign: "center", color: ios.textTertiary, fontSize: 14 }}>Nenhuma fonte de renda.<br />Toque em "+ Adicionar".</div>
            )}
            {incomes.map((item, i) => (
              <div key={item.id} onClick={() => openEditIncome(item)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: i < incomes.length - 1 ? `0.5px solid ${ios.sep}` : "none", cursor: "pointer" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: ios.green + "25", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, color: ios.textPrimary }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: ios.textSecondary }}>{item.cat} · {pct(item.value, totalIncome)}% do total</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 16, fontWeight: 600, color: ios.green }}>{brl(item.value)}</span>
                  <svg width="8" height="13" viewBox="0 0 8 13" fill="none"><path d="M1 1l6 5.5L1 12" stroke={ios.textTertiary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* ══ DESPESAS ══ */}
      {tab === "despesas" && (
        <div>
          <div style={{ margin: "0 16px 20px", background: ios.red + "15", borderRadius: 16, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 13, color: ios.red, fontWeight: 600, marginBottom: 4 }}>Total de despesas</div>
              <div style={{ fontSize: 34, fontWeight: 700, color: ios.red, letterSpacing: "-0.5px" }}>{brl(totalExpenses)}</div>
              {totalIncome > 0 && <div style={{ fontSize: 13, color: ios.textSecondary, marginTop: 2 }}>{pct(totalExpenses, totalIncome)}% da renda</div>}
            </div>
            <span style={{ fontSize: 40 }}>📉</span>
          </div>

          <SectionHeader title="Minhas despesas" action="+ Adicionar" onAction={openAddExpense} />
          <Card style={{ margin: "0 16px 24px" }}>
            {expenses.length === 0 && (
              <div style={{ padding: "24px", textAlign: "center", color: ios.textTertiary, fontSize: 14 }}>Nenhuma despesa.<br />Toque em "+ Adicionar".</div>
            )}
            {expenses.map((item, i) => (
              <div key={item.id} onClick={() => openEditExpense(item)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: i < expenses.length - 1 ? `0.5px solid ${ios.sep}` : "none", cursor: "pointer" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: ios.red + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, color: ios.textPrimary }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: ios.textSecondary }}>{item.cat} · {pct(item.value, totalExpenses)}% das despesas</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 16, fontWeight: 600, color: ios.red }}>{brl(item.value)}</span>
                  <svg width="8" height="13" viewBox="0 0 8 13" fill="none"><path d="M1 1l6 5.5L1 12" stroke={ios.textTertiary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* ══ CONTAS ══ */}
      {tab === "contas" && (
        <div>
          <div style={{ margin: "0 16px 20px", background: ios.indigo + "18", borderRadius: 16, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 13, color: ios.indigo, fontWeight: 600, marginBottom: 4 }}>Saldo total</div>
              <div style={{ fontSize: 34, fontWeight: 700, color: ios.indigo, letterSpacing: "-0.5px" }}>{brl(totalSaldo)}</div>
              <div style={{ fontSize: 13, color: ios.textSecondary, marginTop: 2 }}>{banks.length} conta{banks.length !== 1 ? "s" : ""} cadastrada{banks.length !== 1 ? "s" : ""}</div>
            </div>
            <span style={{ fontSize: 40 }}>🏦</span>
          </div>

          <SectionHeader title="Contas bancárias" action="+ Adicionar" onAction={openAddBank} />
          <Card style={{ margin: "0 16px 24px" }}>
            {banks.length === 0 && (
              <div style={{ padding: "32px 24px", textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🏦</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Nenhuma conta</div>
                <div style={{ fontSize: 14, color: ios.textSecondary, marginBottom: 16 }}>Adicione suas contas para acompanhar seu patrimônio.</div>
                <button onClick={openAddBank} style={{ background: ios.blue, color: "#fff", border: "none", borderRadius: 12, padding: "12px 24px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Adicionar conta</button>
              </div>
            )}
            {banks.map((item, i) => (
              <div key={item.id} onClick={() => openEditBank(item)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderBottom: i < banks.length - 1 ? `0.5px solid ${ios.sep}` : "none", cursor: "pointer" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: ios.indigo + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{BANK_ICONS[item.bank] || "🏦"}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, color: ios.textPrimary, fontWeight: 500 }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: ios.textSecondary, textTransform: "capitalize" }}>{item.bank}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 17, fontWeight: 600, color: item.saldo >= 0 ? ios.textPrimary : ios.red }}>{brl(item.saldo)}</span>
                  <svg width="8" height="13" viewBox="0 0 8 13" fill="none"><path d="M1 1l6 5.5L1 12" stroke={ios.textTertiary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* ══ PLANO ══ */}
      {tab === "plano" && (
        <div>
          <div style={{ padding: "0 16px", display: "flex", gap: 8, marginBottom: 20 }}>
            {[6, 12, 24].map(p => <Pill key={p} label={p === 6 ? "6 meses" : p === 12 ? "1 ano" : "2 anos"} active={prazo === p} onPress={() => setPrazo(p)} />)}
          </div>

          <SectionHeader title="Meta financeira" sub={monthsToMeta ? `${monthsToMeta} meses` : ""} />
          <Card style={{ margin: "0 16px 20px" }}>
            <div style={{ padding: "12px 16px" }}>
              <div style={{ fontSize: 13, color: ios.textSecondary, marginBottom: 4 }}>🌟  Valor da meta (opcional)</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 17, color: ios.textTertiary }}>R$</span>
                <input type="number" min="0" value={meta || ""} onChange={e => setMeta(num(e.target.value))} placeholder="0,00"
                  style={{ border: "none", outline: "none", background: "transparent", fontSize: 17, color: ios.textPrimary, width: "100%", fontFamily: "inherit" }} />
              </div>
            </div>
          </Card>

          <Card style={{ margin: "0 16px 20px", padding: "20px 16px" }}>
            <div style={{ display: "flex" }}>
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: ios.green }}>{brl(suggestedSavings)}</div>
                <div style={{ fontSize: 13, color: ios.textSecondary, marginTop: 3 }}>Guardar/mês</div>
              </div>
              <div style={{ width: "0.5px", background: ios.sep }} />
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: ios.blue }}>{brl(suggestedSavings * prazo)}</div>
                <div style={{ fontSize: 13, color: ios.textSecondary, marginTop: 3 }}>Em {prazo} meses</div>
              </div>
            </div>
          </Card>

          {suggestedSavings > 0 ? (
            <>
              <SectionHeader title="Projeção acumulada" />
              <Card style={{ margin: "0 16px 20px", padding: "16px 4px 8px" }}>
                <div style={{ height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={planData} margin={{ top: 5, right: 16, bottom: 0, left: 0 }}>
                      <defs>
                        <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={ios.green} stopOpacity={0.3} />
                          <stop offset="100%" stopColor={ios.green} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={ios.sep} vertical={false} />
                      <XAxis dataKey="mes" tick={{ fontSize: 10, fill: ios.textTertiary }} axisLine={false} tickLine={false} interval={prazo === 6 ? 0 : prazo === 12 ? 1 : 3} />
                      <YAxis tick={{ fontSize: 10, fill: ios.textTertiary }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="poupado" name="Poupado" stroke={ios.green} fill="url(#gr)" strokeWidth={2.5} dot={false} />
                      {meta > 0 && <Area type="monotone" dataKey="meta" name="Meta" stroke={ios.purple} fill="none" strokeDasharray="5 4" strokeWidth={2} dot={false} />}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </>
          ) : (
            <div style={{ margin: "0 16px 20px" }}><BannerAlert type="warning" text="Preencha receitas e despesas para ver a projeção." /></div>
          )}

          <SectionHeader title="Plano de ação" />
          <Card style={{ margin: "0 16px 24px" }}>
            {[
              balance < 0 && { icon: "✂️", color: ios.red, bg: ios.red + "22", title: "Corte despesas", desc: "Reduza gastos variáveis. Meta: equilibrar o orçamento." },
              suggestedSavings > 0 && { icon: "🐷", color: ios.green, bg: ios.green + "22", title: `Guarde ${brl(suggestedSavings)}/mês`, desc: "Transfira logo no dia do pagamento." },
              { icon: "🛡️", color: ios.blue, bg: ios.blue + "22", title: `Reserva em ${monthsToEmergency || "?"} meses`, desc: `Acumule ${brl(emergencyFund)} em conta separada.` },
              meta > 0 && monthsToMeta && { icon: "🌟", color: ios.purple, bg: ios.purple + "22", title: `Meta em ${monthsToMeta} meses`, desc: `${brl(meta)} em ${(monthsToMeta / 12).toFixed(1)} anos.` },
              suggestedSavings > 0 && { icon: "📈", color: ios.teal, bg: ios.teal + "22", title: "Invista o excedente", desc: "Tesouro Direto, CDB ou fundos após a reserva." },
            ].filter(Boolean).map((item, i, arr) => (
              <div key={i} style={{ display: "flex", gap: 14, padding: "14px 16px", borderBottom: i < arr.length - 1 ? `0.5px solid ${ios.sep}` : "none" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: item.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 18 }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: ios.textPrimary, marginBottom: 2 }}>{item.title}</div>
                  <div style={{ fontSize: 13, color: ios.textSecondary, lineHeight: 1.5 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* ── Tab Bar ── */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: "rgba(249,249,249,0.94)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderTop: `0.5px solid ${ios.sep}`, display: "flex", zIndex: 100, paddingBottom: 20, paddingTop: 8 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, border: "none", background: "transparent", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "4px 0" }}>
            <span style={{ fontSize: 22, filter: tab === t.id ? "none" : "grayscale(1) opacity(0.45)" }}>{t.icon}</span>
            <span style={{ fontSize: 10, fontWeight: tab === t.id ? 600 : 400, color: tab === t.id ? ios.blue : ios.textTertiary }}>{t.label}</span>
          </button>
        ))}
      </div>

      {/* ══ MODAL — Receita ══ */}
      <Sheet open={incomeModal} onClose={() => setIncomeModal(false)} title={editIncome ? "Editar fonte de renda" : "Nova fonte de renda"}>
        <div style={{ height: 12 }} />
        <SectionHeader title="Informações" />
        <Card style={{ margin: "0 16px 16px" }}>
          <FieldRow label="Nome">
            <FInput value={draftIncome.label} onChange={di("label")} placeholder="Ex: Salário, Freela…" />
          </FieldRow>
          <FieldRow label="Categoria">
            <FSelect value={draftIncome.cat} onChange={v => { di("cat")(v); di("icon")(INCOME_CATS.find(c => c.label === v)?.icon || "💰"); }}
              options={INCOME_CATS.map(c => ({ value: c.label, label: `${c.icon} ${c.label}` }))} />
          </FieldRow>
          <FieldRow label="Valor mensal" last>
            <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>
              <span style={{ fontSize: 15, color: ios.textTertiary }}>R$</span>
              <FInput value={draftIncome.value} onChange={di("value")} placeholder="0,00" type="number" />
            </div>
          </FieldRow>
        </Card>
        {editIncome && (
          <>
            <SectionHeader title="Zona de perigo" />
            <Card style={{ margin: "0 16px 16px" }}>
              <div onClick={() => { deleteIncome(editIncome); setIncomeModal(false); }} style={{ padding: "14px 16px", textAlign: "center", color: ios.red, fontSize: 16, cursor: "pointer" }}>Excluir fonte de renda</div>
            </Card>
          </>
        )}
        <div style={{ padding: "0 16px 16px" }}>
          <button onClick={saveIncome} style={{ width: "100%", background: ios.blue, color: "#fff", border: "none", borderRadius: 14, padding: "15px", fontSize: 17, fontWeight: 600, cursor: "pointer" }}>
            {editIncome ? "Salvar alterações" : "Adicionar"}
          </button>
        </div>
      </Sheet>

      {/* ══ MODAL — Despesa ══ */}
      <Sheet open={expenseModal} onClose={() => setExpenseModal(false)} title={editExpense ? "Editar despesa" : "Nova despesa"}>
        <div style={{ height: 12 }} />
        <SectionHeader title="Informações" />
        <Card style={{ margin: "0 16px 16px" }}>
          <FieldRow label="Nome">
            <FInput value={draftExpense.label} onChange={de("label")} placeholder="Ex: Aluguel, Netflix…" />
          </FieldRow>
          <FieldRow label="Categoria">
            <FSelect value={draftExpense.cat} onChange={v => { de("cat")(v); de("icon")(EXPENSE_CATS.find(c => c.label === v)?.icon || "📦"); }}
              options={EXPENSE_CATS.map(c => ({ value: c.label, label: `${c.icon} ${c.label}` }))} />
          </FieldRow>
          <FieldRow label="Valor mensal" last>
            <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>
              <span style={{ fontSize: 15, color: ios.textTertiary }}>R$</span>
              <FInput value={draftExpense.value} onChange={de("value")} placeholder="0,00" type="number" />
            </div>
          </FieldRow>
        </Card>
        {editExpense && (
          <>
            <SectionHeader title="Zona de perigo" />
            <Card style={{ margin: "0 16px 16px" }}>
              <div onClick={() => { deleteExpense(editExpense); setExpenseModal(false); }} style={{ padding: "14px 16px", textAlign: "center", color: ios.red, fontSize: 16, cursor: "pointer" }}>Excluir despesa</div>
            </Card>
          </>
        )}
        <div style={{ padding: "0 16px 16px" }}>
          <button onClick={saveExpense} style={{ width: "100%", background: ios.blue, color: "#fff", border: "none", borderRadius: 14, padding: "15px", fontSize: 17, fontWeight: 600, cursor: "pointer" }}>
            {editExpense ? "Salvar alterações" : "Adicionar"}
          </button>
        </div>
      </Sheet>

      {/* ══ MODAL — Conta bancária ══ */}
      <Sheet open={bankModal} onClose={() => setBankModal(false)} title={editBank ? "Editar conta" : "Nova conta bancária"}>
        <div style={{ height: 12 }} />
        <SectionHeader title="Informações" />
        <Card style={{ margin: "0 16px 16px" }}>
          <FieldRow label="Apelido">
            <FInput value={draftBank.label} onChange={db("label")} placeholder="Ex: Nubank principal" />
          </FieldRow>
          <FieldRow label="Banco">
            <FSelect value={draftBank.bank} onChange={db("bank")}
              options={Object.entries(BANK_ICONS).map(([k, v]) => ({ value: k, label: `${v} ${k.charAt(0).toUpperCase() + k.slice(1)}` }))} />
          </FieldRow>
          <FieldRow label="Saldo atual" last>
            <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>
              <span style={{ fontSize: 15, color: ios.textTertiary }}>R$</span>
              <FInput value={draftBank.saldo} onChange={db("saldo")} placeholder="0,00" type="number" />
            </div>
          </FieldRow>
        </Card>
        {editBank && (
          <>
            <SectionHeader title="Zona de perigo" />
            <Card style={{ margin: "0 16px 16px" }}>
              <div onClick={() => { deleteBank(editBank); setBankModal(false); }} style={{ padding: "14px 16px", textAlign: "center", color: ios.red, fontSize: 16, cursor: "pointer" }}>Excluir conta</div>
            </Card>
          </>
        )}
        <div style={{ padding: "0 16px 16px" }}>
          <button onClick={saveBank} style={{ width: "100%", background: ios.blue, color: "#fff", border: "none", borderRadius: 14, padding: "15px", fontSize: 17, fontWeight: 600, cursor: "pointer" }}>
            {editBank ? "Salvar alterações" : "Adicionar conta"}
          </button>
        </div>
      </Sheet>
    </div>
  );
}
