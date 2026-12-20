import { useState } from "react";
import { Choice, Field, Page } from "../ui";
import { firstAndLast } from "../data";

const menus = [
  ["school", "Dados da escola"],
  ["departments", "Departamentos"],
  ["order", "Ordem das turmas"],
  ["campus", "Sede e congregações"],
  ["attendance", "Chamadas e pontuações"],
  ["registry", "Cadastros"],
  ["fields", "Campos do aluno"],
  ["admins", "Acesso administrativo"],
  ["classAccess", "Acesso de turma"],
  ["team", "Ações da equipe"],
  ["account", "Dados da conta"],
  ["plan", "Assinatura"],
];

export function Settings({ school, classes, departments, account, onBack, onChangeSchool }) {
  const [page, setPage] = useState(null);
  const [shortNames, setShortNames] = useState(false);
  const [orderMode, setOrderMode] = useState("turmas");
  const [teacherCall, setTeacherCall] = useState("separada");

  if (page === "attendance") {
    const sample = "Ana Beatriz Souza";
    return (
      <Page title="Chamadas e pontuações" onBack={() => setPage(null)}>
        <p className="section-label">Neste aparelho</p>
        <p className="sub">Só para você. Os outros administradores escolhem os deles.</p>
        <article className="note">
          <strong>Nome abreviado</strong>
          <span>Mostra sempre só o primeiro e o último nome na lista de chamada.</span>
          <div className="example">Desligado · {sample}</div>
          <div className="example">Ligado · {firstAndLast(sample)}</div>
          <button className={shortNames ? "switch on" : "switch"} aria-pressed={shortNames} onClick={() => setShortNames((value) => !value)} style={{ marginTop: 12 }}>
            <i />
          </button>
        </article>
        <p className="section-label">Ordem das turmas no resumo</p>
        <button className={orderMode === "turmas" ? "radio on" : "radio"} onClick={() => setOrderMode("turmas")}>
          <span><strong>Na ordem das turmas</strong><span>A da escola, definida em Ordem das turmas</span></span>
          <span className="dot" />
        </button>
        <button className={orderMode === "ranking" ? "radio on" : "radio"} onClick={() => setOrderMode("ranking")}>
          <span><strong>Por ranking</strong><span>Da turma com maior aproveitamento para a menor</span></span>
          <span className="dot" />
        </button>
        <p className="section-label">Chamada dos professores</p>
        <button className={teacherCall === "separada" ? "radio on" : "radio"} onClick={() => setTeacherCall("separada")}>
          <span><strong>Numa chamada separada</strong><span>Alguém faz a chamada dos professores e envia à parte</span></span>
          <span className="dot" />
        </button>
        <button className={teacherCall === "junto" ? "radio on" : "radio"} onClick={() => setTeacherCall("junto")}>
          <span><strong>Junto da turma</strong><span>O professor entra na lista da própria turma</span></span>
          <span className="dot" />
        </button>
      </Page>
    );
  }

  if (page === "school") {
    return (
      <Page title="Dados da escola" onBack={() => setPage(null)}>
        <Field label="Nome"><input value={school.name} onChange={(event) => onChangeSchool({ ...school, name: event.target.value })} /></Field>
        <Field label="Cidade"><input value={school.city} onChange={(event) => onChangeSchool({ ...school, city: event.target.value })} /></Field>
        <Field label="UF"><input value={school.state} onChange={(event) => onChangeSchool({ ...school, state: event.target.value })} /></Field>
      </Page>
    );
  }

  if (page === "order") {
    return (
      <Page title="Ordem das turmas" onBack={() => setPage(null)}>
        {classes.map((item, index) => (
          <article className="note" key={item.id}><strong>{index + 1}. {item.name}</strong><span>{item.ages}</span></article>
        ))}
      </Page>
    );
  }

  if (page === "departments") {
    return (
      <Page title="Departamentos" onBack={() => setPage(null)}>
        {departments.map((item) => <article className="note" key={item}><strong>{item}</strong></article>)}
      </Page>
    );
  }

  if (page === "plan") {
    return (
      <Page title="Assinatura" onBack={() => setPage(null)}>
        <article className="note">
          <strong>Período de teste</strong>
          <span>Restam {school.trialDays} dias. A escola continua com turmas, chamadas e relatórios até o fim do teste.</span>
        </article>
      </Page>
    );
  }

  if (page === "account") {
    return (
      <Page title="Dados da conta" onBack={() => setPage(null)}>
        <article className="note"><strong>{account.name}</strong><span>{account.email}</span></article>
      </Page>
    );
  }

  if (page) {
    const title = menus.find((item) => item[0] === page)?.[1] ?? "Ajustes";
    return (
      <Page title={title} onBack={() => setPage(null)}>
        <article className="note">
          <strong>{school.name}</strong>
          <span>Os dados de exemplo ficam neste navegador.</span>
        </article>
      </Page>
    );
  }

  const schoolItems = menus.slice(0, 7);
  const accessItems = menus.slice(7);
  return (
    <div className="page">
      <div className="page-head">
        <button className="back" onClick={onBack}>←</button>
        <h2>Ajustes</h2>
        <span style={{ width: 42 }} />
      </div>
      <p className="section-label">Escola</p>
      {schoolItems.map(([id, label]) => <Choice key={id} title={label} onClick={() => setPage(id)} />)}
      <p className="section-label">Acessos</p>
      {accessItems.map(([id, label]) => <Choice key={id} title={label} onClick={() => setPage(id)} />)}
    </div>
  );
}
