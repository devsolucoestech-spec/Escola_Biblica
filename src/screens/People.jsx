import { useMemo, useState } from "react";
import { className } from "../data";

export function People({ school, classes, people, onMore, onInactive, onExport, onOpen }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("aluno");
  const [classId, setClassId] = useState("todas");
  const counts = {
    turma: classes.length,
    aluno: people.filter((item) => item.role === "aluno" && item.active).length,
    professor: people.filter((item) => item.role === "professor" && item.active).length,
  };
  const visible = useMemo(() => {
    return people
      .filter((item) => item.active && (role === "turma" ? false : item.role === role))
      .filter((item) => classId === "todas" || item.classId === classId)
      .filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [people, role, classId, query]);

  const groups = visible.reduce((map, item) => {
    const letter = item.name[0].toUpperCase();
    map[letter] = map[letter] ? [...map[letter], item] : [item];
    return map;
  }, {});

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <p className="kicker">{school.name}</p>
          <h1>Cadastros</h1>
          <p className="sub">Turmas, alunos e professores</p>
        </div>
        <div className="tools">
          <button className="icon-btn" aria-label="Cadastros inativos" onClick={onInactive}>in</button>
          <button className="icon-btn" aria-label="Baixar planilha" onClick={onExport}>↓</button>
          <button className="icon-btn" aria-label="Mais opções" onClick={onMore}>⋮</button>
        </div>
      </div>
      <input className="search" placeholder="Buscar pessoa ou turma" value={query} onChange={(event) => setQuery(event.target.value)} />
      <div className="tabs">
        <button className={role === "turma" ? "tab on" : "tab"} onClick={() => setRole("turma")}>Turmas · {counts.turma}</button>
        <button className={role === "aluno" ? "tab on" : "tab"} onClick={() => setRole("aluno")}>Alunos · {counts.aluno}</button>
        <button className={role === "professor" ? "tab on" : "tab"} onClick={() => setRole("professor")}>Professores · {counts.professor}</button>
      </div>
      <div className="pair" style={{ marginTop: 14 }}>
        <button className="mini" onClick={() => setQuery("")}>
          <span>Aniversários</span>
          <strong>{people.filter((item) => item.active && item.birthday?.slice(5, 7) === "12").length} em dezembro</strong>
        </button>
        <button className="mini">
          <span>Ausentes</span>
          <strong>Nas últimas 3 aulas</strong>
        </button>
      </div>

      {role === "turma" ? (
        classes.map((item) => (
          <button className="person" key={item.id} onClick={() => onOpen({ type: "class", id: item.id })}>
            <span className="mark">{item.name.slice(0, 1)}</span>
            <span className="grow">
              <strong>{item.name}</strong>
              <span>{item.ages} · {people.filter((person) => person.classId === item.id && person.role === "aluno" && person.active).length} alunos</span>
            </span>
          </button>
        ))
      ) : (
        <>
          <p className="section-label">Filtrar por turma</p>
          <div className="chips">
            <button className={classId === "todas" ? "chip on" : "chip"} onClick={() => setClassId("todas")}>Todas</button>
            {classes.map((item) => (
              <button key={item.id} className={classId === item.id ? "chip on" : "chip"} onClick={() => setClassId(item.id)}>{item.name}</button>
            ))}
          </div>
          {Object.entries(groups).map(([letter, items]) => (
            <div key={letter}>
              <p className="letter">{letter}</p>
              {items.map((item) => (
                <button className="person" key={item.id} onClick={() => onOpen({ type: "person", id: item.id })}>
                  <span className="mark">{item.name.slice(0, 1)}</span>
                  <span className="grow">
                    <strong>{item.name}</strong>
                    <span>{className(classes, item.classId)}</span>
                  </span>
                </button>
              ))}
            </div>
          ))}
          {visible.length === 0 && <p className="sub">Nenhuma pessoa com esse filtro.</p>}
        </>
      )}
    </div>
  );
}
