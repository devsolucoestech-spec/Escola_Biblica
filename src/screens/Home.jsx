import { account, formatShortDate, greeting, weekdayLabel } from "../data";

export function Home({ school, lessons, notes, birthdays, onLessons, onContinue, onSettings, onNote }) {
  const open = lessons.find((lesson) => lesson.status !== "fechada") ?? lessons[0];
  const sent = open.callsSent ?? 0;
  const total = open.callsTotal ?? 5;
  const ratio = total ? Math.round((sent / total) * 100) : 0;

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <p className="kicker">{weekdayLabel()}</p>
          <h1>{greeting()}, {account.name.split(" ")[0]}</h1>
          <p className="sub">{school.name}</p>
        </div>
        <button className="avatar" onClick={onSettings} aria-label="Dados da conta">{account.initials}</button>
      </div>

      <article className="lesson-card">
        <span className="pill">Aula de {formatShortDate(open.date)} · {open.status === "aberta" ? "pendente" : open.status}</span>
        <h2>Lição {open.number}</h2>
        <p className="meta">{formatShortDate(open.date)} · {school.classCount} turmas · {open.expected} matriculados</p>
        <div className="progress-label">
          <span>{sent} de {total} chamadas enviadas</span>
          <span>{ratio}%</span>
        </div>
        <div className="bar"><i style={{ width: `${ratio}%` }} /></div>
        <p className="hint">Falta concluir a chamada para fechar a aula</p>
        <button className="btn-light" onClick={() => onContinue(open)}>Continuar chamadas ›</button>
      </article>

      <button className="link-row" onClick={onLessons}>Ver todas as aulas ›</button>

      <div className="section-head">
        <div>
          <p className="section-label">Preparo das aulas</p>
          <h2>Suas últimas anotações</h2>
        </div>
        <button className="icon-btn" onClick={onNote} aria-label="Nova nota">✎</button>
      </div>
      {notes.map((note) => (
        <button className="note" key={note.id} onClick={onNote}>
          <strong>{note.title}</strong>
          <span>{note.body}</span>
        </button>
      ))}

      <button className="note" onClick={onLessons}>
        <strong>Aniversariantes da semana</strong>
        <span>{birthdays.length ? birthdays.map((item) => item.name.split(" ")[0]).join(", ") : "Ninguém esta semana"}</span>
      </button>
    </div>
  );
}
