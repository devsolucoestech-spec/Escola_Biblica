import { formatLongDate, formatShortDate } from "../data";

export function Lessons({ school, lessons, onOpen, onSchedule, onPending }) {
  const pending = lessons.filter((lesson) => lesson.status !== "fechada");
  const pendingCalls = pending.reduce((sum, lesson) => sum + ((lesson.callsTotal ?? 5) - (lesson.callsSent ?? 0)), 0);

  return (
    <div className="screen">
      <p className="kicker">{school.name} · aulas recentes</p>
      <h1>Aulas</h1>
      <p className="sub">A última aula, de {formatLongDate(lessons[0].date)}, está {lessons[0].status === "fechada" ? "fechada" : "em aberto"}.</p>

      <button className="row" onClick={onSchedule}>
        <span className="mark">turma</span>
        <span className="grow">
          <strong>Escala dos professores</strong>
          <span>Quem dá a aula em cada turma, domingo a domingo</span>
        </span>
      </button>

      <button className="banner" onClick={onPending}>
        <span>{pendingCalls} chamadas pendentes</span>
        <span>›</span>
      </button>
      <p className="sub">Em {pending.length} aulas que já passaram. Sem elas, o relatório fica incompleto.</p>

      {lessons.map((lesson) => {
        const sent = lesson.callsSent ?? (lesson.status === "fechada" ? lesson.callsTotal ?? 5 : 0);
        const total = lesson.callsTotal ?? 5;
        const ratio = lesson.status === "fechada"
          ? Math.round((lesson.present / lesson.expected) * 100)
          : Math.round((sent / total) * 100);
        return (
          <article className="card lesson-plain" key={lesson.id} style={{ marginTop: 12, padding: 16 }}>
            <div className="row" style={{ boxShadow: "none", padding: 0, margin: 0 }}>
              <span className="date-badge"><b>{new Date(`${lesson.date}T12:00:00`).getDate()}</b>dom</span>
              <span className="grow">
                <strong>Lição {lesson.number}</strong>
                <span>
                  {lesson.status === "fechada"
                    ? `${lesson.present} de ${lesson.expected} presentes`
                    : `${sent} de ${total} chamadas enviadas`}
                </span>
              </span>
              <button className="icon-btn" aria-label="Ações da aula" onClick={() => onOpen(lesson)}>•</button>
            </div>
            <span className="status">{lesson.status === "fechada" ? "Fechada" : "Em aberto"}</span>
            <div className="bar"><i style={{ width: `${ratio}%` }} /></div>
            {lesson.status !== "fechada" && (
              <button className="btn" style={{ marginTop: 12 }} onClick={() => onOpen(lesson, "call")}>Continuar</button>
            )}
            <p className="sub">{formatShortDate(lesson.date)}</p>
          </article>
        );
      })}

      <div className="legend" style={{ marginTop: 16 }}>
        <span><i style={{ background: "#3f6b4e" }} /> Presentes</span>
        <span><i style={{ background: "#8a6240" }} /> Visitantes</span>
        <span><i style={{ background: "#d6d3d1" }} /> Ausentes</span>
      </div>
    </div>
  );
}

export function LessonSheet({ lesson, onClose, onEdit, onCall, onActivity, onDelete }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Aula" onClick={(event) => event.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-head">
          <p className="kicker">Aula</p>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">×</button>
        </div>
        <div className="row" style={{ boxShadow: "none", paddingLeft: 0 }}>
          <span className="date-badge"><b>{new Date(`${lesson.date}T12:00:00`).getDate()}</b>dom</span>
          <span>
            <strong>Lição {lesson.number}</strong>
            <span>{formatLongDate(lesson.date)} · {lesson.callsSent ?? 0} de {lesson.callsTotal ?? 5} chamadas</span>
          </span>
        </div>
        <button className="choice" onClick={onEdit}><span className="grow"><strong>Editar aula</strong><small>Mudar o número da lição ou a data</small></span></button>
        <button className="choice" onClick={onCall}><span className="grow"><strong>Continuar a chamada</strong><small>{lesson.callsSent ?? 0} de {lesson.callsTotal ?? 5} chamadas enviadas</small></span></button>
        <button className="choice" onClick={onActivity}><span className="grow"><strong>Ações da equipe</strong><small>Tudo o que mudou nesta aula</small></span></button>
        <button className="btn-danger" onClick={onDelete}>Excluir aula</button>
        <button className="btn-ghost" onClick={onClose}>Fechar</button>
      </div>
    </div>
  );
}

export function Activity({ lesson, items, onBack }) {
  return (
    <div className="page">
      <div className="page-head">
        <button className="back" onClick={onBack} aria-label="Voltar">←</button>
        <h2>Ações da equipe</h2>
        <span style={{ width: 42 }} />
      </div>
      <article className="note">
        <strong>Lição {lesson.number} · {formatShortDate(lesson.date)}</strong>
        <span>Só o que aconteceu nesta aula: a criação, as chamadas de cada turma, as correções e o bloqueio.</span>
      </article>
      {items.map((item) => (
        <article className="note" key={item.id}>
          <strong>{item.text}</strong>
          <span>{item.detail} {item.at}</span>
        </article>
      ))}
      {items.length === 0 && <p className="sub">Nenhuma ação registrada nesta aula.</p>}
    </div>
  );
}
