import { account, formatLongDate } from "../data";

export function Overview({ school, lessons, classes, onSettings, onLesson }) {
  const closed = lessons.find((lesson) => lesson.status === "fechada") ?? lessons[lessons.length - 1];
  const ratio = Math.round((closed.present / closed.expected) * 100);
  const ranking = classes.map((item, index) => ({
    name: item.name,
    ratio: [100, 100, 66, 82, 50][index] ?? 70,
  }));

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <p className="kicker">Desempenho da escola</p>
          <h1>Geral</h1>
          <p className="sub">{school.name}</p>
        </div>
        <button className="avatar" onClick={onSettings}>{account.initials}</button>
      </div>
      <button className="row">
        <span className="mark">dia</span>
        <span className="grow">
          <strong>Última aula</strong>
          <span>{formatLongDate(closed.date)}</span>
        </span>
      </button>
      <article className="card" style={{ marginTop: 14, padding: 18 }}>
        <p className="kicker">Aproveitamento médio</p>
        <p className="big">{ratio}%</p>
        <p className="sub">na última aula</p>
        <div className="segment" style={{ marginTop: 16 }}>
          <button className="on" type="button">Aproveitamento</button>
          <button type="button">Presença</button>
        </div>
        <div className="chart" aria-hidden="true"><b>{ratio}%</b></div>
        <button className="row" onClick={() => onLesson(closed)}>
          <span className="mark">{closed.number}</span>
          <span className="grow">
            <strong>{formatLongDate(closed.date)}</strong>
            <span>{closed.present} de {closed.expected} presentes</span>
          </span>
          <strong>{ratio}%</strong>
        </button>
      </article>
      <p className="section-label">Números do período</p>
      <article className="note">
        <span>1 aula · {closed.expected} matriculados por aula · {closed.present} presentes por aula · {ratio}% de aproveitamento · oferta registrada no período</span>
      </article>
      <p className="section-label">Ranking das turmas</p>
      {ranking.map((item) => (
        <article className="note" key={item.name}>
          <strong>{item.name}</strong>
          <span>{item.ratio}% de aproveitamento</span>
        </article>
      ))}
      <button className="choice"><span className="grow"><strong>Ranking das turmas</strong><small>Presença, aproveitamento e a tabela por turma. Exporta em PDF.</small></span></button>
      <button className="choice"><span className="grow"><strong>Registro de frequência</strong><small>Cada aluno, aula por aula, no trimestre. PDF ou planilha.</small></span></button>
    </div>
  );
}
