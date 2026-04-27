// Screens.jsx — all 6 fitness screens

// ───────────────────────── Persistence helper ─────────────────────────
function usePersisted(key, initial) {
  const [v, setV] = React.useState(() => {
    try {
      const raw = localStorage.getItem('fitflow_' + key);
      return raw != null ? JSON.parse(raw) : initial;
    } catch { return initial; }
  });
  React.useEffect(() => {
    try { localStorage.setItem('fitflow_' + key, JSON.stringify(v)); } catch {}
  }, [key, v]);
  return [v, setV];
}

// ───────────────────────── History (snapshots written to localStorage) ─────────────────────────
function readHistory() {
  try { return JSON.parse(localStorage.getItem('fitflow_history') || '[]'); }
  catch { return []; }
}
function writeHistory(arr) {
  try { localStorage.setItem('fitflow_history', JSON.stringify(arr.slice(-90))); } catch {}
}
function appendHistory(entry) {
  const arr = readHistory();
  // Avoid duplicate same-day entries — replace if exists
  const idx = arr.findIndex(e => e.date === entry.date && e.kind === entry.kind);
  if (idx >= 0) arr[idx] = entry; else arr.push(entry);
  writeHistory(arr);
  // Notify listeners (Progress screen) so it re-reads
  window.dispatchEvent(new CustomEvent('fitflow_history_changed'));
}
function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function shortDate(s) {
  const d = new Date(s);
  return `${d.getDate()}/${d.getMonth()+1}`;
}

// ───────────────────────── Icons (inline SVG) ─────────────────────────
const Icon = {
  home: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M3 11l9-7 9 7v9a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2v-9z" stroke={s} strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  dumbbell: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12" stroke={s} strokeWidth="2" strokeLinecap="round"/></svg>,
  apple: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M12 6c0-2 1.5-3 3-3M8 8c-3 0-5 2.5-5 6 0 4 3 8 6 8 1 0 1.5-.5 3-.5s2 .5 3 .5c3 0 6-4 6-8 0-3.5-2-6-5-6-1.5 0-2.5.7-4 .7s-2.5-.7-4-.7z" stroke={s} strokeWidth="1.6" strokeLinejoin="round"/></svg>,
  chart: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M4 19V5M4 19h16M8 16v-5M12 16V8M16 16v-3" stroke={s} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  user: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke={s} strokeWidth="1.8"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7" stroke={s} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  plus: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke={s} strokeWidth="2.2" strokeLinecap="round"/></svg>,
  search: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke={s} strokeWidth="2"/><path d="M20 20l-3.5-3.5" stroke={s} strokeWidth="2" strokeLinecap="round"/></svg>,
  check: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M5 12l5 5L20 7" stroke={s} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  flame: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M12 3s4 4 4 8c0 1.5-1 3-2 3s-1-1-1-2c-1 1-2 3-2 5a3 3 0 0 0 6 0c0-3-2-5-2-7 3 2 5 5 5 9a8 8 0 0 1-16 0c0-5 4-8 8-16z" stroke={s} strokeWidth="1.5" strokeLinejoin="round"/></svg>,
  swap: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M7 7h11l-3-3M17 17H6l3 3" stroke={s} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  play: (s='currentColor') => <svg viewBox="0 0 24 24" fill={s}><path d="M7 4l13 8-13 8V4z"/></svg>,
  pause: (s='currentColor') => <svg viewBox="0 0 24 24" fill={s}><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>,
  info: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={s} strokeWidth="1.8"/><path d="M12 11v5M12 8h0" stroke={s} strokeWidth="2" strokeLinecap="round"/></svg>,
  back: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke={s} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  more: (s='currentColor') => <svg viewBox="0 0 24 24" fill={s}><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>,
  barcode: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M3 6v12M7 6v12M10 6v12M13 6v12M17 6v12M21 6v12" stroke={s} strokeWidth="1.6" strokeLinecap="round"/></svg>,
  pill: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><rect x="2.5" y="9" width="19" height="6" rx="3" transform="rotate(-30 12 12)" stroke={s} strokeWidth="1.8"/><path d="M9 7l6 10" stroke={s} strokeWidth="1.8"/></svg>,
  bell: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none" width="1em" height="1em" style={{ flexShrink: 0, verticalAlign: '-2px' }}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2H4.5L6 16z" stroke={s} strokeWidth="1.8" strokeLinejoin="round"/><path d="M10 21a2 2 0 0 0 4 0" stroke={s} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  note: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M5 4h11l4 4v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" stroke={s} strokeWidth="1.8" strokeLinejoin="round"/><path d="M8 12h8M8 16h5" stroke={s} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  refresh: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 4v4h-4M21 12a9 9 0 0 1-15 6.7L3 16M3 20v-4h4" stroke={s} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  trash: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" stroke={s} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/></svg>,
  upload: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M12 16V4M7 9l5-5 5 5M4 18v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1" stroke={s} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  doc: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M7 3h8l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" stroke={s} strokeWidth="1.8" strokeLinejoin="round"/><path d="M14 3v6h6M9 14h6M9 17h4" stroke={s} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  bookmark: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M6 4h12v17l-6-4-6 4V4z" stroke={s} strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  x: (s='currentColor') => <svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke={s} strokeWidth="2" strokeLinecap="round"/></svg>,
};

// ───────────────────────── Tab bar ─────────────────────────
function TabBar({ active = 'home', onChange }) {
  const items = [
    { id: 'home', label: 'Início', icon: Icon.home },
    { id: 'plan', label: 'Treino', icon: Icon.dumbbell },
    { id: 'food', label: 'Comida', icon: Icon.apple },
    { id: 'progress', label: 'Progresso', icon: Icon.chart },
    { id: 'me', label: 'Você', icon: Icon.user },
  ];
  return (
    <div className="tab-bar">
      {items.map(it => (
        <button key={it.id} className={`tab ${active===it.id?'is-active':''}`} onClick={()=>onChange&&onChange(it.id)}>
          {it.icon(active===it.id?'var(--accent)':'#8e8e93')}
          <span>{it.label}</span>
        </button>
      ))}
    </div>
  );
}

// ───────────────────────── Macro Ring ─────────────────────────
function MacroRing({ pct = 72, label = 'kcal', value = '1.420', total = '2.000', color = '#ff6b35' }) {
  const r = 50, c = 2 * Math.PI * r;
  const off = c * (1 - pct/100);
  return (
    <div className="ring-stack">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="10"/>
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
          transform="rotate(-90 60 60)"/>
      </svg>
      <div className="ring-label">
        <div className="num">{value}</div>
        <div className="lbl">/ {total} {label}</div>
      </div>
    </div>
  );
}

function MacroBar({ name, val, target, color }) {
  const pct = Math.min(100, (val/target)*100);
  return (
    <div className="macro">
      <div className="macro__top">
        <span>{name}</span>
        <span><b>{val}g</b> / {target}g</span>
      </div>
      <div className="macro__bar"><div className="macro__fill" style={{ width: pct+'%', background: color }}/></div>
    </div>
  );
}

// ───────────────────────── 1. ONBOARDING ─────────────────────────
function OnboardingScreen() {
  const [sel, setSel] = React.useState('hyper');
  const opts = [
    { id: 'lose', icon: '–', title: 'Perder gordura', sub: 'Déficit calórico orientado' },
    { id: 'maint', icon: '=', title: 'Manter peso', sub: 'Equilíbrio com saúde geral' },
    { id: 'hyper', icon: '+', title: 'Ganhar massa', sub: 'Hipertrofia + superávit leve' },
    { id: 'perf', icon: '★', title: 'Performance', sub: 'Força e condicionamento' },
  ];
  return (
    <div className="app">
      <div className="onb">
        <div className="onb__steps">
          <span className="on"/><span className="on"/><span className="on"/><span/><span/>
        </div>
        <h1 className="onb__h">Qual seu objetivo?</h1>
        <p className="onb__sub">Vamos personalizar seu plano de treino e meta calórica com base nisso.</p>
        <div className="onb__opts">
          {opts.map(o => (
            <button key={o.id} className={`onb__opt ${sel===o.id?'sel':''}`} onClick={()=>setSel(o.id)}>
              <div className="onb__opt-icon" style={{ fontSize: 18, fontWeight: 700 }}>{o.icon}</div>
              <div>
                <div className="onb__opt-title">{o.title}</div>
                <div className="onb__opt-sub">{o.sub}</div>
              </div>
            </button>
          ))}
        </div>
        <div className="onb__cta">
          <button className="btn-primary">Continuar</button>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── 2. HOME ─────────────────────────
function HomeScreen() {
  const [tab, setTab] = React.useState('home');
  const [userName, setUserName] = usePersisted('user_name', '');
  const [editingName, setEditingName] = React.useState(false);
  const displayName = userName?.trim() || 'amigo(a)';
  const initial = (userName?.trim() || '?').charAt(0).toUpperCase();
  const goTab = (id) => window.dispatchEvent(new CustomEvent('brionfit_set_tab', { detail: id }));
  return (
    <div className="app">
      <div className="app-scroll">
        <div className="app-header">
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="app-header__greet">Segunda · 26 de Abril</p>
            {editingName ? (
              <input
                autoFocus
                defaultValue={userName}
                placeholder="Seu nome"
                onBlur={(e) => { setUserName(e.target.value); setEditingName(false); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { setUserName(e.target.value); setEditingName(false); } }}
                style={{ font: 'inherit', fontSize: 22, fontWeight: 700, border: 0, borderBottom: '1.5px solid var(--accent)', background: 'transparent', outline: 'none', width: '100%', padding: '2px 0' }}
              />
            ) : (
              <h2 className="app-header__name" onClick={() => setEditingName(true)} style={{ cursor: 'pointer' }}>
                Olá, {displayName} <span style={{ fontSize: 13, color: 'var(--fg-3)', fontWeight: 500 }}>✎</span>
              </h2>
            )}
          </div>
          <div className="avatar">{initial}</div>
        </div>

        {/* Macro overview card */}
        <div style={{ padding: '12px 16px' }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <MacroRing pct={71} value="1.420" total="2.000" color="#ff6b35"/>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <MacroBar name="Proteína" val={108} target={150} color="#ff375f"/>
                <MacroBar name="Carboidrato" val={142} target={220} color="#ffb340"/>
                <MacroBar name="Gordura" val={48} target={70} color="#5e5ce6"/>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => goTab('food')}>
                {Icon.plus()} Refeição
              </button>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => goTab('food')}>
                {Icon.barcode()} Código
              </button>
            </div>
          </div>
        </div>

        {/* Today's workout */}
        <div style={{ padding: '4px 16px' }}>
          <div className="card" style={{ background: '#1c1c1e', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 11, opacity: 0.6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Treino de hoje</div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>Empurrar A · Peito + Tríceps</div>
                <div style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>6 exercícios · ~52 min</div>
              </div>
              <div className="pill" style={{ background: 'rgba(255,255,255,0.12)', color: '#9ab2ee' }}>Semana 3</div>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
              {['Supino reto','Supino inclinado','Crossover','Tríceps testa','Corda','Mergulho'].map((e,i)=> (
                <div key={i} style={{ flex: 1, height: 38, background: 'rgba(255,255,255,0.08)', borderRadius: 10, display:'flex', alignItems:'center', justifyContent:'center', fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: 600, padding: 4, textAlign: 'center', lineHeight: 1.2 }}>
                  {e.split(' ')[0]}
                </div>
              ))}
            </div>
            <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => goTab('plan')}>
              {Icon.play('#fff')} Começar treino
            </button>
          </div>
        </div>

        {/* Quick stats */}
        <div style={{ padding: '4px 16px 8px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="card" style={{ padding: 14 }}>
              <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Sequência</div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                12 <span style={{ fontSize: 13, color: 'var(--fg-2)', fontWeight: 500 }}>dias</span>
              </div>
            </div>
            <div className="card" style={{ padding: 14 }}>
              <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Volume da semana</div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6, display: 'flex', alignItems: 'baseline', gap: 4 }}>
                14.2<span style={{ fontSize: 13, color: 'var(--fg-2)', fontWeight: 500 }}>k kg</span>
              </div>
            </div>
          </div>
        </div>

        {/* Medication reminder — compact card */}
        <div style={{ padding: '4px 16px 8px' }}>
          <div className="card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 9, background: 'var(--accent-soft)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  {Icon.pill('var(--accent-deep)')}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>Medicamentos de hoje</div>
                  <div style={{ fontSize: 11, color: 'var(--fg-3)' }}>2 tomados · 1 pendente</div>
                </div>
              </div>
              <button onClick={() => window.dispatchEvent(new CustomEvent('brionfit_set_tab', { detail: 'me' }))} style={{ background: 'transparent', border: 0, color: 'var(--accent-deep)', fontWeight: 600, fontSize: 12 }}>Ver todos</button>
            </div>
            {[
              { n: 'Creatina · 5g',     t: '08:00', done: true },
              { n: 'Vitamina D · 1 cp', t: '12:00', done: true },
              { n: 'Ômega 3 · 1 cap',   t: '20:00', done: false, next: true },
            ].map((m,i)=>(
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderTop: i?'0.5px solid var(--separator)':'none' }}>
                <div style={{
                  width: 22, height: 22, borderRadius: 11,
                  border: m.done?'0':'1.5px solid var(--fg-4)',
                  background: m.done?'var(--accent)':'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {m.done && Icon.check('#fff')}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: m.done?'var(--fg-3)':'var(--fg-0)', textDecoration: m.done?'line-through':'none' }}>{m.n}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {m.next && <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--accent-deep)', fontWeight: 600 }}>{Icon.bell('var(--accent-deep)')} próximo</div>}
                  <div style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', color: 'var(--fg-2)', fontWeight: 600 }}>{m.t}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <TabBar active={tab} onChange={setTab}/>
    </div>
  );
}

// ───────────────────────── MEDICATION DETAIL SCREEN ─────────────────────────
function MedsScreen() {
  const [tab, setTab] = React.useState('me');
  const [items, setItems] = usePersisted('meds', [
    { id: 1, n: 'Creatina monohidratada', dose: '5g · 1 dose', t: '08:00 · Diário',         days: 'Todos os dias', done: true,  cat: 'Suplemento' },
    { id: 2, n: 'Vitamina D3',             dose: '2.000 UI · 1 cp', t: '12:00 · Almoço',     days: 'Todos os dias', done: true,  cat: 'Suplemento' },
    { id: 3, n: 'Ômega 3 EPA/DHA',         dose: '1g · 1 cápsula',  t: '20:00 · Jantar',     days: 'Todos os dias', done: false, cat: 'Suplemento' },
    { id: 4, n: 'Whey isolado',            dose: '30g · pós-treino',t: 'Após o treino',      days: 'Seg, Qua, Sex, Sáb', done: false, cat: 'Proteína' },
    { id: 5, n: 'Losartana 50mg',          dose: '1 comprimido',    t: '07:30 · Em jejum',   days: 'Todos os dias', done: true,  cat: 'Medicamento' },
  ]);
  const toggle = id => setItems(arr => arr.map(x => x.id===id ? { ...x, done: !x.done } : x));
  const resetDay = () => {
    if (confirm('Começar novo dia? Todos os medicamentos voltam para "não tomado". O dia atual será salvo no histórico.')) {
      const taken = items.filter(x => x.done).length;
      const total = items.length;
      appendHistory({
        date: todayStr(),
        kind: 'meds',
        taken, total,
        adherence: total > 0 ? Math.round((taken / total) * 100) : 0,
      });
      setItems(arr => arr.map(x => ({ ...x, done: false })));
    }
  };

  return (
    <div className="app">
      <div className="app-scroll">
        <div style={{ padding: '60px 16px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--fg-3)', fontWeight: 600 }}>Hoje</div>
            <h2 style={{ margin: '2px 0 0', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Medicamentos</h2>
          </div>
          <button style={{ width: 38, height: 38, borderRadius: 19, background: 'var(--accent)', border: 0, color: '#fff', display:'flex', alignItems:'center', justifyContent:'center' }}>
            {Icon.plus('#fff')}
          </button>
        </div>

        {/* Daily summary */}
        <div style={{ padding: '12px 16px' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ position: 'relative', width: 64, height: 64 }}>
              <svg width="64" height="64" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="6"/>
                <circle cx="32" cy="32" r="26" fill="none" stroke="var(--accent)" strokeWidth="6"
                  strokeDasharray={2*Math.PI*26} strokeDashoffset={(2*Math.PI*26)*(1 - items.filter(i=>i.done).length/items.length)}
                  strokeLinecap="round" transform="rotate(-90 32 32)"/>
              </svg>
              <div style={{ position: 'absolute', inset: 0, display:'flex', alignItems:'center', justifyContent:'center', fontWeight: 700, fontSize: 14 }}>
                {items.filter(i=>i.done).length}/{items.length}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{items.filter(i=>!i.done).length} pendente{items.filter(i=>!i.done).length===1?'':'s'} hoje</div>
              <div style={{ fontSize: 12, color: 'var(--fg-2)', marginTop: 2 }}>Próximo: <b>Ômega 3</b> às 20:00</div>
              <div style={{ display:'flex', alignItems:'center', gap: 6, marginTop: 8, fontSize: 11, color: 'var(--accent-deep)', fontWeight: 600 }}>
                {Icon.bell('var(--accent-deep)')} Notificações ativadas
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div style={{ padding: '4px 16px 12px', display: 'flex', gap: 8, overflowX: 'auto' }}>
          {['Hoje', 'Suplementos', 'Medicamentos', 'Histórico'].map((p,i)=>(
            <button key={i} className="badge" style={{
              padding: '8px 14px', fontSize: 12,
              background: i===0?'var(--fg-0)':'var(--bg-section)',
              color: i===0?'#fff':'var(--fg-1)', border: 0, flexShrink: 0,
            }}>{p}</button>
          ))}
        </div>

        {/* List */}
        <div style={{ padding: '0 16px' }}>
          {items.map((m,i)=>(
            <div key={m.id} className="card" style={{ padding: 14, marginBottom: 8, opacity: m.done?0.65:1 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <button onClick={()=>toggle(m.id)} style={{
                  width: 28, height: 28, borderRadius: 14, flexShrink: 0,
                  border: m.done?'0':'1.5px solid var(--fg-4)',
                  background: m.done?'var(--accent)':'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2,
                }}>
                  {m.done && Icon.check('#fff')}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 15, fontWeight: 700, textDecoration: m.done?'line-through':'none' }}>{m.n}</div>
                      <div style={{ fontSize: 12, color: 'var(--fg-2)', marginTop: 2 }}>{m.dose}</div>
                    </div>
                    <span className="badge" style={{ flexShrink: 0 }}>{m.cat}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 8, fontSize: 11, color: 'var(--fg-3)', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{Icon.bell('var(--fg-3)')} {m.t}</span>
                    <span>·</span>
                    <span>{m.days}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTAs at bottom */}
        <div style={{ padding: '4px 16px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button className="btn-secondary" style={{ width: '100%' }} onClick={() => alert('Em breve: cadastro de novo medicamento (nome, horários, dias da semana).')}>
            {Icon.plus()} Adicionar medicamento ou suplemento
          </button>
          <button onClick={resetDay} className="btn-tertiary" style={{ width: '100%' }}>
            {Icon.refresh ? Icon.refresh('var(--fg-2)') : null} Começar novo dia
          </button>
        </div>
      </div>
      <TabBar active={tab} onChange={setTab}/>
    </div>
  );
}

// ───────────────────────── 3. WORKOUT PLAN (multi-week) ─────────────────────────
function PlanScreen() {
  const [tab, setTab] = React.useState('plan');
  const days = [
    { d: 'Seg', n: 26, on: true,  cur: true },
    { d: 'Ter', n: 27, on: false },
    { d: 'Qua', n: 28, on: true },
    { d: 'Qui', n: 29, on: false },
    { d: 'Sex', n: 30, on: true },
    { d: 'Sáb', n: 1,  on: true },
    { d: 'Dom', n: 2,  on: false },
  ];
  const week = [
    { day: 'Segunda', name: 'Empurrar A', sub: 'Peito · Tríceps · Ombro', time: '52 min', done: true },
    { day: 'Terça',   name: 'Descanso',   sub: 'Mobilidade leve opcional', time: '—',     rest: true },
    { day: 'Quarta',  name: 'Puxar A',    sub: 'Costas · Bíceps',          time: '48 min', done: true },
    { day: 'Quinta',  name: 'Pernas A',   sub: 'Quadríceps · Glúteo',      time: '60 min', cur: true },
    { day: 'Sexta',   name: 'Empurrar B', sub: 'Ombro · Peito',            time: '50 min' },
    { day: 'Sábado',  name: 'Puxar B',    sub: 'Dorsal · Bíceps',          time: '48 min' },
    { day: 'Domingo', name: 'Descanso',   sub: '',                          time: '—',     rest: true },
  ];
  return (
    <div className="app">
      <div className="app-scroll">
        <div style={{ padding: '60px 16px 8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div>
              <div style={{ fontSize: 13, color: 'var(--fg-3)', fontWeight: 600 }}>Plano de 12 semanas</div>
              <h2 style={{ margin: '2px 0 0', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Hipertrofia · Push/Pull/Legs</h2>
            </div>
            <button className="badge badge-accent" style={{ border: 0, padding: '6px 10px' }}>Sem 3 / 12</button>
          </div>
          <div style={{ height: 4, background: 'rgba(0,0,0,0.06)', borderRadius: 2, marginTop: 14 }}>
            <div style={{ height: '100%', width: '25%', background: 'var(--accent)', borderRadius: 2 }}/>
          </div>
        </div>

        <div style={{ padding: '10px 16px' }}>
          <div className="week">
            {days.map((d,i)=> (
              <div key={i} className={`week__day ${d.cur?'is-active':''}`}>
                <div className="d">{d.d}</div>
                <div className="n">{d.n}</div>
                {d.on && <div className="dot"/>}
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '8px 16px' }}>
          {week.map((w,i) => (
            <div key={i} className="card" style={{ padding: 14, marginBottom: 8, opacity: w.rest?0.6:1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 14,
                  background: w.done?'var(--accent)':w.cur?'var(--fg-0)':'var(--bg-section)',
                  color: (w.done||w.cur)?'#fff':'var(--fg-2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {w.done ? Icon.check('#fff') : w.rest ? <span style={{ fontSize: 18 }}>z</span> : Icon.dumbbell()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 12, color: 'var(--fg-3)', fontWeight: 600 }}>{w.day}</div>
                    <div style={{ fontSize: 12, color: 'var(--fg-3)' }}>{w.time}</div>
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>{w.name}</div>
                  {w.sub && <div style={{ fontSize: 12, color: 'var(--fg-2)', marginTop: 2 }}>{w.sub}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <TabBar active={tab} onChange={setTab}/>
    </div>
  );
}

// ───────────────────────── 4. WORKOUT FLOW (3 variants) ─────────────────────────
function WorkoutFlow_A() {
  // Variant A — clean Apple-Health style: video stage on top, sets list below
  const [done, setDone] = usePersisted('flowA_sets', [true, true, false, false]);
  const [note, setNote] = usePersisted('flowA_note', 'Banco a 30°. Cotovelos a ~45° do tronco.');
  const [editingNote, setEditingNote] = React.useState(false);
  const toggle = i => setDone(d => d.map((v,j)=>j===i?!v:v));
  return (
    <div className="app">
      <div className="app-scroll" style={{ paddingBottom: 30 }}>
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '60px 16px 12px' }}>
          <button style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.85)', border: 0, display:'flex', alignItems:'center', justifyContent:'center' }}>
            {Icon.back()}
          </button>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>3 de 6</div>
            <div className="progress-dots" style={{ marginTop: 4 }}>
              <span className="on"/><span className="on"/><span className="cur"/><span/><span/><span/>
            </div>
          </div>
          <button style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.85)', border: 0, display:'flex', alignItems:'center', justifyContent:'center' }}>
            {Icon.more()}
          </button>
        </div>

        {/* Exercise illustration */}
        <div style={{ padding: '0 16px' }}>
          <div className="exercise-thumb" style={{ aspectRatio: '4/3' }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {/* Stylized barbell/lifter silhouette */}
              <svg viewBox="0 0 200 150" width="80%" height="80%">
                <circle cx="100" cy="55" r="15" fill="#3a3a3c" opacity="0.7"/>
                <rect x="92" y="68" width="16" height="38" rx="5" fill="#3a3a3c" opacity="0.7"/>
                <rect x="60" y="80" width="80" height="8" rx="3" fill="#1c1c1e"/>
                <rect x="50" y="72" width="12" height="24" rx="2" fill="#1c1c1e"/>
                <rect x="138" y="72" width="12" height="24" rx="2" fill="#1c1c1e"/>
                <rect x="84" y="106" width="10" height="28" rx="3" fill="#3a3a3c" opacity="0.7"/>
                <rect x="106" y="106" width="10" height="28" rx="3" fill="#3a3a3c" opacity="0.7"/>
              </svg>
            </div>
            <div style={{ position: 'absolute', bottom: 12, left: 12, display: 'flex', gap: 6 }}>
              <button className="badge" style={{ background: 'rgba(0,0,0,0.7)', color: '#fff' }}>{Icon.play('#fff')} Vídeo</button>
              <button className="badge" style={{ background: 'rgba(0,0,0,0.7)', color: '#fff' }}>{Icon.info('#fff')} Como fazer</button>
            </div>
          </div>
        </div>

        {/* Title */}
        <div style={{ padding: '14px 18px 6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>Supino inclinado halter</h2>
              <div style={{ fontSize: 13, color: 'var(--fg-2)', marginTop: 4 }}>Peito superior · 4 séries · 8–10 reps</div>
            </div>
            <button className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent-deep)', padding: '6px 10px', border: 0, display: 'inline-flex', gap: 4 }}>
              {Icon.swap()} Trocar
            </button>
          </div>
        </div>

        {/* Sets */}
        <div style={{ padding: '8px 16px' }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="set-row" style={{ background: 'var(--bg-section)', fontSize: 11, fontWeight: 700, color: 'var(--fg-3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              <div>Série</div><div>Anterior</div><div>kg × reps</div><div></div>
            </div>
            {[
              { prev: '22 × 10', cur: '22 × 10' },
              { prev: '22 × 10', cur: '24 × 9' },
              { prev: '24 × 8', cur: '24 × 8' },
              { prev: '24 × 7', cur: '24 × 7' },
            ].map((s,i)=>(
              <div key={i} className={`set-row ${done[i]?'done':''}`}>
                <div className="set-row__num">{i+1}</div>
                <div className="set-row__cell"><small>{s.prev}</small></div>
                <div className="set-row__cell">{s.cur}</div>
                <button className={`tick ${done[i]?'done':''}`} onClick={()=>toggle(i)} style={{ border: 0, background: 'transparent' }}>
                  <span className={`tick ${done[i]?'done':''}`}>
                    {done[i] && Icon.check('#fff')}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tip */}
        <div style={{ padding: '8px 16px' }}>
          <div className="card-soft" style={{ padding: 14, fontSize: 13, color: 'var(--fg-1)', lineHeight: 1.5 }}>
            <b style={{ color: 'var(--fg-0)' }}>Dica de execução · </b>
            Mantenha as escápulas retraídas, banco a 30°. Desça os halteres ao lado do peito superior, sem travar o cotovelo no topo.
          </div>
        </div>

        {/* My notes */}
        <div style={{ padding: '8px 16px' }}>
          <div className="card" style={{ padding: 14, border: '1px solid var(--separator)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--accent-soft)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  {Icon.note('var(--accent-deep)')}
                </div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>Minhas observações</div>
              </div>
              <button onClick={()=>setEditingNote(e=>!e)} style={{ background: 'transparent', border: 0, color: 'var(--accent-deep)', fontWeight: 600, fontSize: 12 }}>
                {editingNote ? 'Salvar' : 'Editar'}
              </button>
            </div>
            {editingNote ? (
              <textarea
                value={note}
                onChange={e=>setNote(e.target.value)}
                placeholder="Ex.: pegada um pouco mais aberta, sentir contração na descida..."
                style={{
                  width: '100%', minHeight: 70, resize: 'none',
                  border: '1px solid var(--separator)', borderRadius: 12,
                  padding: 10, font: 'inherit', fontSize: 13, color: 'var(--fg-0)',
                  background: 'var(--bg-soft)', outline: 'none',
                }}
                autoFocus
              />
            ) : (
              <div style={{ fontSize: 13, color: 'var(--fg-1)', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                {note || <span style={{ color: 'var(--fg-3)', fontStyle: 'italic' }}>Toque em editar para adicionar uma observação...</span>}
              </div>
            )}
            <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 8 }}>Visível em todas as próximas execuções deste exercício.</div>
          </div>
        </div>

        <div style={{ padding: '8px 16px' }}>
          <button className="btn-primary" onClick={() => alert('Próximo exercício carregado.\n\n(No protótipo, isso avança o estado do treino.)')}>Próximo exercício</button>
        </div>
      </div>
    </div>
  );
}

function WorkoutFlow_B() {
  // Variant B — Dark "in-the-zone": big timer, single set focus
  const [running, setRunning] = React.useState(false);
  return (
    <div className="app app--dark">
      <div className="app-scroll" style={{ paddingBottom: 30 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '60px 16px 12px' }}>
          <button style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.1)', border: 0, color: '#fff', display:'flex', alignItems:'center', justifyContent:'center' }}>
            {Icon.back('#fff')}
          </button>
          <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.7 }}>Supino inclinado · Série 3 / 4</div>
          <button style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.1)', border: 0, color: '#fff', display:'flex', alignItems:'center', justifyContent:'center' }}>
            {Icon.swap('#fff')}
          </button>
        </div>

        {/* Big timer */}
        <div style={{ padding: '24px 16px 10px', textAlign: 'center' }}>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Descanso</div>
          <div style={{ fontSize: 88, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, marginTop: 8, fontVariantNumeric: 'tabular-nums' }}>1:24</div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>de 2:00 min</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 18 }}>
            <button onClick={()=>setRunning(r=>!r)} style={{ width: 64, height: 64, borderRadius: 32, background: 'var(--accent)', border: 0, color: '#fff', display:'flex', alignItems:'center', justifyContent:'center' }}>
              {running ? Icon.pause('#fff') : Icon.play('#fff')}
            </button>
            <button style={{ height: 64, padding: '0 22px', borderRadius: 32, background: 'rgba(255,255,255,0.1)', border: 0, color: '#fff', fontWeight: 600 }}>+ 30s</button>
            <button style={{ height: 64, padding: '0 22px', borderRadius: 32, background: 'rgba(255,255,255,0.1)', border: 0, color: '#fff', fontWeight: 600 }}>Pular</button>
          </div>
        </div>

        {/* Next-up card */}
        <div style={{ padding: '20px 16px 8px' }}>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8, paddingLeft: 4 }}>Próxima série</div>
          <div style={{ background: '#1c1c1e', borderRadius: 22, padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>Meta</div>
                <div style={{ fontSize: 32, fontWeight: 800, marginTop: 4, letterSpacing: '-0.02em' }}>24 kg <span style={{ fontSize: 18, color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>×</span> 8</div>
              </div>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {Icon.dumbbell('rgba(255,255,255,0.5)')}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.06)', border: 0, color: '#fff', borderRadius: 12, fontWeight: 600, fontSize: 13 }}>Ajustar peso</button>
              <button style={{ flex: 1, padding: '10px', background: 'rgba(255,255,255,0.06)', border: 0, color: '#fff', borderRadius: 12, fontWeight: 600, fontSize: 13 }}>Ajustar reps</button>
            </div>
          </div>
        </div>

        {/* Sets pills */}
        <div style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { l: '1', d: '22×10', done: true },
              { l: '2', d: '24×9',  done: true },
              { l: '3', d: '24×8',  cur: true },
              { l: '4', d: '24×?' },
            ].map((s,i)=>(
              <div key={i} style={{
                flex: 1, padding: '10px 6px', borderRadius: 14,
                background: s.cur?'rgba(29,78,216,0.22)':'rgba(255,255,255,0.05)',
                border: s.cur?'1px solid var(--accent)':'1px solid transparent',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>Série {s.l}</div>
                <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2, color: s.done?'#9ab2ee':'#fff' }}>
                  {s.done && <span style={{ marginRight: 4 }}>✓</span>}{s.d}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '8px 16px' }}>
          <button className="btn-primary" onClick={() => alert('Série concluída! Descanso reiniciado.')}>Concluir série</button>
        </div>
      </div>
    </div>
  );
}

function WorkoutFlow_C() {
  // Variant C — Substitution sheet open
  return (
    <div className="app">
      <div className="app-scroll" style={{ paddingBottom: 0, position: 'relative' }}>
        {/* dimmed bg of exercise */}
        <div style={{ filter: 'brightness(0.6)', pointerEvents: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '60px 16px 12px' }}>
            <div style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.85)' }}/>
            <div className="progress-dots"><span className="on"/><span className="on"/><span className="cur"/><span/><span/><span/></div>
            <div style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.85)' }}/>
          </div>
          <div style={{ padding: '0 16px' }}>
            <div className="exercise-thumb" style={{ aspectRatio: '4/3' }}/>
          </div>
          <div style={{ padding: '14px 18px' }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Supino inclinado halter</h2>
            <div style={{ fontSize: 13, color: 'var(--fg-2)', marginTop: 4 }}>Peito superior · 4 séries · 8–10 reps</div>
          </div>
        </div>
        {/* Backdrop */}
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)' }}/>
        {/* Sheet */}
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0,
          background: '#fff', borderRadius: '24px 24px 0 0',
          padding: '0 0 30px',
          maxHeight: '70%',
          boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
        }}>
          <div className="sheet-handle"/>
          <div style={{ padding: '4px 18px 14px' }}>
            <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Substituir exercício</div>
            <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>Mesma função, equipamento diferente</div>
            <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 4 }}>Mantém estímulo no peito superior · selecione 1</div>
          </div>
          <div style={{ padding: '0 14px' }}>
            {[
              { name: 'Supino inclinado máquina', sub: 'Máquina · iniciante-friendly · trajetória guiada', tag: 'Recomendado', sel: true },
              { name: 'Crucifixo inclinado halter', sub: 'Halter · isolamento · menor sobrecarga', tag: 'Similar' },
              { name: 'Flexão com pés elevados', sub: 'Peso corporal · sem equipamento', tag: 'Em casa' },
            ].map((o,i)=>(
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: 12, marginBottom: 8,
                background: o.sel?'var(--accent-soft)':'var(--bg-section)',
                borderRadius: 16,
                border: o.sel?'1.5px solid var(--accent)':'1.5px solid transparent',
              }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: '#d8e3dc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {Icon.dumbbell('var(--fg-2)')}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{o.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 2 }}>{o.sub}</div>
                </div>
                <div className="badge badge-accent" style={{ flexShrink: 0 }}>{o.tag}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: '14px 16px 0' }}>
            <button className="btn-primary" onClick={() => alert('Substituição confirmada. O exercício atual foi trocado.')}>Confirmar substituição</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── 5. CALORIE LOG ─────────────────────────
const DEFAULT_MEALS = [
  {
    id: 'breakfast', name: 'Café da manhã', saved: true,
    items: [
      { id: 1, n: 'Aveia em flocos · 60g', p: '8p · 36c · 5g', k: 240 },
      { id: 2, n: 'Banana média', p: '1p · 27c · 0g',  k: 105 },
      { id: 3, n: 'Pasta de amendoim · 1 col', p: '4p · 3c · 8g', k: 95 },
    ],
  },
  {
    id: 'lunch', name: 'Almoço', saved: true,
    items: [
      { id: 4, n: 'Frango grelhado · 180g', p: '54p · 0c · 6g', k: 320 },
      { id: 5, n: 'Arroz integral · 150g',  p: '5p · 36c · 1g', k: 180 },
      { id: 6, n: 'Salada de folhas + azeite', p: '2p · 8c · 14g', k: 220 },
    ],
  },
  {
    id: 'snack', name: 'Lanche pré-treino', saved: false,
    items: [
      { id: 7, n: 'Whey 30g + leite 200ml', p: '28p · 12c · 4g', k: 280 },
    ],
  },
  {
    id: 'dinner', name: 'Jantar', saved: false,
    items: [],
  },
];

const QUICK_FOODS = [
  { n: 'Ovo cozido', p: '6p · 0c · 5g', k: 70 },
  { n: 'Iogurte natural · 170g', p: '10p · 8c · 4g', k: 120 },
  { n: 'Pão integral · 1 fatia', p: '4p · 14c · 1g', k: 80 },
  { n: 'Maçã média', p: '0p · 25c · 0g', k: 95 },
  { n: 'Castanha do Pará · 30g', p: '4p · 4c · 19g', k: 200 },
  { n: 'Batata doce · 150g', p: '3p · 32c · 0g', k: 130 },
  { n: 'Leite desnatado · 250ml', p: '8p · 12c · 0g', k: 90 },
  { n: 'Atum em água · 1 lata', p: '28p · 0c · 1g', k: 130 },
];

function FoodScreen() {
  const [tab, setTab] = React.useState('food');
  const [meals, setMeals] = usePersisted('food_meals', DEFAULT_MEALS);
  const [adding, setAdding] = React.useState(null); // meal id when add sheet open
  const [showBuilder, setShowBuilder] = React.useState(false);
  const [editingMeal, setEditingMeal] = React.useState(null); // custom meal being edited
  const [showImport, setShowImport] = React.useState(false);
  const [customMeals, setCustomMeals] = useCustomMeals();

  const totalKcal = meals.reduce((s, m) => s + m.items.reduce((a, x) => a + x.k, 0), 0);
  const goal = 2000;
  const remaining = Math.max(0, goal - totalKcal);
  const pct = Math.min(100, Math.round((totalKcal / goal) * 100));

  const addItem = (mealId, item) => {
    setMeals(arr => arr.map(m => m.id === mealId
      ? { ...m, items: [...m.items, { ...item, id: Date.now() + Math.random() }] }
      : m));
    setAdding(null);
  };
  const removeItem = (mealId, itemId) => {
    setMeals(arr => arr.map(m => m.id === mealId
      ? { ...m, items: m.items.filter(x => x.id !== itemId) }
      : m));
  };
  const resetDay = () => {
    if (confirm('Começar novo dia? As refeições atuais serão salvas no histórico e o diário será limpo.')) {
      const totalKcalNow = meals.reduce((s, m) => s + m.items.reduce((a, x) => a + x.k, 0), 0);
      const itemCount = meals.reduce((s, m) => s + m.items.length, 0);
      appendHistory({
        date: todayStr(),
        kind: 'food',
        kcal: totalKcalNow,
        items: itemCount,
        goal: 2000,
      });
      setMeals(arr => arr.map(m => ({ ...m, items: [] })));
    }
  };

  // Apply a saved custom meal as items in a slot
  const applyCustomMeal = (mealSlotId, customMeal) => {
    setMeals(arr => arr.map(m => m.id === mealSlotId
      ? {
          ...m,
          items: [
            ...m.items,
            ...customMeal.items.map(it => ({ ...it, id: Date.now() + Math.random() })),
          ],
        }
      : m));
    setAdding(null);
  };

  const saveCustomMeal = (cm) => {
    setCustomMeals(arr => {
      const idx = arr.findIndex(x => x.id === cm.id);
      if (idx >= 0) { const next = [...arr]; next[idx] = cm; return next; }
      return [...arr, cm];
    });
    setShowBuilder(false);
    setEditingMeal(null);
  };
  const deleteCustomMeal = (id) => {
    setCustomMeals(arr => arr.filter(x => x.id !== id));
  };

  const importFromPdf = (pdfMeals) => {
    // Convert each parsed meal to a custom saved meal
    const newCustoms = pdfMeals.map((m, i) => ({
      id: 'cm_' + Date.now() + '_' + i,
      name: m.name,
      items: m.items,
      kcal: m.items.reduce((s, x) => s + x.k, 0),
      createdAt: Date.now(),
      fromPdf: true,
    }));
    setCustomMeals(arr => [...arr, ...newCustoms]);
    setShowImport(false);
  };

  return (
    <div className="app">
      <div className="app-scroll">
        <div style={{ padding: '60px 16px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--fg-3)', fontWeight: 600 }}>Hoje</div>
            <h2 style={{ margin: '2px 0 0', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Diário alimentar</h2>
          </div>
          <button onClick={resetDay} className="btn-tertiary" title="Começar novo dia" style={{ padding: '8px 12px' }}>
            {Icon.refresh('var(--fg-2)')} Novo dia
          </button>
        </div>

        {/* Summary */}
        <div style={{ padding: '12px 16px' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Restante</div>
                <div className="big-num" style={{ marginTop: 4 }}>{remaining.toLocaleString('pt-BR')} <small>kcal</small></div>
                <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 4 }}>
                  {totalKcal.toLocaleString('pt-BR')} de {goal.toLocaleString('pt-BR')} kcal
                </div>
              </div>
              <MacroRing pct={pct} value={totalKcal.toLocaleString('pt-BR')} total={goal.toLocaleString('pt-BR')}/>
            </div>
          </div>
        </div>

        {/* Search/scan */}
        <div className="search">
          {Icon.search('var(--fg-3)')}
          <span>Buscar comida ou refeição salva...</span>
          <span style={{ marginLeft: 'auto' }}>{Icon.barcode('var(--fg-3)')}</span>
        </div>

        {/* Saved meals + actions */}
        <div style={{ padding: '4px 16px 8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Suas refeições salvas
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => setShowImport(true)} className="btn-tertiary" style={{ padding: '6px 10px' }}>
                {Icon.doc('var(--fg-2)')} PDF
              </button>
              <button onClick={() => { setEditingMeal(null); setShowBuilder(true); }} className="btn-tertiary" style={{ padding: '6px 10px' }}>
                {Icon.plus('var(--fg-2)')} Nova
              </button>
            </div>
          </div>
          {customMeals.length === 0 ? (
            <div style={{
              padding: '14px 12px', background: 'var(--bg-section)', borderRadius: 12,
              fontSize: 12, color: 'var(--fg-2)', lineHeight: 1.5,
            }}>
              Crie templates de refeição (ex.: "Café reforçado") ou importe um PDF do seu nutricionista.
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, marginLeft: -2 }}>
              {customMeals.map((cm) => (
                <div key={cm.id} style={{
                  flexShrink: 0, width: 160,
                  border: '1px solid var(--separator)', borderRadius: 14,
                  padding: 12, background: '#fff',
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 14,
                      background: 'var(--accent-soft)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span style={{ width: 14, height: 14, display:'inline-block' }}>{Icon.bookmark('var(--accent-deep)')}</span>
                    </div>
                    {cm.fromPdf && (
                      <span style={{
                        fontSize: 9, fontWeight: 700, padding: '2px 6px',
                        background: 'var(--bg-section)', color: 'var(--fg-2)',
                        borderRadius: 6, textTransform: 'uppercase', letterSpacing: '0.05em',
                      }}>PDF</span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginTop: 8, lineHeight: 1.3,
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>{cm.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 4 }}>
                    {cm.items.length} ite{cm.items.length === 1 ? 'm' : 'ns'} · <b>{cm.kcal}</b> kcal
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                    <button onClick={() => { setEditingMeal(cm); setShowBuilder(true); }} style={{
                      flex: 1, fontSize: 11, padding: '6px 0',
                      background: 'var(--bg-section)', border: 0, borderRadius: 8,
                      fontWeight: 600, color: 'var(--fg-1)', cursor: 'pointer',
                    }}>Editar</button>
                    <button onClick={() => deleteCustomMeal(cm.id)} style={{
                      width: 28, padding: '6px 0',
                      background: 'var(--bg-section)', border: 0, borderRadius: 8,
                      display:'flex', alignItems:'center', justifyContent:'center', cursor: 'pointer',
                    }}>
                      <span style={{ width: 12, height: 12, display:'inline-block' }}>{Icon.trash('var(--fg-3)')}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Meals */}
        {meals.map((m) => {
          const mealKcal = m.items.reduce((a, x) => a + x.k, 0);
          const empty = m.items.length === 0;
          return (
            <div key={m.id} style={{ padding: '0 16px' }}>
              <div className="meal-card">
                <div className="meal-head">
                  <div>
                    <div className="meal-head__title">{m.name}</div>
                    {m.saved && <div className="badge badge-accent" style={{ marginTop: 4 }}>Refeição salva</div>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="meal-head__kcal">{mealKcal} kcal</span>
                    <button onClick={()=>setAdding(m.id)} style={{ width: 28, height: 28, borderRadius: 14, background: 'var(--bg-section)', border: 0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                      {Icon.plus()}
                    </button>
                  </div>
                </div>
                {m.items.map((it) => (
                  <div key={it.id} className="sub-row">
                    <div className="sub-row__thumb"/>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{it.n}</div>
                      <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 2 }}>{it.p}</div>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: 'tabular-nums', marginRight: 8 }}>{it.k}</div>
                    <button onClick={()=>removeItem(m.id, it.id)} style={{ width: 24, height: 24, borderRadius: 12, background: 'transparent', border: 0, padding: 0, display:'flex', alignItems:'center', justifyContent:'center', color: 'var(--fg-3)' }} aria-label="Remover">
                      <span style={{ width: 14, height: 14, display: 'inline-block' }}>{Icon.trash('var(--fg-3)')}</span>
                    </button>
                  </div>
                ))}
                {empty && (
                  <button onClick={()=>setAdding(m.id)} style={{ width: '100%', padding: 14, background: 'var(--bg-section)', border: '1.5px dashed rgba(0,0,0,0.12)', borderRadius: 14, color: 'var(--fg-2)', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    {Icon.plus('var(--fg-2)')} Adicionar do banco salvo
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add-food bottom sheet */}
      {adding && (
        <div onClick={()=>setAdding(null)} style={{
          position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50,
          display: 'flex', alignItems: 'flex-end',
        }}>
          <div onClick={e=>e.stopPropagation()} style={{
            width: '100%', background: '#fff', borderRadius: '20px 20px 0 0',
            maxHeight: '70%', overflowY: 'auto', paddingBottom: 24,
          }}>
            <div style={{ display:'flex', justifyContent: 'center', padding: '8px 0' }}>
              <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(0,0,0,0.15)' }}/>
            </div>
            <div style={{ padding: '4px 16px 12px' }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>Adicionar a {meals.find(x=>x.id===adding)?.name.toLowerCase()}</div>
              <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 2 }}>Toque em um item ou refeição salva</div>
            </div>
            {customMeals.length > 0 && (
              <div style={{ padding: '0 16px 12px' }}>
                <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
                  Refeições salvas
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {customMeals.map((cm) => (
                    <button key={cm.id} onClick={() => applyCustomMeal(adding, cm)} style={{
                      display:'flex', alignItems:'center', gap: 12, width: '100%',
                      padding: '10px 12px',
                      background: 'var(--accent-soft)', border: 0, borderRadius: 12,
                      textAlign: 'left', cursor: 'pointer',
                    }}>
                      <span style={{ width: 18, height: 18, display:'inline-block', flexShrink: 0 }}>
                        {Icon.bookmark('var(--accent-deep)')}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--accent-deep)' }}>{cm.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--fg-2)', marginTop: 2 }}>
                          {cm.items.length} ite{cm.items.length === 1 ? 'm' : 'ns'} · {cm.kcal} kcal
                        </div>
                      </div>
                      <span style={{ width: 24, height: 24, borderRadius: 12, background: 'var(--accent)', display:'inline-flex', alignItems:'center', justifyContent:'center', flexShrink: 0 }}>
                        {Icon.plus('#fff')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div style={{ padding: '0 16px' }}>
              <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
                Itens rápidos
              </div>
              {QUICK_FOODS.map((f, i) => (
                <button key={i} onClick={()=>addItem(adding, f)} style={{
                  display:'flex', alignItems:'center', gap: 12, width: '100%',
                  padding: '12px 0', borderBottom: '1px solid var(--separator)',
                  background: 'transparent', border: 0, textAlign: 'left',
                }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--bg-section)', flexShrink: 0 }}/>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{f.n}</div>
                    <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 2 }}>{f.p}</div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{f.k}</div>
                  <span style={{ width: 24, height: 24, borderRadius: 12, background: 'var(--accent)', display:'inline-flex', alignItems:'center', justifyContent:'center' }}>
                    {Icon.plus('#fff')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Build/edit custom meal */}
      {showBuilder && (
        <BuildMealSheet
          initial={editingMeal}
          onClose={() => { setShowBuilder(false); setEditingMeal(null); }}
          onSave={saveCustomMeal}
        />
      )}

      {/* PDF import */}
      {showImport && (
        <PdfImportSheet
          onClose={() => setShowImport(false)}
          onImport={importFromPdf}
        />
      )}

      <TabBar active={tab} onChange={setTab}/>
    </div>
  );
}

// ───────────────────────── 6. PROGRESS ─────────────────────────
function ProgressScreen() {
  const [tab, setTab] = React.useState('progress');
  const bars = [40, 65, 50, 80, 55, 92, 70, 88, 75, 100, 82, 95];
  const [history, setHistory] = React.useState(readHistory());
  React.useEffect(() => {
    const update = () => setHistory(readHistory());
    window.addEventListener('fitflow_history_changed', update);
    return () => window.removeEventListener('fitflow_history_changed', update);
  }, []);
  const last30 = (kind) => history.filter(h => h.kind === kind).slice(-30);
  const medsHist = last30('meds');
  const foodHist = last30('food');
  const avgAdherence = medsHist.length
    ? Math.round(medsHist.reduce((s, e) => s + e.adherence, 0) / medsHist.length)
    : 0;
  const avgKcal = foodHist.length
    ? Math.round(foodHist.reduce((s, e) => s + e.kcal, 0) / foodHist.length)
    : 0;
  return (
    <div className="app">
      <div className="app-scroll">
        <div style={{ padding: '60px 16px 8px' }}>
          <div style={{ fontSize: 13, color: 'var(--fg-3)', fontWeight: 600 }}>Últimas 12 semanas</div>
          <h2 style={{ margin: '2px 0 0', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>Progresso</h2>
        </div>

        {/* Filter pills */}
        <div style={{ padding: '8px 16px 12px', display: 'flex', gap: 8, overflowX: 'auto' }}>
          {['Volume', 'Supino', 'Agachamento', 'Levantamento'].map((p,i)=>(
            <button key={i} className="badge" style={{
              padding: '8px 14px', fontSize: 12,
              background: i===1?'var(--fg-0)':'var(--bg-section)',
              color: i===1?'#fff':'var(--fg-1)', border: 0, flexShrink: 0,
            }}>{p}</button>
          ))}
        </div>

        {/* Big chart card */}
        <div style={{ padding: '0 16px' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>1RM estimado · Supino</div>
                <div className="big-num" style={{ marginTop: 4 }}>92 <small>kg</small></div>
                <div className="badge badge-accent" style={{ marginTop: 6 }}>+8% nas 12 semanas</div>
              </div>
            </div>
            <div className="chart">
              {bars.map((h,i)=>(
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div className={`chart__bar ${i===bars.length-3?'peak':''}`} style={{ height: h+'%', width: '100%' }}/>
                  <div className="chart__lbl">{i+1}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* PR cards */}
        <div style={{ padding: '12px 16px 0' }}>
          <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8, paddingLeft: 4 }}>Recordes pessoais</div>
          <div className="card" style={{ padding: 0 }}>
            {[
              { e: 'Supino reto', w: '92 kg', d: 'há 3 dias', up: '+4 kg' },
              { e: 'Agachamento livre', w: '120 kg', d: 'semana passada', up: '+5 kg' },
              { e: 'Levantamento terra', w: '140 kg', d: '2 sem atrás', up: '+10 kg' },
              { e: 'Desenvolvimento', w: '52 kg', d: 'hoje', up: '+2 kg' },
            ].map((p,i,arr)=>(
              <div key={i} className="list-row">
                <div style={{ width: 36, height: 36, borderRadius: 12, background: 'var(--accent-soft)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  {Icon.flame('var(--accent-deep)')}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="list-row__title">{p.e}</div>
                  <div className="list-row__sub">{p.d}</div>
                </div>
                <div className="list-row__right">
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{p.w}</div>
                  <div style={{ fontSize: 11, color: 'var(--accent-deep)', fontWeight: 600 }}>{p.up}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Body weight */}
        <div style={{ padding: '12px 16px 0' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Peso corporal</div>
                <div className="big-num" style={{ marginTop: 4 }}>78,4 <small>kg</small></div>
              </div>
              <svg width="120" height="60" viewBox="0 0 120 60">
                <polyline fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round"
                  points="0,45 15,42 30,38 45,32 60,30 75,28 90,22 105,18 120,12"/>
              </svg>
            </div>
          </div>
        </div>

        {/* History — meds adherence */}
        <div style={{ padding: '12px 16px 0' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Adesão · Medicamentos</div>
                <div className="big-num" style={{ marginTop: 4 }}>{avgAdherence}<small>%</small></div>
                <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 2 }}>
                  Média dos últimos {medsHist.length || 0} dia{medsHist.length === 1 ? '' : 's'} · até 30 dias
                </div>
              </div>
            </div>
            {medsHist.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--fg-3)', padding: '14px 0 4px', textAlign: 'center', lineHeight: 1.5 }}>
                Toque em <b>Começar novo dia</b> na tela de Medicamentos para salvar o primeiro registro aqui.
              </div>
            ) : (
              <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', margin: '0 -4px', paddingBottom: 4 }}>
                <div className="chart" style={{ height: 80, minWidth: medsHist.length * 22, gap: 6, paddingLeft: 4, paddingRight: 4 }}>
                  {medsHist.map((e, i) => (
                    <div key={i} style={{ minWidth: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      <div className="chart__bar" style={{
                        height: e.adherence + '%',
                        width: 16,
                        background: e.adherence >= 80 ? 'var(--accent)' : e.adherence >= 50 ? '#fbbf24' : '#ef4444',
                      }}/>
                      <div className="chart__lbl">{shortDate(e.date)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* History — calories */}
        <div style={{ padding: '12px 16px 0' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Calorias · Histórico</div>
                <div className="big-num" style={{ marginTop: 4 }}>{avgKcal.toLocaleString('pt-BR')}<small> kcal/dia</small></div>
                <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 2 }}>
                  Média dos últimos {foodHist.length || 0} dia{foodHist.length === 1 ? '' : 's'} · meta 2.000 · até 30 dias
                </div>
              </div>
            </div>
            {foodHist.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--fg-3)', padding: '14px 0 4px', textAlign: 'center', lineHeight: 1.5 }}>
                Toque em <b>Novo dia</b> no Diário alimentar para salvar o primeiro registro aqui.
              </div>
            ) : (
              <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', margin: '0 -4px', paddingBottom: 4 }}>
                <div className="chart" style={{ height: 80, position: 'relative', minWidth: foodHist.length * 22, gap: 6, paddingLeft: 4, paddingRight: 4 }}>
                  {/* Goal line at 100% (=2000kcal) */}
                  <div style={{ position: 'absolute', top: 0, left: 4, right: 4, borderTop: '1.5px dashed rgba(0,0,0,0.18)', pointerEvents: 'none' }}/>
                  {foodHist.map((e, i) => {
                    const pct = Math.min(100, Math.round((e.kcal / e.goal) * 100));
                    return (
                      <div key={i} style={{ minWidth: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <div className="chart__bar" style={{
                          height: pct + '%',
                          width: 16,
                          background: pct >= 90 ? 'var(--accent)' : pct >= 60 ? 'var(--accent)' : '#9ca3af',
                          opacity: pct >= 60 ? 1 : 0.7,
                        }}/>
                        <div className="chart__lbl">{shortDate(e.date)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <TabBar active={tab} onChange={setTab}/>
    </div>
  );
}

Object.assign(window, {
  OnboardingScreen, HomeScreen, PlanScreen,
  WorkoutFlow_A, WorkoutFlow_B, WorkoutFlow_C,
  FoodScreen, ProgressScreen, MedsScreen,
});
