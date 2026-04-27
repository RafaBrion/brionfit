// food-extras.jsx — Custom saved meals + PDF diet import

// ───────────────────────── Custom saved meals (persistence) ─────────────────────────
function readCustomMeals() {
  try { return JSON.parse(localStorage.getItem('fitflow_custom_meals') || '[]'); }
  catch { return []; }
}
function writeCustomMeals(arr) {
  try { localStorage.setItem('fitflow_custom_meals', JSON.stringify(arr)); } catch {}
  window.dispatchEvent(new CustomEvent('fitflow_custom_meals_changed'));
}

function useCustomMeals() {
  const [meals, setMeals] = React.useState(readCustomMeals());
  React.useEffect(() => {
    const update = () => setMeals(readCustomMeals());
    window.addEventListener('fitflow_custom_meals_changed', update);
    return () => window.removeEventListener('fitflow_custom_meals_changed', update);
  }, []);
  return [meals, (next) => { writeCustomMeals(typeof next === 'function' ? next(meals) : next); }];
}

// ───────────────────────── Build-meal sheet (create/edit a saved meal) ─────────────────────────
function BuildMealSheet({ initial, onClose, onSave }) {
  const [name, setName] = React.useState(initial?.name || '');
  const [items, setItems] = React.useState(initial?.items || []);
  const [draft, setDraft] = React.useState({ n: '', p: '', k: '' });

  const addItem = () => {
    if (!draft.n.trim() || !draft.k) return;
    setItems(arr => [...arr, {
      id: Date.now() + Math.random(),
      n: draft.n.trim(),
      p: draft.p.trim() || '— · — · —',
      k: parseInt(draft.k, 10) || 0,
    }]);
    setDraft({ n: '', p: '', k: '' });
  };
  const removeItem = (id) => setItems(arr => arr.filter(x => x.id !== id));
  const totalKcal = items.reduce((s, x) => s + x.k, 0);

  const save = () => {
    if (!name.trim() || items.length === 0) return;
    onSave({
      id: initial?.id || ('cm_' + Date.now()),
      name: name.trim(),
      items,
      kcal: totalKcal,
      createdAt: Date.now(),
    });
  };

  return (
    <SheetShell onClose={onClose}>
      <div style={{ padding: '4px 16px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{initial ? 'Editar refeição' : 'Nova refeição salva'}</div>
          <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 2 }}>Crie um template para reutilizar</div>
        </div>
        <button onClick={onClose} style={{ background: 'transparent', border: 0, padding: 4 }} aria-label="Fechar">
          {Icon.x('var(--fg-2)')}
        </button>
      </div>

      <div style={{ padding: '0 16px' }}>
        <FormLabel>Nome da refeição</FormLabel>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Ex.: Café reforçado, Jantar low-carb"
          style={inputStyle}
        />
      </div>

      <div style={{ padding: '14px 16px 4px' }}>
        <FormLabel>Itens</FormLabel>
        {items.length === 0 && (
          <div style={{ fontSize: 12, color: 'var(--fg-3)', padding: '8px 0' }}>
            Nenhum item ainda. Adicione abaixo.
          </div>
        )}
        {items.map((it) => (
          <div key={it.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 0', borderBottom: '1px solid var(--separator)',
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{it.n}</div>
              <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 2 }}>{it.p}</div>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{it.k} kcal</div>
            <button onClick={() => removeItem(it.id)} style={{
              width: 24, height: 24, background: 'transparent', border: 0, padding: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }} aria-label="Remover">
              <span style={{ width: 14, height: 14, display: 'inline-block' }}>{Icon.trash('var(--fg-3)')}</span>
            </button>
          </div>
        ))}
      </div>

      {/* Quick-add row */}
      <div style={{ padding: '10px 16px', background: 'var(--bg-section)', margin: '10px 16px 0', borderRadius: 14 }}>
        <FormLabel>Adicionar item</FormLabel>
        <input
          value={draft.n}
          onChange={e => setDraft(d => ({ ...d, n: e.target.value }))}
          placeholder="Nome (ex.: Frango grelhado · 150g)"
          style={inputStyle}
        />
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input
            value={draft.p}
            onChange={e => setDraft(d => ({ ...d, p: e.target.value }))}
            placeholder="Macros (ex.: 30p · 0c · 5g)"
            style={{ ...inputStyle, flex: 2 }}
          />
          <input
            value={draft.k}
            onChange={e => setDraft(d => ({ ...d, k: e.target.value.replace(/\D/g, '') }))}
            placeholder="kcal"
            inputMode="numeric"
            style={{ ...inputStyle, flex: 1 }}
          />
        </div>
        <button onClick={addItem} className="btn-secondary" style={{ width: '100%', marginTop: 10 }}>
          {Icon.plus()} Adicionar item
        </button>
      </div>

      <div style={{ padding: '14px 16px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--fg-2)' }}>
          {items.length} item{items.length === 1 ? '' : 's'} · <b>{totalKcal} kcal</b> total
        </div>
      </div>

      <div style={{ padding: '4px 16px 16px' }}>
        <button
          onClick={save}
          disabled={!name.trim() || items.length === 0}
          className="btn-primary"
          style={{ width: '100%', opacity: (!name.trim() || items.length === 0) ? 0.4 : 1 }}
        >
          Salvar refeição
        </button>
      </div>
    </SheetShell>
  );
}

// ───────────────────────── PDF Import sheet ─────────────────────────
let pdfJsLoaded = null;
function ensurePdfJs() {
  if (pdfJsLoaded) return pdfJsLoaded;
  pdfJsLoaded = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js';
    s.onload = () => {
      const lib = window['pdfjs-dist/build/pdf'] || window.pdfjsLib;
      if (lib && lib.GlobalWorkerOptions) {
        lib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
      }
      resolve(lib);
    };
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return pdfJsLoaded;
}

async function extractPdfText(file) {
  const lib = await ensurePdfJs();
  if (!lib) throw new Error('Falha ao carregar pdf.js');
  const buf = await file.arrayBuffer();
  const pdf = await lib.getDocument({ data: buf }).promise;
  let allText = '';
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const lineMap = {};
    content.items.forEach(it => {
      const y = Math.round(it.transform[5]);
      if (!lineMap[y]) lineMap[y] = [];
      lineMap[y].push(it.str);
    });
    const ys = Object.keys(lineMap).map(Number).sort((a,b)=>b-a);
    ys.forEach(y => { allText += lineMap[y].join(' ') + '\n'; });
    allText += '\n';
  }
  return allText;
}

// Heuristic parser for Brazilian nutrition plans
const MEAL_HEADER_REGEX = /^\s*(?:refei[çc][aã]o\s*\d+|caf[eé]\s*da\s*manh[aã]|caf[eé]|lanche\s*da\s*manh[aã]|lanche\s*da\s*tarde|lanche|almo[çc]o|jantar|ceia|p[oó]s[\s-]*treino|pr[eé][\s-]*treino)\b[^\n]*$/i;

function parseDietText(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const meals = [];
  let cur = null;
  const pushCurrent = () => {
    if (cur && cur.items.length) meals.push(cur);
  };
  for (const line of lines) {
    if (MEAL_HEADER_REGEX.test(line)) {
      pushCurrent();
      // Normalize meal name
      const nameRaw = line.replace(/[:—–-].*$/, '').trim();
      cur = { name: nameRaw, items: [] };
      continue;
    }
    if (!cur) continue;
    // Skip headers like "Opção 1", page footers, etc
    if (/^(op[çc][aã]o|substitui[çc][aã]o|observa[çc][aã]o|obs|t[oó]nico|---)/i.test(line)) continue;
    if (line.length < 3) continue;

    // Try to extract kcal if present (e.g. "200 kcal", "(180 kcal)")
    const kcalMatch = line.match(/(\d{2,4})\s*k?cal/i);
    let k = kcalMatch ? parseInt(kcalMatch[1], 10) : null;
    // If no kcal found, estimate from quantity (rough)
    if (!k) {
      // rough heuristic by word count
      k = Math.max(40, Math.min(400, line.length * 3));
    }
    // Try to extract macros (e.g. "30g prot", "20g de proteína")
    const protM = line.match(/(\d+)\s*g?\s*(?:de\s*)?prote/i);
    const carbM = line.match(/(\d+)\s*g?\s*(?:de\s*)?carb/i);
    const fatM = line.match(/(\d+)\s*g?\s*(?:de\s*)?(?:gord|fat|lip)/i);
    const p = protM ? `${protM[1]}p` : '—p';
    const c = carbM ? `${carbM[1]}c` : '—c';
    const f = fatM ? `${fatM[1]}g` : '—g';

    // Clean up the food name — strip trailing kcal/macro tokens
    let cleanName = line
      .replace(/\(?\s*\d{2,4}\s*k?cal\s*\)?/ig, '')
      .replace(/\d+\s*g?\s*(?:de\s*)?(?:prote[íi]nas?|carboidratos?|gorduras?|lip[íi]deos?|fat)/ig, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[•·\-–\*\d]+[\.\)]?\s*/, '')
      .trim();
    if (cleanName.length < 2) continue;
    if (cleanName.length > 90) cleanName = cleanName.slice(0, 88) + '…';

    cur.items.push({
      id: Date.now() + Math.random(),
      n: cleanName,
      p: `${p} · ${c} · ${f}`,
      k,
    });
  }
  pushCurrent();
  return meals;
}

function PdfImportSheet({ onClose, onImport }) {
  const [stage, setStage] = React.useState('upload'); // upload | parsing | preview | error
  const [parsed, setParsed] = React.useState([]);
  const [error, setError] = React.useState('');
  const [filename, setFilename] = React.useState('');
  const fileRef = React.useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    setStage('parsing');
    try {
      const text = await extractPdfText(file);
      const meals = parseDietText(text);
      if (meals.length === 0) {
        setError('Não consegui identificar refeições neste PDF. Tente um plano com cabeçalhos como "Café da manhã", "Almoço" etc.');
        setStage('error');
        return;
      }
      setParsed(meals);
      setStage('preview');
    } catch (err) {
      console.error(err);
      setError('Falha ao ler o PDF: ' + (err?.message || 'erro desconhecido'));
      setStage('error');
    }
  };

  const importAll = () => {
    onImport(parsed);
  };

  return (
    <SheetShell onClose={onClose}>
      <div style={{ padding: '4px 16px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Importar dieta do nutricionista</div>
          <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 2 }}>
            Envie o PDF do seu plano alimentar
          </div>
        </div>
        <button onClick={onClose} style={{ background: 'transparent', border: 0, padding: 4 }} aria-label="Fechar">
          {Icon.x('var(--fg-2)')}
        </button>
      </div>

      {stage === 'upload' && (
        <div style={{ padding: '4px 16px 16px' }}>
          <button
            onClick={() => fileRef.current?.click()}
            style={{
              width: '100%',
              padding: '32px 16px',
              border: '2px dashed rgba(0,0,0,0.15)',
              borderRadius: 16,
              background: 'var(--bg-section)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
              cursor: 'pointer',
            }}
          >
            <div style={{
              width: 56, height: 56, borderRadius: 28,
              background: 'var(--accent-soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ width: 24, height: 24, color: 'var(--accent-deep)', display:'inline-block' }}>
                {Icon.upload('var(--accent-deep)')}
              </span>
            </div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>Selecionar PDF</div>
            <div style={{ fontSize: 12, color: 'var(--fg-3)', textAlign: 'center', lineHeight: 1.5, maxWidth: 240 }}>
              Funciona melhor com planos que têm <b>"Café da manhã"</b>, <b>"Almoço"</b>, etc. como cabeçalhos
            </div>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFile}
            style={{ display: 'none' }}
          />
          <div style={{ fontSize: 11, color: 'var(--fg-3)', textAlign: 'center', marginTop: 12, lineHeight: 1.5 }}>
            Tudo é processado localmente no seu aparelho. Nenhum dado é enviado pra servidor.
          </div>
        </div>
      )}

      {stage === 'parsing' && (
        <div style={{ padding: '40px 16px', textAlign: 'center' }}>
          <div style={{
            width: 40, height: 40, margin: '0 auto 12px',
            border: '3px solid var(--bg-section)',
            borderTopColor: 'var(--accent)',
            borderRadius: 20,
            animation: 'spin 0.8s linear infinite',
          }}/>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Analisando o PDF...</div>
          <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 4 }}>{filename}</div>
        </div>
      )}

      {stage === 'error' && (
        <div style={{ padding: '0 16px 16px' }}>
          <div style={{ padding: 14, background: '#fee2e2', borderRadius: 12, fontSize: 13, color: '#991b1b' }}>
            {error}
          </div>
          <button onClick={() => setStage('upload')} className="btn-secondary" style={{ width: '100%', marginTop: 12 }}>
            Tentar outro arquivo
          </button>
        </div>
      )}

      {stage === 'preview' && (
        <div>
          <div style={{ padding: '0 16px 8px' }}>
            <div style={{ fontSize: 12, color: 'var(--fg-3)' }}>
              <b>{filename}</b> — encontrei <b>{parsed.length} refei{parsed.length === 1 ? 'ção' : 'ções'}</b>{' '}
              ({parsed.reduce((s, m) => s + m.items.length, 0)} itens). Confira antes de importar:
            </div>
          </div>
          <div style={{ padding: '0 16px', maxHeight: 320, overflowY: 'auto' }}>
            {parsed.map((m, i) => (
              <div key={i} className="card" style={{ marginBottom: 8 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{m.name}</div>
                {m.items.map((it) => (
                  <div key={it.id} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '6px 0', fontSize: 12,
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 500 }}>{it.n}</div>
                      <div style={{ fontSize: 10, color: 'var(--fg-3)', marginTop: 1 }}>{it.p}</div>
                    </div>
                    <div style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--fg-2)' }}>~{it.k} kcal</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ padding: '12px 16px 16px' }}>
            <button onClick={importAll} className="btn-primary" style={{ width: '100%' }}>
              Importar como refeições salvas
            </button>
            <button onClick={() => setStage('upload')} className="btn-tertiary" style={{ width: '100%', marginTop: 6 }}>
              Voltar
            </button>
          </div>
        </div>
      )}
    </SheetShell>
  );
}

// ───────────────────────── Helpers used above ─────────────────────────
function SheetShell({ children, onClose }) {
  return (
    <div onClick={onClose} style={{
      position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 60,
      display: 'flex', alignItems: 'flex-end',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', background: '#fff', borderRadius: '20px 20px 0 0',
        maxHeight: '85%', overflowY: 'auto', paddingBottom: 24,
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(0,0,0,0.15)' }}/>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormLabel({ children }) {
  return (
    <div style={{
      fontSize: 11, color: 'var(--fg-3)', fontWeight: 600,
      textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6,
    }}>{children}</div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid var(--separator)',
  borderRadius: 10,
  font: 'inherit',
  fontSize: 14,
  background: '#fff',
  outline: 'none',
  boxSizing: 'border-box',
};

// Inject spinner keyframes once
if (typeof document !== 'undefined' && !document.getElementById('fitflow-extras-css')) {
  const style = document.createElement('style');
  style.id = 'fitflow-extras-css';
  style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
  document.head.appendChild(style);
}

Object.assign(window, {
  useCustomMeals,
  readCustomMeals,
  writeCustomMeals,
  BuildMealSheet,
  PdfImportSheet,
  SheetShell,
});
