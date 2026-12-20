import { useState } from "react";
import { className, firstAndLast } from "../data";

export function Call({ lesson, classes, people, marks, shortNames, onToggle, onSend, onBack }) {
  const [classId, setClassId] = useState(null);
  const current = classes.find((item) => item.id === classId);
  const students = people.filter((item) => item.active && item.role === "aluno" && item.classId === classId);

  if (!current) {
    return (
      <div className="page">
        <div className="page-head">
          <button className="back" onClick={onBack}>←</button>
          <h2>Chamada · Lição {lesson.number}</h2>
          <span style={{ width: 42 }} />
        </div>
        <p className="sub">Escolha a turma. A chamada fica neste aparelho até você enviar.</p>
        {classes.map((item) => {
          const sent = Boolean(lesson.sent?.[item.id]);
          return (
            <button className="choice" key={item.id} onClick={() => setClassId(item.id)}>
              <span className="grow">
                <strong>{item.name}</strong>
                <small>{sent ? "Chamada enviada" : "Chamada em aberto"}</small>
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <button className="back" onClick={() => setClassId(null)}>←</button>
        <h2>{current.name}</h2>
        <span style={{ width: 42 }} />
      </div>
      <p className="sub">Lição {lesson.number}. Toque para marcar presente ou ausente.</p>
      {students.map((student) => {
        const state = marks[student.id] ?? "";
        const label = shortNames ? firstAndLast(student.name) : student.name;
        return (
          <div className="call-person" key={student.id}>
            <span className="grow"><strong>{label}</strong><span>{className(classes, student.classId)}</span></span>
            <div className="states">
              <button className={state === "presente" ? "on-presente" : ""} onClick={() => onToggle(student.id, "presente")}>Presente</button>
              <button className={state === "ausente" ? "on-ausente" : ""} onClick={() => onToggle(student.id, "ausente")}>Ausente</button>
            </div>
          </div>
        );
      })}
      <button className="btn" style={{ marginTop: 16 }} onClick={() => onSend(current.id)}>Enviar chamada</button>
    </div>
  );
}
