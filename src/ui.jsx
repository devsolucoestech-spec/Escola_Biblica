export function Icon({ name }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8" };
  if (name === "home") return <svg {...common}><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" /></svg>;
  if (name === "calendar") return <svg {...common}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>;
  if (name === "list") return <svg {...common}><path d="M8 7h12M8 12h12M8 17h12" /><path d="M4 7h.01M4 12h.01M4 17h.01" /></svg>;
  if (name === "chart") return <svg {...common}><path d="M5 19V10M12 19V5M19 19v-7" /></svg>;
  if (name === "plus") return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
  return null;
}

export function BottomNav({ tab, onTab, onCreate }) {
  const items = [
    ["home", "Início", "home"],
    ["lessons", "Aulas", "calendar"],
    ["people", "Cadastros", "list"],
    ["overview", "Geral", "chart"],
  ];
  return (
    <nav className="nav" aria-label="Principal">
      {items.map(([id, label, icon]) => (
        <button key={id} className={tab === id ? "on" : ""} onClick={() => onTab(id)}>
          <Icon name={icon} />
          {label}
        </button>
      ))}
      <button className="plus" aria-label="Cadastro rápido" onClick={onCreate}>
        <Icon name="plus" />
      </button>
    </nav>
  );
}

export function Sheet({ title, kicker, onClose, children }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(event) => event.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-head">
          <div>
            {kicker && <p className="kicker">{kicker}</p>}
            <h2>{title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Choice({ title, detail, onClick }) {
  return (
    <button className="choice" onClick={onClick}>
      <span className="mark">›</span>
      <span className="grow">
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </span>
    </button>
  );
}

export function Page({ title, onBack, children }) {
  return (
    <div className="page">
      <div className="page-head">
        <button className="back" onClick={onBack} aria-label="Voltar">←</button>
        <h2>{title}</h2>
        <span style={{ width: 42 }} />
      </div>
      {children}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
