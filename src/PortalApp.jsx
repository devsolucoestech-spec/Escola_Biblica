import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Bold,
  Cake,
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Download,
  Edit3,
  FileText,
  Gift,
  GraduationCap,
  Heading2,
  Home,
  Italic,
  List,
  ListChecks,
  ListOrdered,
  Lock,
  Menu,
  MoreVertical,
  Plus,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  Trash2,
  Underline,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  account,
  canAccess,
  canViewScreen,
  className as lessonClassName,
  formatShortDate,
  headerDateLabel,
  groupById,
  initialsFrom,
  initialClasses,
  initialGroups,
  initialActivity,
  initialLessonNotes,
  initialLessons,
  initialPeople,
  initialSchool,
  permissionCatalog,
} from "./data";
import { Login } from "./screens/Login";
import { ProfileScreen } from "./screens/Profile";
import { AppHeader, BootScreen, Sidebar, AvatarFace } from "./shell";
import { AVATAR_OPTIONS, randomAvatarId } from "./avatars";

const THEME_KEY = "sas.theme";

function readTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "black" ? "black" : "light";
  } catch {
    return "light";
  }
}

document.documentElement.dataset.theme = readTheme();

const PLATFORM_ITEMS = [
  ["home", "Início", Home],
  ["lessons", "Aulas", CalendarDays],
  ["classes", "Turmas", Menu],
];

const GOVERNANCE_ITEMS = [
  ["people", "Pessoas", Users],
  ["groups", "Grupos", Shield],
  ["finance", "Financeiro", CircleDollarSign],
  ["overview", "Visão geral", BarChart3],
  ["settings", "Ajustes", Settings],
];

const PROFILE_KEY = "sas.profile";
const CHURCH_KEY = "sas.church";

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadChurch() {
  try {
    const raw = localStorage.getItem(CHURCH_KEY);
    return raw ? { ...initialSchool, ...JSON.parse(raw) } : initialSchool;
  } catch {
    return initialSchool;
  }
}

function Avatar({ name, small = false }) {
  return <span className={small ? "d-avatar small" : "d-avatar"}>{name.slice(0, 1)}</span>;
}

function PageTitle({ eyebrow, title, subtitle, actions, onBack }) {
  return (
    <header className="desktop-title">
      <div>
        {onBack && (
          <button type="button" className="page-back" onClick={onBack}>
            <ChevronLeft size={16} />
            Voltar
          </button>
        )}
        {eyebrow && <p className="d-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="title-actions">{actions}</div>}
    </header>
  );
}

function chartDateLabel(iso) {
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  const month = new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(date).replace(/\./g, "").trim();
  return `${date.getDate()} ${month}`;
}

function attendanceRatio(present, expected) {
  const total = Number(expected) || 0;
  if (!total) return 0;
  return Math.floor(((Number(present) || 0) / total) * 100);
}

function schoolPulse(lessons) {
  const closed = [...lessons]
    .filter((item) => item.status === "fechada" && Number(item.expected) > 0)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || Number(a.number) - Number(b.number));
  const presentSum = closed.reduce((sum, item) => sum + (Number(item.present) || 0), 0);
  const expectedSum = closed.reduce((sum, item) => sum + (Number(item.expected) || 0), 0);
  const latest = closed[closed.length - 1];
  return {
    presentPerLesson: closed.length ? Math.round(presentSum / closed.length) : 0,
    ratio: attendanceRatio(presentSum, expectedSum),
    latestPresent: latest ? Number(latest.present) || 0 : 0,
    latestRatio: latest ? attendanceRatio(latest.present, latest.expected) : 0,
    latestDate: latest ? chartDateLabel(latest.date) : "",
    latestNumber: latest?.number,
  };
}

function Chart({ ratio = 82, label, caption = "22 nov", tall = false, horizontal = false, tick = "L8" }) {
  const text = label ?? `${ratio}%`;
  if (horizontal) {
    return (
      <div className="horizontal-chart">
        <div className="h-grid"><i /><i /><i /><i /></div>
        <div className="h-bar" style={{ "--bar": `${ratio}%` }}><b>{text}</b></div>
        <span>{tick}</span>
      </div>
    );
  }
  return (
    <div className={tall ? "line-chart tall" : "line-chart"}>
      <div className="chart-grid"><i /><i /><i /></div>
      <div className="chart-point"><b>{text}</b><i /></div>
      <span>{caption}</span>
    </div>
  );
}

function PerformanceSwitch({ metric, onChange }) {
  return (
    <div className="segmented small">
      <button type="button" className={metric === "aproveitamento" ? "on" : ""} aria-pressed={metric === "aproveitamento"} onClick={() => onChange("aproveitamento")}>Aproveitamento</button>
      <button type="button" className={metric === "presenca" ? "on" : ""} aria-pressed={metric === "presenca"} onClick={() => onChange("presenca")}>Presença</button>
    </div>
  );
}

function Stat({ label, value, accent }) {
  return (
    <div className="summary-stat">
      <small>{label}</small>
      <strong className={accent ? "accent" : ""}>{value}</strong>
    </div>
  );
}

function PendingLessonCard({ lessons, classCount, onNavigate, onContinue }) {
  const lesson = lessons
    .filter((item) => item.status !== "fechada")
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];

  if (!lesson) {
    return (
      <article className="home-lesson">
        <span className="lesson-state">● Chamadas em dia</span>
        <h2>Nenhuma aula pendente</h2>
        <p>Todas as chamadas das aulas cadastradas foram enviadas.</p>
        <div className="lesson-bottom">
          <span>Cadastre a próxima aula quando quiser</span>
          <div>
            <button className="white-action" onClick={() => onNavigate("lessons")}>Ver todas as aulas <ChevronRight size={16} /></button>
          </div>
        </div>
      </article>
    );
  }

  const { total, sentCount } = callProgress(lesson, classCount);
  const pct = total ? Math.round((sentCount / total) * 100) : 0;
  const day = formatShortDate(lesson.date);
  return (
    <article className="home-lesson">
      <span className="lesson-state">● Aula de {day} · pendente</span>
      <h2>{lesson.title?.trim() || `Lição ${lesson.number}`}</h2>
      <p>{day} · {total} {total === 1 ? "turma" : "turmas"} · {lesson.expected} matriculados</p>
      <div className="home-progress"><span>{sentCount} de {total} chamadas enviadas</span><b>{pct}%</b></div>
      <div className="thin-progress"><i style={{ width: `${pct}%` }} /></div>
      <div className="lesson-bottom">
        <span>Falta concluir a chamada para fechar a aula</span>
        <div>
          <button className="white-action" onClick={() => (onContinue ? onContinue(lesson) : onNavigate("lessons"))}>Continuar chamadas <ChevronRight size={16} /></button>
          <button className="dark-action" onClick={() => onNavigate("lessons")}>Ver todas as aulas</button>
        </div>
      </div>
    </article>
  );
}

function HomeScreen({ lessons, notes, classCount, onNavigate, onContinue, onOpenNotes, viewer }) {
  const [metric, setMetric] = useState("aproveitamento");
  const pulse = schoolPulse(lessons);
  const presence = metric === "presenca";
  const featured = notes[notes.length - 1];
  const featuredLesson = featured?.visibility === "shared"
    ? lessons.find((item) => item.id === featured.lessonId)
    : null;
  function openNotes(compose) {
    onOpenNotes(null, compose);
  }
  return (
    <div className="desktop-page page-enter">
      <PageTitle
        eyebrow={headerDateLabel()}
        title={`Boa noite, ${viewer.name.split(" ")[0]}`}
      />
      <div className="home-layout">
        <main>
          <PendingLessonCard lessons={lessons} classCount={classCount} onNavigate={onNavigate} onContinue={onContinue} />
          <div className="section-title-row">
            <div><p className="d-eyebrow">Última aula</p><h2>Como a escola está indo</h2></div>
            <button className="outline-button" onClick={() => onNavigate("overview")}>Abrir visão geral</button>
          </div>
          <article className="analytics-card">
            <div className="stats-row">
              <Stat label="Presentes por aula" value={String(pulse.presentPerLesson)} accent={presence} />
              <Stat label="Média da escola" value={`${pulse.ratio}%`} accent={!presence} />
              <Stat label="Visitantes/aula" value="0" />
              <Stat label="Oferta no período" value="R$ 10,75" />
            </div>
            <PerformanceSwitch metric={metric} onChange={setMetric} />
            <Chart
              label={presence ? String(pulse.latestPresent) : `${pulse.latestRatio}%`}
              caption={pulse.latestDate}
            />
          </article>
        </main>
        <aside className="home-aside">
          <div className="aside-head">
            <div><p className="d-eyebrow">Preparo das aulas</p><h3>Últimas anotações</h3></div>
            <button type="button" className="round-icon" aria-label="Abrir minhas notas" onClick={() => openNotes(false)}><Edit3 size={17} /></button>
          </div>
          <article className="note-stack">
            <h3>{featured?.title || "Minhas notas"}</h3>
            <p>{notePlainPreview(featured?.body) || "Escreva o preparo das aulas aqui."}{featured ? (featuredLesson ? ` Lição ${featuredLesson.number}.` : " Só você vê.") : ""}</p>
            <button type="button" onClick={() => openNotes(true)}><Plus size={14} /> Escrever uma nota</button>
          </article>
          <article className="birthday-card">
            <p className="d-eyebrow">Aniversariantes da semana</p>
            <h3>Tem gente pra<br />parabenizar 🎉</h3>
            <div className="birthday-person"><Avatar name="Marina" small /><span><b>Marina</b><small>Terça, 15/12</small></span></div>
            <button onClick={() => onNavigate("people")}>Ver aniversariantes do mês</button>
          </article>
        </aside>
      </div>
    </div>
  );
}

function lessonWeekday(iso) {
  const label = new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(new Date(`${iso}T12:00:00`));
  return label.replace(".", "").slice(0, 3).toUpperCase();
}

function lessonMonthHeading(iso) {
  const date = new Date(`${iso}T12:00:00`);
  const month = new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(date);
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`;
}

function lessonGroups(lessons) {
  const sorted = [...lessons].sort((a, b) => String(b.date).localeCompare(String(a.date)) || Number(b.number) - Number(a.number));
  const groups = [];
  for (const lesson of sorted) {
    const key = String(lesson.date).slice(0, 7);
    const last = groups[groups.length - 1];
    if (!last || last.key !== key) groups.push({ key, label: lessonMonthHeading(lesson.date), items: [lesson] });
    else last.items.push(lesson);
  }
  return groups;
}

function callProgress(lesson, classCount) {
  const total = lesson?.classId ? 1 : classCount;
  const sent = lesson?.sent ?? {};
  const recorded = Object.values(sent).filter(Boolean).length;
  const sentCount = lesson?.status === "fechada" && recorded === 0 ? total : recorded;
  return { total, sentCount };
}

function countLabel(count, word) {
  return `${count} ${count === 1 ? word : `${word}s`}`;
}

function activityStamp() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return {
    at: `${pad(now.getHours())}h${pad(now.getMinutes())}`,
    day: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
  };
}

function LessonRow({ lesson, classLabel, classCount, onMenu, onContinue }) {
  const closed = lesson.status === "fechada";
  const { total, sentCount } = callProgress(lesson, classCount);
  const pct = closed
    ? (lesson.expected ? Math.round((lesson.present / lesson.expected) * 100) : 0)
    : (total ? Math.round((sentCount / total) * 100) : 0);
  const openLesson = lesson.status === "aberta";
  const hasTitle = Boolean(lesson.title?.trim());
  const attendance = closed ? `${lesson.present} de ${lesson.expected} presentes` : `${sentCount} de ${total} chamadas enviadas`;
  const detail = hasTitle && lesson.number ? `Lição ${lesson.number} · ${attendance}` : attendance;
  return (
    <article className="lesson-row">
      <div className={closed ? "date-tile closed" : openLesson ? "date-tile active" : "date-tile"}>
        <b>{new Date(`${lesson.date}T12:00:00`).getDate()}</b><span>{lessonWeekday(lesson.date)}</span>
      </div>
      <div className="lesson-row-body">
        <div className="lesson-row-top">
          <span className={closed ? "round-status green" : "round-status gold"}>{closed ? "✓" : "◷"}</span>
          <div>
            <strong>{hasTitle ? lesson.title.trim() : `Lição ${lesson.number}`}</strong>
            <small>{detail}</small>
          </div>
          {classLabel && <span className="lesson-class-pill">{classLabel}</span>}
          {!closed && openLesson && <span className="open-pill">● Em aberto</span>}
          {closed && <strong className="row-percent">{pct}%</strong>}
          {!closed && onContinue && <button type="button" className="continue-button" onClick={() => onContinue(lesson)}>Continuar</button>}
          <button className="more-button" onClick={() => onMenu(lesson)}><MoreVertical size={18} /></button>
        </div>
        <div className="row-progress"><i style={{ width: `${pct}%`, background: closed ? "#20824f" : "var(--p-purple)" }} /></div>
      </div>
    </article>
  );
}

function LessonsScreen({ lessons, classes, onCreate, onLessonMenu, onContinue }) {
  const groups = lessonGroups(lessons);
  return (
    <div className="desktop-page page-enter">
      <PageTitle
        title="Aulas"
        actions={onCreate ? <button className="primary-button" onClick={() => onCreate("lesson")}><Plus size={16} /> Nova aula</button> : null}
      />
      {groups.length === 0 && (
        <article className="panel empty-card">
          <CalendarDays size={28} />
          <h3>Nenhuma aula</h3>
          <p>Cadastre a próxima aula para fazer a chamada.</p>
        </article>
      )}
      {groups.map((group) => (
        <section key={group.key}>
          <p className="month-divider">{group.label}</p>
          {group.items.map((lesson) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              classCount={classes.length}
              classLabel={lesson.classId ? lessonClassName(classes, lesson.classId) : ""}
              onMenu={onLessonMenu}
              onContinue={onContinue}
            />
          ))}
        </section>
      ))}
    </div>
  );
}

function CallScreen({ lesson, classes, people, marks, onToggle, onMarkAll, onSend, onBack }) {
  const targets = lesson.classId ? classes.filter((item) => item.id === lesson.classId) : classes;
  const [classId, setClassId] = useState(targets.length === 1 ? targets[0].id : null);
  const current = targets.find((item) => item.id === classId);
  const lessonMarks = marks[lesson.id] ?? {};
  const recorded = Object.values(lesson.sent ?? {}).some(Boolean);
  const alreadySent = (id) => Boolean(lesson.sent?.[id]) || (lesson.status === "fechada" && !recorded);
  const studentsOf = (id) => people.filter((person) => person.active && person.role === "aluno" && person.classId === id);

  if (!current) {
    return (
      <div className="desktop-page page-enter">
        <PageTitle
          eyebrow={lesson.title?.trim() || `Lição ${lesson.number}`}
          title="Chamada"
          subtitle="Escolha a turma para marcar quem veio."
          onBack={onBack}
        />
        <div className="call-class-list">
          {targets.map((item) => {
            const list = studentsOf(item.id);
            const done = alreadySent(item.id);
            const marked = list.filter((person) => lessonMarks[person.id]).length;
            const status = done ? "Enviada" : marked > 0 ? `${marked} de ${list.length} marcados` : "Em aberto";
            return (
              <button type="button" key={item.id} className={done ? "panel call-class is-sent" : "panel call-class"} onClick={() => setClassId(item.id)}>
                <span className="call-class-mark">{done ? <Check size={17} /> : item.name.slice(0, 1)}</span>
                <span className="call-class-text">
                  <strong>{item.name}</strong>
                  <small>{list.length} {list.length === 1 ? "aluno" : "alunos"}</small>
                </span>
                <em className="call-class-status">{status}</em>
                <ChevronRight size={16} />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const students = studentsOf(current.id);
  const sent = alreadySent(current.id);
  const presentCount = students.filter((person) => lessonMarks[person.id] === "presente").length;
  const absentCount = students.filter((person) => lessonMarks[person.id] === "ausente").length;
  const blankCount = students.length - presentCount - absentCount;
  const hasMarks = presentCount + absentCount > 0;
  return (
    <div className="desktop-page page-enter">
      <PageTitle
        eyebrow={`Lição ${lesson.number}${lesson.title ? ` · ${lesson.title}` : ""}`}
        title={current.name}
        subtitle={sent ? "Esta chamada já foi enviada." : "Marque presente ou ausente e envie a chamada."}
        onBack={() => (targets.length === 1 ? onBack() : setClassId(null))}
      />
      {students.length > 0 && (
        <div className="call-summary">
          {(hasMarks || !sent) && (
            <>
              <span className="call-count is-present"><b>{presentCount}</b> {presentCount === 1 ? "presente" : "presentes"}</span>
              <span className="call-count is-absent"><b>{absentCount}</b> {absentCount === 1 ? "ausente" : "ausentes"}</span>
              {!sent && <span className="call-count"><b>{blankCount}</b> sem marcar</span>}
            </>
          )}
          {sent && !hasMarks && <span className="call-count">Chamada enviada antes · sem detalhe por aluno</span>}
          {!sent && (
            <button type="button" className="outline-button call-all" onClick={() => onMarkAll(lesson.id, students.map((person) => person.id))}>
              <Check size={15} /> Marcar todos presentes
            </button>
          )}
        </div>
      )}
      <div className="panel call-list">
        {students.length === 0 && <p className="call-empty">Nenhum aluno nesta turma.</p>}
        {students.map((student) => {
          const state = lessonMarks[student.id] ?? "";
          return (
            <div className="call-row" key={student.id}>
              <AvatarFace viewer={student} />
              <strong>{student.name}</strong>
              <div className="call-states">
                <button type="button" className={state === "presente" ? "is-present" : ""} aria-pressed={state === "presente"} disabled={sent} onClick={() => onToggle(lesson.id, student.id, "presente")}>Presente</button>
                <button type="button" className={state === "ausente" ? "is-absent" : ""} aria-pressed={state === "ausente"} disabled={sent} onClick={() => onToggle(lesson.id, student.id, "ausente")}>Ausente</button>
              </div>
            </div>
          );
        })}
      </div>
      {students.length > 0 && (
        <div className="call-footer">
          <span>{sent ? "Esta turma já está fechada nesta aula." : blankCount > 0 ? `Quem ficar sem marcar entra como ausente (${blankCount}).` : "Tudo marcado. Pode enviar."}</span>
          <button type="button" className="primary-button call-send" disabled={sent} onClick={() => onSend(lesson.id, current.id)}>
            {sent ? "Chamada enviada" : "Enviar chamada"}
          </button>
        </div>
      )}
    </div>
  );
}

function ActivityScreen({ lesson, items, onBack }) {
  return (
    <div className="desktop-page page-enter">
      <PageTitle
        eyebrow={lesson.title?.trim() || `Lição ${lesson.number}`}
        title="Ações da equipe"
        subtitle="Criação, alterações e chamadas desta aula."
        onBack={onBack}
      />
      {items.length === 0 ? (
        <article className="panel empty-card">
          <Clock3 size={28} />
          <h3>Nenhuma ação registrada</h3>
          <p>Quando a aula for editada ou uma chamada for enviada, o registro aparece aqui.</p>
        </article>
      ) : (
        <div className="panel activity-list">
          {items.map((item) => (
            <article className="activity-row" key={item.id}>
              <i className="activity-dot" aria-hidden="true" />
              <div>
                <strong>{item.text}</strong>
                {item.detail && <p>{item.detail}</p>}
              </div>
              <span>{[item.day ? formatShortDate(item.day) : "", item.at].filter(Boolean).join(" · ")}</span>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

const CLASS_VIEWS = [
  ["all", "Todos"],
  ["professor", "Professores"],
  ["aluno", "Alunos"],
];

const MONTHS_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function birthdayParts(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? "").trim());
  return match ? { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) } : null;
}

function personAge(value, today = new Date()) {
  const parts = birthdayParts(value);
  if (!parts) return null;
  const hadBirthday = today.getMonth() + 1 > parts.month || (today.getMonth() + 1 === parts.month && today.getDate() >= parts.day);
  return today.getFullYear() - parts.year - (hadBirthday ? 0 : 1);
}

function sortPeopleByName(list) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

function ClassesScreen({ classes, people, onAddPerson }) {
  const [selected, setSelected] = useState(classes[0].id);
  const [query, setQuery] = useState("");
  const [peopleQuery, setPeopleQuery] = useState("");
  const [view, setView] = useState("all");
  const current = classes.find((item) => item.id === selected) ?? classes[0];
  const students = people.filter((item) => item.classId === selected && item.role === "aluno");
  const teachers = people.filter((item) => item.classId === selected && item.role === "professor");
  const filtered = classes.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  const term = peopleQuery.trim().toLowerCase();
  const matches = (item) => !term || item.name.toLowerCase().includes(term);
  const visibleTeachers = sortPeopleByName(teachers.filter(matches));
  const visibleStudents = sortPeopleByName(students.filter(matches));
  const thisMonth = new Date().getMonth() + 1;
  const birthdaysThisMonth = [...teachers, ...students].filter((item) => birthdayParts(item.birthday)?.month === thisMonth).length;
  const addPerson = onAddPerson ? (role) => onAddPerson({ classId: current.id, role }) : undefined;
  return (
    <div className="desktop-page wide-page page-enter">
      <div className="classes-layout">
        <aside className="classes-list panel">
          <p className="d-eyebrow">Turmas</p>
          <h2>{classes.length} {classes.length === 1 ? "turma" : "turmas"}</h2>
          <label className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar turma" /></label>
          <div className="class-items">
            {filtered.map((item) => {
              const count = people.filter((person) => person.classId === item.id && person.role === "aluno").length;
              return (
                <button key={item.id} type="button" className={selected === item.id ? "active" : ""} onClick={() => { setSelected(item.id); setPeopleQuery(""); }}>
                  <span>
                    <strong>{item.name}</strong>
                    <small>{count} {count === 1 ? "aluno" : "alunos"}</small>
                  </span>
                  <ChevronRight size={15} />
                </button>
              );
            })}
          </div>
          <button type="button" className="new-class"><Plus size={16} /> Nova turma</button>
        </aside>
        <main className="class-main">
          <PageTitle
            eyebrow={current.ages}
            title={current.name}
            subtitle={`${students.length} alunos · ${teachers.length} professores`}
            actions={addPerson && <button type="button" className="primary-button" onClick={() => addPerson("aluno")}><Plus size={16} /> Adicionar</button>}
          />
          <div className="class-presence-strip" aria-label="Resumo de presença">
            <span><strong>66%</strong> presença no período</span>
            <span>Última aula · <strong>2 de 3</strong> presentes</span>
            {birthdaysThisMonth > 0 && (
              <span><Cake size={13} /> <strong>{birthdaysThisMonth}</strong> {birthdaysThisMonth === 1 ? "aniversariante" : "aniversariantes"} no mês</span>
            )}
          </div>
          <div className="class-people-tools">
            <label className="search-box">
              <Search size={16} />
              <input value={peopleQuery} onChange={(e) => setPeopleQuery(e.target.value)} placeholder={`Buscar em ${current.name}`} />
            </label>
            <div className="filter-pills" role="group" aria-label="Mostrar">
              {CLASS_VIEWS.map(([id, label]) => (
                <button key={id} type="button" className={view === id ? "on" : ""} aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>
              ))}
            </div>
          </div>
          <div className="class-people">
            {view !== "aluno" && (
              <ClassPeopleGroup
                title="Professores"
                icon={GraduationCap}
                role="professor"
                total={teachers.length}
                items={visibleTeachers}
                term={peopleQuery.trim()}
                thisMonth={thisMonth}
                onAdd={addPerson}
              />
            )}
            {view !== "professor" && (
              <ClassPeopleGroup
                title="Alunos"
                icon={Users}
                role="aluno"
                total={students.length}
                items={visibleStudents}
                term={peopleQuery.trim()}
                thisMonth={thisMonth}
                onAdd={addPerson}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function ClassPeopleGroup({ title, icon: Icon, role, total, items, term, thisMonth, onAdd }) {
  const isTeacher = role === "professor";
  return (
    <section className={isTeacher ? "people-group is-teachers" : "people-group"}>
      <header className="people-group-head">
        <span className="people-group-icon"><Icon size={15} /></span>
        <h3>{title}</h3>
        <span className="people-group-count">{term && items.length !== total ? `${items.length} de ${total}` : total}</span>
        {onAdd && total > 0 && (
          <button type="button" className="people-group-add" onClick={() => onAdd(role)}>
            <Plus size={14} /> {isTeacher ? "Professor" : "Aluno"}
          </button>
        )}
      </header>
      {total === 0 ? (
        <div className="people-empty">
          <Icon size={22} />
          <p>{isTeacher ? "Nenhum professor nesta turma ainda." : "Nenhum aluno nesta turma ainda."}</p>
          {onAdd && (
            <button type="button" className="outline-button" onClick={() => onAdd(role)}>
              <Plus size={15} /> {isTeacher ? "Adicionar professor" : "Adicionar aluno"}
            </button>
          )}
        </div>
      ) : items.length === 0 ? (
        <div className="people-empty is-search">
          <Search size={20} />
          <p>Ninguém encontrado com “{term}”.</p>
        </div>
      ) : (
        <ul className="people-grid">
          {items.map((item) => {
            const age = personAge(item.birthday);
            const parts = birthdayParts(item.birthday);
            const birthdaySoon = parts?.month === thisMonth;
            const meta = [
              age !== null ? `${age} ${age === 1 ? "ano" : "anos"}` : null,
              parts ? `aniv. ${String(parts.day).padStart(2, "0")}/${String(parts.month).padStart(2, "0")}` : null,
              item.phone || null,
            ].filter(Boolean).join(" · ");
            return (
              <li className="person-card" key={item.id}>
                <AvatarFace viewer={item} />
                <div className="person-card-body">
                  <strong title={item.name}>{item.name}</strong>
                  {meta && <span className="person-card-meta">{meta}</span>}
                  <span className="person-card-tags">
                    <span className={isTeacher ? "person-tag is-teacher" : "person-tag"}>{isTeacher ? "Professor(a)" : "Aluno"}</span>
                    {birthdaySoon && (
                      <span className="person-tag is-birthday"><Cake size={11} /> {parts.day} {MONTHS_SHORT[parts.month - 1]}</span>
                    )}
                  </span>
                </div>
                <button type="button" className="person-card-menu" aria-label={`Opções de ${item.name}`}><MoreVertical size={16} /></button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function formatPersonDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? "").trim());
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "—";
}

function formatPersonPhone(value) {
  const text = String(value ?? "").trim();
  return text || "—";
}

function PeopleScreen({ people, classes, groups, permissions, onCreate }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [classMenuOpen, setClassMenuOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const classMenuRef = useRef(null);
  const rows = people.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase())
    && (role === "all" || item.role === role)
    && (classFilter === "all" || item.classId === classFilter));
  const classMap = Object.fromEntries(classes.map((item) => [item.id, item.name]));
  const groupMap = Object.fromEntries(groups.map((item) => [item.id, item.name]));
  const students = people.filter((item) => item.role === "aluno").length;
  const teachers = people.filter((item) => item.role === "professor").length;
  const canCreate = canAccess(permissions, "people.create");
  const canExport = canAccess(permissions, "people.export");
  const selectedClassName = classFilter === "all" ? null : classMap[classFilter];

  useEffect(() => {
    if (!classMenuOpen) return undefined;
    function onPointer(event) {
      if (!classMenuRef.current?.contains(event.target)) setClassMenuOpen(false);
    }
    function onKey(event) {
      if (event.key === "Escape") setClassMenuOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [classMenuOpen]);

  async function handleExport() {
    if (!canExport || exporting) return;
    setExporting(true);
    try {
      const { exportPeopleToExcel } = await import("./exportPeople");
      await exportPeopleToExcel(rows, classMap, groupMap);
    } catch (error) {
      console.error(error);
      window.alert("Não foi possível exportar a planilha.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="desktop-page people-page">
      <PageTitle
        eyebrow="Pessoas da escola"
        title="Pessoas"
        subtitle={`${students} alunos · ${teachers} professores`}
        actions={(
          <>
            {canExport && (
              <button
                type="button"
                className="outline-button"
                onClick={handleExport}
                disabled={exporting || rows.length === 0}
                title={rows.length === 0 ? "Nenhuma pessoa para exportar" : "Exportar pessoas filtradas (Excel)"}
              >
                <Download size={16} /> {exporting ? "Exportando…" : "Exportar"}
              </button>
            )}
            {canCreate && <button className="primary-button" onClick={() => onCreate("student")}><Plus size={16} /> Novo cadastro</button>}
          </>
        )}
      />
      <div className="people-tools">
        <label className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome" /></label>
        <div className="filter-pills">
          <button className={role === "all" ? "on" : ""} onClick={() => setRole("all")}>Todos</button>
          <button className={role === "aluno" ? "on" : ""} onClick={() => setRole("aluno")}>Alunos</button>
          <button className={role === "professor" ? "on" : ""} onClick={() => setRole("professor")}>Professores</button>
          <div className="class-filter" ref={classMenuRef}>
            <button
              type="button"
              className={selectedClassName ? "on" : ""}
              aria-haspopup="listbox"
              aria-expanded={classMenuOpen}
              onClick={() => setClassMenuOpen((open) => !open)}
            >
              {selectedClassName ?? "Turma"} <ChevronDown size={14} />
            </button>
            {classMenuOpen && (
              <ul className="class-filter-menu" role="listbox" aria-label="Filtrar por turma">
                {[{ id: "all", name: "Todas as turmas" }, ...classes].map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={classFilter === item.id}
                      className={classFilter === item.id ? "on" : ""}
                      onClick={() => { setClassFilter(item.id); setClassMenuOpen(false); }}
                    >
                      <span>{item.name}</span>
                      {classFilter === item.id && <Check size={14} />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <span className="tool-spacer" />
        <button className="soft-tool"><Gift size={16} /> 3 aniversários</button>
      </div>
      <div className="people-table-wrap">
        <table className="people-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Turma</th>
              <th>Papel</th>
              <th>Grupo</th>
              <th>Nascimento</th>
              <th>Telefone</th>
              <th>Entrada</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((person) => (
              <tr key={person.id}>
                <td>
                  <span className="person-name">
                    <AvatarFace viewer={person} />
                    <strong>{person.name}</strong>
                  </span>
                </td>
                <td>{classMap[person.classId]}</td>
                <td>{person.role === "professor" ? "Professor(a)" : "Aluno"}</td>
                <td><span className="group-pill">{groupMap[person.groupId] ?? "Sem grupo"}</span></td>
                <td>{formatPersonDate(person.birthday)}</td>
                <td>{formatPersonPhone(person.phone)}</td>
                <td>nov 2026</td>
                <td><span className="active-pill">Ativo</span></td>
                <td><MoreVertical size={15} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GroupsScreen({ groups, people, permissions, onSaveGroup, onCreateGroup, onDeleteGroup }) {
  const canManage = canAccess(permissions, "groups.manage");
  const [selectedId, setSelectedId] = useState(groups[0]?.id ?? null);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");

  const selected = groups.find((item) => item.id === selectedId) ?? groups[0] ?? null;
  const visible = groups.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  const memberCount = (id) =>
    people.filter((person) => person.groupId === id).length + (account.groupId === id ? 1 : 0);

  function openGroup(group) {
    setSelectedId(group.id);
    setDraft(null);
    setError("");
  }

  function startEdit() {
    if (!selected || !canManage) return;
    setDraft({
      name: selected.name,
      description: selected.description,
      permissions: [...selected.permissions],
    });
    setError("");
  }

  function togglePermission(featureId) {
    if (!draft) return;
    setDraft((current) => {
      const has = current.permissions.includes(featureId);
      return {
        ...current,
        permissions: has
          ? current.permissions.filter((item) => item !== featureId)
          : [...current.permissions, featureId],
      };
    });
  }

  function toggleScreen(screen) {
    if (!draft) return;
    const features = permissionCatalog.find((item) => item.screen === screen)?.features ?? [];
    const ids = features.map((item) => item.id);
    const allOn = ids.every((id) => draft.permissions.includes(id));
    setDraft((current) => ({
      ...current,
      permissions: allOn
        ? current.permissions.filter((id) => !ids.includes(id))
        : [...new Set([...current.permissions, ...ids])],
    }));
  }

  function saveDraft() {
    if (!selected || !draft) return;
    if (!draft.name.trim()) {
      setError("Informe o nome do grupo.");
      return;
    }
    onSaveGroup(selected.id, {
      name: draft.name.trim(),
      description: draft.description.trim(),
      permissions: draft.permissions,
    });
    setDraft(null);
    setError("");
  }

  function createGroup() {
    if (!canManage) return;
    const created = onCreateGroup();
    setSelectedId(created.id);
    setDraft({
      name: created.name,
      description: created.description,
      permissions: [...created.permissions],
    });
    setError("");
  }

  function removeGroup() {
    if (!selected || !canManage) return;
    if (memberCount(selected.id) > 0) {
      setError("Há pessoas neste grupo. Mova-as para outro grupo antes de excluir.");
      return;
    }
    if (groups.length <= 1) {
      setError("É preciso manter ao menos um grupo.");
      return;
    }
    const next = groups.find((item) => item.id !== selected.id);
    onDeleteGroup(selected.id);
    setSelectedId(next?.id ?? null);
    setDraft(null);
    setError("");
  }

  const editing = draft !== null;
  const current = editing ? draft : selected;

  return (
    <div className="desktop-page page-enter">
      <PageTitle
        eyebrow="Acesso ao sistema"
        title="Grupos de usuários"
        subtitle="Cada pessoa precisa pertencer a um grupo. O grupo define as telas e as funcionalidades liberadas."
        actions={canManage ? <button className="primary-button" onClick={createGroup}><Plus size={16} /> Novo grupo</button> : null}
      />
      <div className="groups-layout">
        <aside className="panel groups-list">
          <h2>Grupos</h2>
          <label className="search-box">
            <Search size={17} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar grupo" />
          </label>
          <div className="class-items">
            {visible.map((group) => (
              <button
                key={group.id}
                type="button"
                className={selected?.id === group.id ? "active" : ""}
                onClick={() => openGroup(group)}
              >
                <span>
                  <strong>{group.name}</strong>
                  <small>{memberCount(group.id)} {memberCount(group.id) === 1 ? "pessoa" : "pessoas"} · {group.permissions.length} permissões</small>
                </span>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
          {canManage && (
            <button type="button" className="new-class" onClick={createGroup}>
              <Plus size={16} /> Novo grupo
            </button>
          )}
        </aside>

        {current ? (
          <section className="groups-detail">
            <article className="panel group-editor">
              <div className="panel-title">
                <div>
                  <p className="d-eyebrow">Grupo selecionado</p>
                  {editing ? (
                    <label className="inline-field">
                      Nome do grupo
                      <input
                        value={draft.name}
                        onChange={(e) => setDraft((currentDraft) => ({ ...currentDraft, name: e.target.value }))}
                        placeholder="Ex.: Coordenação"
                        required
                      />
                    </label>
                  ) : (
                    <h2>{selected.name}</h2>
                  )}
                  {editing ? (
                    <label className="inline-field">
                      Descrição
                      <textarea
                        rows={2}
                        value={draft.description}
                        onChange={(e) => setDraft((currentDraft) => ({ ...currentDraft, description: e.target.value }))}
                        placeholder="Para que serve este grupo"
                      />
                    </label>
                  ) : (
                    <p className="group-desc">{selected.description || "Sem descrição."}</p>
                  )}
                </div>
                <div className="group-actions">
                  {!editing && canManage && (
                    <>
                      <button type="button" className="outline-button" onClick={startEdit}><Edit3 size={15} /> Editar</button>
                      <button type="button" className="soft-danger" onClick={removeGroup}><Trash2 size={15} /> Excluir</button>
                    </>
                  )}
                  {editing && (
                    <>
                      <button type="button" className="outline-button" onClick={() => { setDraft(null); setError(""); }}>Cancelar</button>
                      <button type="button" className="primary-button" onClick={saveDraft}>Salvar permissões</button>
                    </>
                  )}
                </div>
              </div>

              <div className="group-meta">
                <span><strong>{memberCount(selected.id)}</strong> {memberCount(selected.id) === 1 ? "pessoa" : "pessoas"} neste grupo</span>
                <span><strong>{current.permissions.length}</strong> permissões ativas</span>
                {!canManage && <span className="hint-pill">Somente leitura</span>}
              </div>
              {error && <p className="group-error">{error}</p>}
            </article>

            <div className="permission-grid">
              {permissionCatalog.map((block) => {
                const ids = block.features.map((item) => item.id);
                const enabled = ids.filter((id) => current.permissions.includes(id)).length;
                const allOn = enabled === ids.length && ids.length > 0;
                return (
                  <article className="panel permission-card" key={block.screen}>
                    <div className="permission-head">
                      <div>
                        <h3>{block.label}</h3>
                        <small>{enabled} de {ids.length} liberadas</small>
                      </div>
                      {editing ? (
                        <button type="button" className={allOn ? "mini-toggle on" : "mini-toggle"} onClick={() => toggleScreen(block.screen)}>
                          {allOn ? "Tudo liberado" : "Liberar tudo"}
                        </button>
                      ) : (
                        <span className={allOn ? "status-dot on" : enabled ? "status-dot partial" : "status-dot"} />
                      )}
                    </div>
                    <ul className="permission-list">
                      {block.features.map((feature) => {
                        const on = current.permissions.includes(feature.id);
                        return (
                          <li key={feature.id}>
                            <label className={`perm-row${on ? " is-on" : ""}${editing ? " editable" : ""}`}>
                              <input
                                type="checkbox"
                                checked={on}
                                disabled={!editing}
                                onChange={() => togglePermission(feature.id)}
                              />
                              <span>{feature.label}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                );
              })}
            </div>
          </section>
        ) : (
          <article className="panel empty-card">
            <Shield size={28} />
            <h3>Nenhum grupo cadastrado</h3>
            <p>Crie o primeiro grupo para definir quem acessa cada tela do sistema.</p>
          </article>
        )}
      </div>
    </div>
  );
}

function FinanceScreen({ school, onCreate }) {
  return (
    <div className="desktop-page page-enter">
      <PageTitle
        eyebrow={`${school.name} · caixa da escola`}
        title="Financeiro"
        subtitle="Toda oferta lançada na chamada entra aqui"
        actions={(
          <>
            <button className="outline-button"><Download size={16} /> Exportar</button>
            {onCreate && <button className="primary-button" onClick={() => onCreate("finance")}><Plus size={16} /> Novo lançamento</button>}
          </>
        )}
      />
      <article className="balance-card"><div><p>Saldo da EBD em <button>2026 <ChevronDown size={14} /></button></p><strong>R$ 10,75</strong><span>Em caixa hoje, 09/12 · tudo que entrou e saiu desde 1º de janeiro</span></div></article>
      <article className="panel yearly-chart">
        <div className="panel-title"><div><p className="d-eyebrow">2026 mês a mês</p><span>O ano todo. Passe o ponteiro numa barra para ver o valor.</span></div><div className="dot-legend"><span><i className="green" /> entradas</span><span><i className="pink" /> saídas</span></div></div>
        <div className="months-chart">{["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"].map((month) => <div key={month}><i className={month === "Nov" ? "has-value" : ""} /><span>{month}</span></div>)}</div>
      </article>
      <div className="finance-bottom">
        <article className="panel period-card"><div className="panel-title"><div><p className="d-eyebrow">Resumo do período</p><h3>Dezembro de 2026</h3><span>1 a 31/12 · todas as categorias</span></div><button className="round-icon"><SlidersHorizontal size={17} /></button></div><div className="period-stats"><Stat label="Entradas" value="R$ 0,00" /><Stat label="Saídas" value="R$ 0,00" /><Stat label="Resultado" value="+ R$ 0,00" /></div></article>
        <div><div className="panel-title"><h3>Entradas e saídas</h3><span>dezembro</span></div><article className="panel empty-card"><CircleDollarSign size={28} /><h3>Nada lançado no período</h3><p>Nenhuma entrada ou saída em dezembro. As ofertas entram sozinhas quando a chamada é enviada.</p></article></div>
      </div>
    </div>
  );
}

function OverviewScreen({ school, people, lessons }) {
  const [metric, setMetric] = useState("presenca");
  const pulse = schoolPulse(lessons);
  const presence = metric === "presenca";
  return (
    <div className="desktop-page page-enter">
      <PageTitle eyebrow="Desempenho da escola" title="Geral" subtitle={school.name} actions={<div className="period-picker"><CalendarDays size={18} /><span><small>Período</small><strong>Última aula</strong><b>22 de novembro de 2026</b></span><ChevronDown size={16} /></div>} />
      <div className="overview-metrics"><article className="panel"><p>Hoje</p><strong>25</strong><span>matriculados<br />agora na escola</span></article><article className="panel metric-grid"><Stat label="Matriculados por aula" value="23" /><Stat label="Aproveitamento médio" value="82%" accent /><Stat label="Presentes por aula" value="19" /><Stat label="Visitantes por aula" value="0" /><Stat label="Oferta por aula" value="R$ 10,75" /></article></div>
      <div className="overview-grid">
        <article className="panel overview-chart-card"><div className="panel-title"><div><p className="d-eyebrow">{presence ? "Presença aula a aula" : "Aproveitamento aula a aula"}</p><h3>{presence ? "Quantas pessoas vieram em cada lição" : "Qual foi a média em cada lição"}</h3></div><PerformanceSwitch metric={metric} onChange={setMetric} /></div><Chart horizontal ratio={pulse.latestRatio} label={presence ? String(pulse.latestPresent) : `${pulse.latestRatio}%`} tick={pulse.latestNumber ? `L${pulse.latestNumber}` : "L8"} /></article>
        <article className="panel highlights"><div className="panel-title"><p className="d-eyebrow">Quem se destacou</p><button>↗ Expandir</button></div><div className="segmented small"><button className="on">Presença</button><button>Pontos</button></div><div className="filter-pills compact"><button className="on">Todos</button><button>Alunos</button><button>Professores</button></div>{people.slice(0, 5).map((item, index) => <div className="highlight-row" key={item.id}><b>{index + 1}º</b><Avatar name={item.name} small /><span><strong>{item.name}</strong><small>{item.role === "aluno" ? "Alunos" : "Professores"}</small></span><em>1/1</em></div>)}<button className="view-ranking">Ver o ranking completo <ChevronRight size={15} /></button></article>
      </div>
    </div>
  );
}


const STATES = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

function cepDigits(value) {
  return String(value ?? "").replace(/\D/g, "").slice(0, 8);
}

function formatCep(value) {
  const digits = cepDigits(value);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

function responsibleCandidates(people) {
  return [...people]
    .filter((person) => person.active !== false)
    .sort((a, b) => {
      const staff = (person) =>
        person.role === "professor" || person.groupId === "admin" || person.groupId === "secretario" ? 0 : 1;
      const byStaff = staff(a) - staff(b);
      if (byStaff !== 0) return byStaff;
      return a.name.localeCompare(b.name, "pt-BR");
    });
}

function resolveResponsibleId(school, people) {
  if (school.responsibleId && people.some((person) => person.id === school.responsibleId)) {
    return school.responsibleId;
  }
  const pastorName = String(school.pastor || "").trim().toLowerCase();
  if (!pastorName) return "";
  return people.find((person) => person.name.trim().toLowerCase() === pastorName)?.id ?? "";
}

function ChurchForm({ school, people = [], onSave }) {
  const options = useMemo(() => responsibleCandidates(people), [people]);
  const [form, setForm] = useState(() => ({
    ...school,
    zip: formatCep(school.zip),
    responsibleId: resolveResponsibleId(school, people),
  }));
  const [error, setError] = useState("");
  const [cepStatus, setCepStatus] = useState("");
  const [cepMessage, setCepMessage] = useState("");
  const cepAbortRef = useRef(null);
  const lastFetchedCepRef = useRef("");

  useEffect(() => () => { cepAbortRef.current?.abort(); }, []);

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function lookupCep(rawZip) {
    const cep = cepDigits(rawZip);
    if (cep.length !== 8) return;
    if (lastFetchedCepRef.current === cep) return;

    cepAbortRef.current?.abort();
    const controller = new AbortController();
    cepAbortRef.current = controller;
    lastFetchedCepRef.current = cep;
    setCepStatus("loading");
    setCepMessage("Buscando CEP…");

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: controller.signal });
      if (!response.ok) throw new Error("network");
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (data.erro) {
        setCepStatus("error");
        setCepMessage("CEP não encontrado.");
        return;
      }
      setForm((current) => ({
        ...current,
        street: data.logradouro || "",
        district: data.bairro || "",
        city: data.localidade || "",
        state: data.uf || "",
      }));
      setCepStatus("ok");
      setCepMessage("");
    } catch (err) {
      if (err?.name === "AbortError") return;
      lastFetchedCepRef.current = "";
      setCepStatus("error");
      setCepMessage("Não foi possível consultar o CEP.");
    }
  }

  function handleCepChange(event) {
    const masked = formatCep(event.target.value);
    const digits = cepDigits(masked);
    set("zip", masked);
    if (digits !== lastFetchedCepRef.current) {
      lastFetchedCepRef.current = "";
      setCepStatus("");
      setCepMessage("");
      cepAbortRef.current?.abort();
    }
    if (digits.length === 8) lookupCep(digits);
  }

  function handleCepBlur() {
    const digits = cepDigits(form.zip);
    if (digits.length === 8) lookupCep(digits);
    else if (digits.length > 0) {
      setCepStatus("error");
      setCepMessage("Informe um CEP com 8 dígitos.");
    }
  }

  function submit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Informe o nome da igreja.");
      return;
    }
    if (!form.city.trim()) {
      setError("Informe a cidade da igreja.");
      return;
    }
    setError("");
    const clean = (value) => String(value ?? "").trim();
    const responsibleId = clean(form.responsibleId);
    const responsible = options.find((person) => person.id === responsibleId);
    onSave({
      ...form,
      name: clean(form.name),
      responsibleId,
      pastor: responsible?.name ?? "",
      phone: clean(form.phone),
      email: clean(form.email),
      zip: clean(form.zip),
      street: clean(form.street),
      number: clean(form.number),
      district: clean(form.district),
      city: clean(form.city),
      state: clean(form.state),
    });
  }

  return (
    <form className="church-form panel" onSubmit={submit}>
      <h3>Identificação</h3>
      <p className="church-hint">Nome e contato da igreja.</p>
      <div className="church-fields">
        <label className="full">Nome da igreja
          <input value={form.name} onChange={(event) => set("name", event.target.value)} placeholder="Nome da igreja" />
        </label>
        <label>Responsável
          <select
            value={form.responsibleId || ""}
            onChange={(event) => set("responsibleId", event.target.value)}
          >
            <option value="">Selecione o responsável</option>
            {options.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
                {person.role === "professor" ? " · Professor(a)" : person.groupId === "admin" ? " · Admin" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>Telefone
          <input value={form.phone} onChange={(event) => set("phone", event.target.value)} placeholder="(00) 00000-0000" />
        </label>
        <label className="full">E-mail
          <input type="email" value={form.email} onChange={(event) => set("email", event.target.value)} placeholder="contato@igreja.com" />
        </label>
      </div>
      <h3>Localização</h3>
      <p className="church-hint">Endereço onde a igreja se reúne.</p>
      <div className="church-fields">
        <label>CEP
          <input
            value={form.zip}
            onChange={handleCepChange}
            onBlur={handleCepBlur}
            placeholder="00000-000"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={9}
            className={cepStatus === "error" ? "is-invalid" : ""}
            aria-busy={cepStatus === "loading"}
          />
          {cepMessage && (
            <span className={`cep-status ${cepStatus === "error" ? "is-error" : ""} ${cepStatus === "loading" ? "is-loading" : ""}`}>
              {cepMessage}
            </span>
          )}
        </label>
        <label>UF
          <select value={form.state} onChange={(event) => set("state", event.target.value)}>
            <option value="">—</option>
            {STATES.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
          </select>
        </label>
        <label className="full">Endereço
          <input value={form.street} onChange={(event) => set("street", event.target.value)} placeholder="Rua, avenida..." />
        </label>
        <label>Número
          <input value={form.number} onChange={(event) => set("number", event.target.value)} placeholder="000" />
        </label>
        <label>Bairro
          <input value={form.district} onChange={(event) => set("district", event.target.value)} placeholder="Bairro" />
        </label>
        <label className="full">Cidade
          <input value={form.city} onChange={(event) => set("city", event.target.value)} placeholder="Cidade" />
        </label>
      </div>
      {error && <p className="group-error">{error}</p>}
      <div className="church-actions">
        <button className="primary-button" type="submit">Salvar igreja</button>
      </div>
    </form>
  );
}

function SettingsScreen({ school, people, onSaveSchool, onOpenGroups }) {
  const [view, setView] = useState(null);
  const place = [
    [school.street, school.number].filter(Boolean).join(", "),
    [school.city, school.state].filter(Boolean).join(" · "),
  ].filter(Boolean).join(" · ");
  const items = [
    ["church", "Dados da igreja", Home, place || "Nome, contato e endereço"],
    ["departments", "Departamentos", Menu, ""],
    ["order", "Ordem das turmas", ListChecks, ""],
    ["campus", "Sede e congregações", Home, ""],
    ["attendance", "Chamadas e pontuações", ListChecks, ""],
    ["registry", "Cadastros", UserPlus, ""],
    ["fields", "Campos do aluno", FileText, ""],
    ["groups", "Grupos de usuários", Shield, ""],
    ["classAccess", "Acesso de turma", Users, ""],
  ];

  if (view === "church") {
    return (
      <div className="desktop-page page-enter">
        <PageTitle
          title="Dados da igreja"
          subtitle="Cadastre o nome, o contato e o endereço."
          onBack={() => setView(null)}
        />
        <ChurchForm school={school} people={people} onSave={onSaveSchool} />
      </div>
    );
  }

  return (
    <div className="desktop-page page-enter">
      <PageTitle eyebrow={school.name} title="Ajustes" subtitle="Configurações da igreja e dos acessos" />
      <div className="settings-grid">
        {items.map(([id, label, Icon, detail]) => (
          <button
            className="panel setting-item"
            key={id}
            type="button"
            onClick={id === "church" ? () => setView("church") : id === "groups" ? onOpenGroups : undefined}
          >
            <span className="round-icon"><Icon size={18} /></span>
            <span className="setting-copy">
              <strong>{label}</strong>
              {detail && <small>{detail}</small>}
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
      </div>
    </div>
  );
}

function formatChosenDate(iso) {
  const text = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${iso}T12:00:00`));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function LessonCalendar({ value, onChange }) {
  const selected = value ? new Date(`${value}T12:00:00`) : null;
  const [cursor, setCursor] = useState(() => {
    const base = selected ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  const today = new Date();
  const monthLabel = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(cursor);
  const heading = `${monthLabel.charAt(0).toUpperCase()}${monthLabel.slice(1)}`;

  function pick(day) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    onChange(iso);
  }

  return (
    <div className="lesson-picker">
      <div className="calendar-head">
        <button type="button" aria-label="Mês anterior" onClick={() => setCursor(new Date(year, month - 1, 1))}>
          <ChevronLeft size={16} />
        </button>
        <strong>{heading}</strong>
        <button type="button" aria-label="Próximo mês" onClick={() => setCursor(new Date(year, month + 1, 1))}>
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="weekdays lesson-picker-week">
        {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="lesson-picker-grid">
        {cells.map((day, index) => {
          if (!day) return <span key={`vazio-${index}`} />;
          const isSelected = selected && selected.getFullYear() === year && selected.getMonth() === month && selected.getDate() === day;
          const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
          return (
            <button
              key={day}
              type="button"
              className={isSelected ? "is-selected" : isToday ? "is-today" : ""}
              aria-pressed={isSelected}
              onClick={() => pick(day)}
            >
              {day}
            </button>
          );
        })}
      </div>
      <p className={value ? "picker-chosen" : "picker-chosen is-empty"}>
        {value ? formatChosenDate(value) : "Nenhuma data escolhida"}
      </p>
    </div>
  );
}

function LessonForm({ classes, people = [], lesson, onClose, onSave }) {
  const editing = Boolean(lesson);
  const [number, setNumber] = useState(lesson ? String(lesson.number) : "11");
  const [date, setDate] = useState(lesson?.date ?? "");
  const [classId, setClassId] = useState(lesson?.classId ?? "");
  const [title, setTitle] = useState(lesson?.title ?? "");
  const [content, setContent] = useState(lesson?.content ?? "");
  const [error, setError] = useState("");
  const [showStudents, setShowStudents] = useState(false);

  const selectedClass = classes.find((item) => item.id === classId) ?? null;
  const classStudents = useMemo(
    () => people.filter((person) => person.active && person.role === "aluno" && person.classId === classId),
    [people, classId],
  );

  function submit(event) {
    event.preventDefault();
    if (!String(number).trim()) {
      setError("Informe o número da lição.");
      return;
    }
    if (!date) {
      setError("Escolha a data no calendário.");
      return;
    }
    if (!editing && !title.trim()) {
      setError("Informe o título da aula.");
      return;
    }
    if (!editing && !classId) {
      setError("Escolha a turma.");
      return;
    }
    if (!editing && !content.trim()) {
      setError("Informe o conteúdo da aula.");
      return;
    }
    onSave({
      type: editing ? "lesson-update" : "lesson",
      lesson: {
        id: lesson?.id,
        number,
        date,
        classId,
        title: title.trim(),
        content: content.trim(),
      },
    });
  }

  return (
    <>
      <div className="modal-backdrop" onMouseDown={onClose}>
        <form className="form-modal lesson-form" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}>
          <div className="modal-head">
            <div><p className="d-eyebrow">Congregação Esperança</p><h2>{editing ? "Editar aula" : "Nova aula"}</h2></div>
            <button type="button" onClick={onClose} aria-label="Fechar"><X size={20} /></button>
          </div>
          <label>
            Data
            <LessonCalendar value={date} onChange={(next) => { setDate(next); setError(""); }} />
          </label>
          <div className="form-columns">
            <label>Número da lição
              <input value={number} onChange={(event) => setNumber(event.target.value)} inputMode="numeric" />
            </label>
            <label>Turma
              <select
                value={classId}
                onChange={(event) => {
                  const next = event.target.value;
                  setClassId(next);
                  if (!next) setShowStudents(false);
                  setError("");
                }}
              >
                <option value="">{editing && !lesson.classId ? "Todas as turmas" : "Selecione a turma"}</option>
                {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          </div>
          {classId && (
            <button
              type="button"
              className="outline-purple class-students-trigger"
              onClick={() => setShowStudents(true)}
            >
              <Users size={16} /> Ver alunos da turma
            </button>
          )}
          <label>Título da aula
            <input value={title} onChange={(event) => { setTitle(event.target.value); setError(""); }} placeholder="Ex.: A parábola do semeador" />
          </label>
          <label>Conteúdo da aula
            <textarea value={content} onChange={(event) => { setContent(event.target.value); setError(""); }} placeholder="O que será abordado nesta aula" />
          </label>
          {error && <p className="group-error" role="alert">{error}</p>}
          <button className="primary-button submit" type="submit">{editing ? "Salvar alterações" : "Salvar"}</button>
        </form>
      </div>
      {showStudents && selectedClass && (
        <div
          className="modal-backdrop class-students-backdrop"
          onMouseDown={() => setShowStudents(false)}
        >
          <div
            className="form-modal class-students-modal"
            role="dialog"
            aria-labelledby="class-students-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-head">
              <div>
                <p className="d-eyebrow">Alunos da turma</p>
                <h2 id="class-students-title">
                  {selectedClass.name} · {classStudents.length === 1 ? "1 aluno" : `${classStudents.length} alunos`}
                </h2>
              </div>
              <button type="button" onClick={() => setShowStudents(false)} aria-label="Fechar"><X size={20} /></button>
            </div>
            {classStudents.length === 0 ? (
              <p className="class-students-empty">Nenhum aluno ativo nesta turma.</p>
            ) : (
              <ul className="class-students-list">
                {classStudents.map((student) => (
                  <li className="class-students-row" key={student.id}>
                    <AvatarFace viewer={student} />
                    <strong>{student.name}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function noteCountLabel(count) {
  if (!count) return "Nenhuma anotação nesta aula";
  if (count === 1) return "1 anotação nesta aula";
  return `${count} anotações nesta aula`;
}

function noteLooksLikeHtml(value) {
  return /<[a-z][\s\S]*>/i.test(String(value || ""));
}

function notePlainPreview(value) {
  const raw = String(value || "");
  if (!raw) return "";
  if (!noteLooksLikeHtml(raw)) return raw.replace(/\s+/g, " ").trim();
  return raw
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|li|h\d)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function toNoteEditorHtml(value) {
  const raw = String(value || "");
  if (!raw) return "";
  if (noteLooksLikeHtml(raw)) return raw;
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");
}

function isBlankNoteBody(value) {
  return !notePlainPreview(value);
}

function LessonMenu({ lesson, classCount, noteCount = 0, onClose, onEdit, onCall, onActivity, onNotes, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const { total, sentCount } = callProgress(lesson, classCount);
  const heading = lesson.title?.trim() || `Lição ${lesson.number}`;
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="action-sheet" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div><p className="d-eyebrow">Aula</p><h2>{heading}</h2></div>
          <button type="button" onClick={onClose} aria-label="Fechar"><X size={20} /></button>
        </div>
        <button type="button" onClick={onEdit}><Edit3 size={18} /><span><strong>Editar aula</strong><small>Mudar o número da lição, a data ou o conteúdo</small></span></button>
        <button type="button" onClick={onNotes}><FileText size={18} /><span><strong>Anotações</strong><small>{noteCountLabel(noteCount)}</small></span></button>
        <button type="button" onClick={onCall}><ListChecks size={18} /><span><strong>{lesson.status === "fechada" ? "Ver a chamada" : "Continuar a chamada"}</strong><small>{sentCount} de {total} chamadas enviadas</small></span></button>
        <button type="button" onClick={onActivity}><Clock3 size={18} /><span><strong>Ações da equipe</strong><small>Tudo o que mudou nesta aula</small></span></button>
        <button type="button" className="danger" onClick={() => (confirming ? onDelete() : setConfirming(true))}>
          <Trash2 size={18} /> {confirming ? "Confirmar exclusão" : "Excluir aula"}
        </button>
      </div>
    </div>
  );
}

function NoteFormatToolbar({ disabled, onCommand }) {
  const tools = [
    { cmd: "bold", label: "Negrito", Icon: Bold },
    { cmd: "italic", label: "Itálico", Icon: Italic },
    { cmd: "underline", label: "Sublinhado", Icon: Underline },
    { cmd: "formatBlock", value: "h2", label: "Título", Icon: Heading2 },
    { cmd: "insertUnorderedList", label: "Lista", Icon: List },
    { cmd: "insertOrderedList", label: "Lista numerada", Icon: ListOrdered },
    { cmd: "checklist", label: "Checklist", Icon: CheckSquare },
  ];
  return (
    <div className="apple-note-toolbar" role="toolbar" aria-label="Formatação">
      {tools.map(({ cmd, value, label, Icon }) => (
        <button
          key={`${cmd}-${value || ""}`}
          type="button"
          className="apple-note-tool"
          disabled={disabled}
          aria-label={label}
          title={label}
          onMouseDown={(event) => {
            event.preventDefault();
            onCommand(cmd, value);
          }}
        >
          <Icon size={15} strokeWidth={2.25} />
        </button>
      ))}
    </div>
  );
}

function isLessonOpen(lesson) {
  return Boolean(lesson) && lesson.status !== "fechada";
}

function noteLessonDateLabel(iso) {
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(date);
}

function NoteLessonPicker({ lessons, value, currentLesson, canEdit, onChange }) {
  const openLessons = lessons.filter(isLessonOpen);
  const showClosedCurrent = currentLesson && !isLessonOpen(currentLesson);
  return (
    <fieldset className="note-visibility note-lesson-picker" disabled={!canEdit}>
      <legend className="note-visibility-legend">Para qual aula</legend>
      {openLessons.length === 0 && !showClosedCurrent ? (
        <p className="note-lesson-empty">Nenhuma aula em aberto para vincular.</p>
      ) : (
        <div className="note-visibility-options" role="radiogroup" aria-label="Aula da anotação">
          {showClosedCurrent && (
            <button
              type="button"
              role="radio"
              aria-checked={value === currentLesson.id}
              aria-disabled="true"
              className={`note-visibility-option is-closed${value === currentLesson.id ? " on" : ""}`}
              disabled
            >
              <Check size={16} strokeWidth={2.25} />
              <span>
                <strong>Lição {currentLesson.number}{currentLesson.title?.trim() ? ` · ${currentLesson.title.trim()}` : ""}</strong>
                <small>{noteLessonDateLabel(currentLesson.date)} · Aula finalizada</small>
              </span>
            </button>
          )}
          {openLessons.map((lesson) => {
            const selected = value === lesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`note-visibility-option${selected ? " on" : ""}`}
                onClick={() => onChange(lesson.id)}
              >
                <FileText size={16} strokeWidth={2.25} />
                <span>
                  <strong>Lição {lesson.number}{lesson.title?.trim() ? ` · ${lesson.title.trim()}` : ""}</strong>
                  <small>{noteLessonDateLabel(lesson.date)} · {lesson.status === "pendente" ? "Pendente" : "Em aberto"}</small>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}

function NoteVisibilityPicker({ value, canEdit, sharedDisabled = false, onChange }) {
  const options = [
    {
      id: "private",
      label: "Apenas para mim",
      hint: "Só você vê esta nota",
      Icon: Lock,
    },
    {
      id: "shared",
      label: "Alunos também veem",
      hint: sharedDisabled ? "Nenhuma aula em aberto" : "Escolha a aula da turma",
      Icon: Users,
      disabled: sharedDisabled,
    },
  ];

  return (
    <fieldset className="note-visibility" disabled={!canEdit}>
      <legend className="note-visibility-legend">Quem pode ver</legend>
      <div className="note-visibility-options" role="radiogroup" aria-label="Visibilidade da anotação">
        {options.map(({ id, label, hint, Icon, disabled }) => {
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`note-visibility-option${selected ? " on" : ""}`}
              disabled={disabled}
              onClick={() => onChange(id)}
            >
              <Icon size={16} strokeWidth={2.25} />
              <span>
                <strong>{label}</strong>
                <small>{hint}</small>
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function AppleNoteEditor({ draft, lessons, currentLesson, canEdit, error, onChangeTitle, onChangeBody, onChangeVisibility, onChangeLesson, onCancel, onSave }) {
  const hasOpenLesson = lessons.some(isLessonOpen);
  const bodyRef = useRef(null);

  useEffect(() => {
    const node = bodyRef.current;
    if (!node) return;
    node.innerHTML = toNoteEditorHtml(draft.body);
  }, [draft.id]);

  function syncBody() {
    const html = bodyRef.current?.innerHTML || "";
    onChangeBody(html);
  }

  function runCommand(cmd, value) {
    if (!canEdit || !bodyRef.current) return;
    bodyRef.current.focus();
    if (cmd === "checklist") {
      document.execCommand(
        "insertHTML",
        false,
        '<ul class="note-checklist"><li><input type="checkbox" /> Item</li></ul>',
      );
    } else if (cmd === "formatBlock") {
      document.execCommand("formatBlock", false, value || "h2");
    } else {
      document.execCommand(cmd, false, value);
    }
    syncBody();
  }

  function submit(event) {
    event.preventDefault();
    syncBody();
    onSave({
      id: draft.id,
      title: draft.title,
      body: bodyRef.current?.innerHTML || draft.body,
      visibility: draft.visibility,
      lessonId: draft.lessonId,
    });
  }

  return (
    <form className="apple-note-editor" onSubmit={submit}>
      <div className="apple-note-editor-bar">
        <button type="button" className="apple-note-back" onClick={onCancel}>
          <ChevronLeft size={18} /> Voltar
        </button>
        {canEdit && (
          <button type="submit" className="primary-button apple-note-save">
            {draft.id ? "Salvar" : "Salvar nota"}
          </button>
        )}
      </div>
      <NoteVisibilityPicker
        value={draft.visibility}
        canEdit={canEdit}
        sharedDisabled={!hasOpenLesson && draft.visibility !== "shared"}
        onChange={onChangeVisibility}
      />
      {draft.visibility === "shared" && (
        <NoteLessonPicker
          lessons={lessons}
          value={draft.lessonId}
          currentLesson={currentLesson}
          canEdit={canEdit}
          onChange={onChangeLesson}
        />
      )}
      <input
        className="apple-note-title"
        value={draft.title}
        onChange={(event) => onChangeTitle(event.target.value)}
        placeholder="Título"
        readOnly={!canEdit}
        aria-label="Título da nota"
      />
      {canEdit && <NoteFormatToolbar onCommand={runCommand} />}
      <div
        ref={bodyRef}
        className="apple-note-body"
        contentEditable={canEdit}
        suppressContentEditableWarning
        data-placeholder="Comece a escrever…"
        onInput={syncBody}
        onBlur={syncBody}
        role="textbox"
        aria-multiline="true"
        aria-label="Texto da nota"
      />
      {error && <p className="group-error" role="alert">{error}</p>}
    </form>
  );
}

const EMPTY_NOTE_DRAFT = { id: null, title: "", body: "", visibility: null, lessonId: null, originalLessonId: null };

function noteLessonLabel(lesson) {
  return lesson ? `Turma · Lição ${lesson.number}` : "Turma";
}

function LessonNotesPanel({ lessons = [], notes, filterLesson = null, canEdit, startComposing, onClose, onSave }) {
  const [draft, setDraft] = useState(() => (
    startComposing && canEdit ? EMPTY_NOTE_DRAFT : null
  ));
  const [error, setError] = useState("");
  const [filter, setFilter] = useState(filterLesson ? filterLesson.id : "all");
  const filters = [
    { id: "all", label: "Todas" },
    { id: "private", label: "Só eu" },
    { id: "shared", label: "Turma" },
    ...(filterLesson ? [{ id: filterLesson.id, label: `Lição ${filterLesson.number}` }] : []),
  ];
  const visibleNotes = notes.filter((note) => {
    if (filter === "all") return true;
    if (filter === "private") return note.visibility !== "shared";
    if (filter === "shared") return note.visibility === "shared";
    return note.visibility === "shared" && note.lessonId === filter;
  });
  const draftOriginalLesson = draft?.originalLessonId
    ? lessons.find((item) => item.id === draft.originalLessonId)
    : null;

  function beginCreate() {
    setError("");
    setDraft(EMPTY_NOTE_DRAFT);
  }

  function beginOpen(note) {
    setError("");
    const isShared = note.visibility === "shared";
    setDraft({
      id: note.id,
      title: note.title || "",
      body: note.body || "",
      visibility: isShared ? "shared" : "private",
      lessonId: isShared ? note.lessonId : null,
      originalLessonId: isShared ? note.lessonId : null,
    });
  }

  function collapse() {
    setDraft(null);
    setError("");
  }

  function handleSave({ id, title, body, visibility, lessonId }) {
    const cleanTitle = String(title || "").trim();
    if (!visibility || (visibility !== "private" && visibility !== "shared")) {
      setError("Escolha se a nota é só para você ou se os alunos também veem.");
      return;
    }
    if (visibility === "shared") {
      const target = lessons.find((item) => item.id === lessonId);
      const keepsClosedLesson = Boolean(id) && lessonId === draft?.originalLessonId;
      if (!target || (!isLessonOpen(target) && !keepsClosedLesson)) {
        setError("Escolha para qual aula em aberto vai esta nota.");
        return;
      }
    }
    if (!cleanTitle) {
      setError("Informe o título da anotação.");
      return;
    }
    if (isBlankNoteBody(body)) {
      setError("Escreva o texto da anotação.");
      return;
    }
    onSave({ id, title: cleanTitle, body, visibility, lessonId: visibility === "shared" ? lessonId : null });
    setDraft(null);
    setError("");
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="notes-panel" role="dialog" aria-labelledby="lesson-notes-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p className="d-eyebrow">Anotações</p>
            <h2 id="lesson-notes-title">Minhas notas</h2>
            <p className="notes-panel-sub">{draft ? "Toque em Voltar para ver os post-its." : "Toque num post-it para abrir a nota."}</p>
          </div>
          <div className="notes-panel-tools">
            {canEdit && !draft && (
              <button type="button" className="primary-button" onClick={beginCreate}><Plus size={16} /> Nova nota</button>
            )}
            <button type="button" onClick={onClose} aria-label="Fechar"><X size={20} /></button>
          </div>
        </div>

        {draft ? (
          <AppleNoteEditor
            key={draft.id || "new"}
            draft={draft}
            lessons={lessons}
            currentLesson={draftOriginalLesson}
            canEdit={canEdit}
            error={error}
            onChangeTitle={(title) => setDraft((current) => ({ ...current, title }))}
            onChangeBody={(body) => setDraft((current) => ({ ...current, body }))}
            onChangeVisibility={(visibility) => {
              setError("");
              setDraft((current) => ({ ...current, visibility }));
            }}
            onChangeLesson={(lessonId) => {
              setError("");
              setDraft((current) => ({ ...current, lessonId }));
            }}
            onCancel={collapse}
            onSave={handleSave}
          />
        ) : (
          <>
            {notes.length > 0 && (
              <div className="notes-filter" role="tablist" aria-label="Filtrar anotações">
                {filters.map((item) => (
                  <button
                    type="button"
                    role="tab"
                    key={item.id}
                    aria-selected={filter === item.id}
                    className={filter === item.id ? "on" : ""}
                    onClick={() => setFilter(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
            {visibleNotes.length === 0 ? (
              <article className="panel empty-card">
                <Edit3 size={28} />
                <h3>Nenhuma anotação</h3>
                <p>{notes.length === 0 ? "Crie uma nota. Ela aparece como post-it." : "Nenhuma nota neste filtro."}</p>
                {canEdit && (
                  <button type="button" className="primary-button" onClick={beginCreate} style={{ marginTop: 14 }}>
                    <Plus size={16} /> Nova nota
                  </button>
                )}
              </article>
            ) : (
              <div className="notes-grid postit-grid">
                {visibleNotes.map((note, index) => {
                  const isShared = note.visibility === "shared";
                  const noteLesson = isShared ? lessons.find((item) => item.id === note.lessonId) : null;
                  return (
                    <button
                      type="button"
                      className={`postit-card tilt-${index % 3}`}
                      key={note.id}
                      onClick={() => beginOpen(note)}
                    >
                      <span className="postit-visibility" title={isShared ? "Alunos também veem" : "Apenas para mim"}>
                        {isShared ? <Users size={12} strokeWidth={2.4} /> : <Lock size={12} strokeWidth={2.4} />}
                        <span>{isShared ? noteLessonLabel(noteLesson) : "Só eu"}</span>
                      </span>
                      <h3>{note.title}</h3>
                      <p>{notePlainPreview(note.body)}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function joinPortuguese(items) {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
}

function parsePersonBirthday(value) {
  const text = String(value ?? "").trim();
  if (!text || text === "00/00/0000" || text === "0000-00-00") return "";
  const br = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!br && !iso) return "";
  const day = Number(br ? br[1] : iso[3]);
  const month = Number(br ? br[2] : iso[2]);
  const year = Number(br ? br[3] : iso[1]);
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) return "";
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return "";
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (date > today) return "";
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function isFilledPhone(value) {
  const text = String(value ?? "").trim();
  if (!text || text === "(00) 00000-0000") return false;
  const digits = text.replace(/\D/g, "");
  return digits.length >= 8 && !/^0+$/.test(digits);
}

function isFilledEmail(value) {
  return /^[^\s@]+@[^\s@]+$/.test(String(value ?? "").trim());
}

function ActionModal({ type, groups, classes, people = [], lesson, lessons = [], lessonNotes = [], notesFilterLesson = null, canEditNotes = false, composingNote = false, personPreset = null, onClose, onSave, onEditLesson, onOpenCall, onOpenActivity, onOpenNotes, onSaveNote, onDeleteLesson }) {
  const initialRole = personPreset?.role === "professor" ? "professor" : "aluno";
  const [role, setRole] = useState(initialRole);
  const [groupId, setGroupId] = useState(groups.find((item) => item.id === initialRole)?.id ?? groups[0]?.id ?? "");
  const [formError, setFormError] = useState("");
  const [avatar, setAvatar] = useState(randomAvatarId);
  const title = type === "student" ? "Novo cadastro" : type === "lesson" ? "Nova aula" : type === "finance" ? "Novo lançamento" : type === "lesson-menu" ? "Ações da aula" : "Criar";

  if (type === "lesson-notes") {
    return (
      <LessonNotesPanel
        lessons={lessons}
        notes={lessonNotes}
        filterLesson={notesFilterLesson}
        canEdit={canEditNotes}
        startComposing={composingNote}
        onClose={onClose}
        onSave={onSaveNote}
      />
    );
  }

  if (type === "lesson-menu" && lesson) {
    return (
      <LessonMenu
        lesson={lesson}
        classCount={classes.length}
        noteCount={lessonNotes.filter((note) => note.visibility === "shared" && note.lessonId === lesson.id).length}
        onClose={onClose}
        onEdit={onEditLesson}
        onCall={onOpenCall}
        onActivity={onOpenActivity}
        onNotes={onOpenNotes}
        onDelete={onDeleteLesson}
      />
    );
  }

  if (type === "lesson" || type === "lesson-edit") {
    return <LessonForm classes={classes} people={people} lesson={type === "lesson-edit" ? lesson : null} onClose={onClose} onSave={onSave} />;
  }

  function submit(event) {
    event.preventDefault();
    if (type === "student") {
      const data = new FormData(event.currentTarget);
      const name = String(data.get("name") || "").trim();
      const classId = String(data.get("classId") || "").trim();
      const selectedGroup = String(data.get("groupId") || "").trim();
      const sex = String(data.get("sex") || "").trim();
      const birthdayRaw = String(data.get("birthday") || "").trim();
      const birthday = parsePersonBirthday(birthdayRaw);
      const phone = String(data.get("phone") || "").trim();
      const email = String(data.get("email") || "").trim();
      const missing = [];
      if (!name) missing.push("o nome completo");
      if (!avatar || !AVATAR_OPTIONS.some((item) => item.id === avatar)) missing.push("um ícone");
      if (!classId || !classes.some((item) => item.id === classId)) missing.push("a turma");
      if (!selectedGroup || !groups.some((item) => item.id === selectedGroup)) missing.push("o grupo de usuário");
      if (sex !== "F" && sex !== "M") missing.push("o sexo");
      if (!birthdayRaw || birthdayRaw === "00/00/0000" || birthdayRaw === "0000-00-00") missing.push("a data de nascimento");
      else if (!birthday) missing.push("uma data de nascimento válida");
      if (!isFilledPhone(phone)) missing.push("o telefone");
      if (!email) missing.push("o e-mail");
      else if (!isFilledEmail(email)) missing.push("um e-mail com @");
      if (missing.length) {
        setFormError(`Informe ${joinPortuguese(missing)}.`);
        return;
      }
      setFormError("");
      onSave({
        type,
        person: {
          name,
          role,
          classId,
          groupId: selectedGroup,
          sex,
          birthday,
          phone,
          email,
          avatar,
        },
      });
      return;
    }
    onSave({ type });
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="form-modal" noValidate onMouseDown={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <div><p className="d-eyebrow">Congregação Esperança</p><h2>{title}</h2></div>
          <button type="button" onClick={onClose}><X size={20} /></button>
        </div>
        {type === "student" && (
          <>
            <div className="segmented">
              <button type="button" className={role === "aluno" ? "on" : ""} onClick={() => { setRole("aluno"); setGroupId((current) => current || "aluno"); }}>Aluno</button>
              <button type="button" className={role === "professor" ? "on" : ""} onClick={() => { setRole("professor"); setGroupId((current) => (current === "aluno" ? "professor" : current)); }}>Professor</button>
            </div>
            <label>Nome completo<input name="name" required placeholder="Nome e sobrenome" /></label>
            <div className="avatar-picker">
              <span className="avatar-picker-label">Ícone</span>
              <div className="avatar-picker-grid" role="radiogroup" aria-label="Ícone da pessoa">
                {AVATAR_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={avatar === option.id}
                    aria-label={option.label}
                    title={option.label}
                    className={avatar === option.id ? "on" : ""}
                    onClick={() => setAvatar(option.id)}
                  >
                    <img src={option.src} alt="" />
                  </button>
                ))}
              </div>
            </div>
            <div className="form-columns">
              <label>Turma
                <select name="classId" defaultValue={personPreset?.classId ?? classes[0]?.id}>
                  {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
              <label>Grupo de usuário
                <select name="groupId" required value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                  <option value="" disabled>Selecione um grupo</option>
                  {groups.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
            </div>
            <p className="field-hint">O grupo é obrigatório: ele define quais telas e funções a pessoa poderá usar.</p>
            <div className="form-columns">
              <label>Sexo<select name="sex"><option value="">—</option><option value="F">F</option><option value="M">M</option></select></label>
              <label>Nascimento<input name="birthday" placeholder="00/00/0000" /></label>
            </div>
            <div className="form-columns">
              <label>Telefone<input name="phone" placeholder="(00) 00000-0000" /></label>
              <label>E-mail<input name="email" type="email" placeholder="nome@email.com" /></label>
            </div>
            {formError && <p className="group-error" role="alert">{formError}</p>}
          </>
        )}
        {type === "finance" && <><div className="segmented"><button type="button" className="on">Entrada</button><button type="button">Saída</button></div><label>Valor<input placeholder="R$ 0,00" /></label><label>Descrição<input placeholder="Oferta, material, transporte…" /></label></>}
        <button className="primary-button submit" type="submit">Salvar</button>
      </form>
    </div>
  );
}

export default function PortalApp() {
  const [logged, setLogged] = useState(false);
  const [boot, setBoot] = useState("show");
  const [theme, setTheme] = useState(readTheme);
  const bootTimers = useRef({ out: 0, done: 0 });

  function playBoot() {
    window.clearTimeout(bootTimers.current.out);
    window.clearTimeout(bootTimers.current.done);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduce ? 900 : 2800;
    const fade = 420;
    setBoot("show");
    bootTimers.current.out = window.setTimeout(() => setBoot("leave"), hold);
    bootTimers.current.done = window.setTimeout(() => setBoot("done"), hold + fade);
  }

  useEffect(() => {
    playBoot();
    return () => {
      window.clearTimeout(bootTimers.current.out);
      window.clearTimeout(bootTimers.current.done);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* o tema continua só nesta sessão */
    }
  }, [theme]);
  const [active, setActive] = useState("home");
  const [school, setSchool] = useState(loadChurch);
  const [modal, setModal] = useState(null);
  const [personPreset, setPersonPreset] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("sas.menu-collapsed") === "1");
  const [classes] = useState(initialClasses);
  const [people, setPeople] = useState(initialPeople);
  const [groups, setGroups] = useState(initialGroups);
  const [lessons, setLessons] = useState(() => initialLessons.map((lesson) => ({
    ...lesson,
    sent: {},
    callsSent: lesson.status === "fechada" ? initialClasses.length : 0,
    callsTotal: initialClasses.length,
  })));
  const [activity, setActivity] = useState(initialActivity);
  const [lessonNotes, setLessonNotes] = useState(initialLessonNotes);
  const [composeNote, setComposeNote] = useState(false);
  const [notesFilterLessonId, setNotesFilterLessonId] = useState(null);
  const [marks, setMarks] = useState({});
  const [focusLessonId, setFocusLessonId] = useState(null);
  const [lessonView, setLessonView] = useState(null);
  const [toast, setToast] = useState("");
  const [profile, setProfile] = useState(() => ({
    name: account.name,
    email: account.email,
    phone: account.phone,
    location: account.location,
    jobTitle: account.jobTitle,
    photoUrl: null,
    ...loadProfile(),
  }));

  const currentGroup = groupById(groups, account.groupId) ?? groups[0];
  const permissions = currentGroup?.permissions ?? [];
  const platformItems = useMemo(
    () => PLATFORM_ITEMS.filter(([id]) => canViewScreen(permissions, id)),
    [permissions],
  );
  const governanceItems = useMemo(
    () => GOVERNANCE_ITEMS.filter(([id]) => canViewScreen(permissions, id)),
    [permissions],
  );
  const viewer = useMemo(() => ({
    ...profile,
    initials: initialsFrom(profile.name) || account.initials,
    groupName: currentGroup?.name ?? "Sem grupo",
  }), [profile, currentGroup]);

  function updateProfile(patch) {
    setProfile((current) => {
      const next = { ...current, ...patch };
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      } catch {
        setToast("A foto ficou só nesta sessão. O navegador não guardou o arquivo.");
        window.setTimeout(() => setToast(""), 2400);
      }
      return next;
    });
  }

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  const previousActiveRef = useRef("home");

  function navigate(id) {
    const target = id === "notes" ? "lessons" : id;
    if (target !== "profile" && !canViewScreen(permissions, target)) {
      notify("Seu grupo não tem acesso a esta tela");
      return;
    }
    setLessonView(null);
    setComposeNote(false);
    setActive((current) => {
      if (target === "profile" && current !== "profile") previousActiveRef.current = current;
      return target;
    });
    setMenuOpen(false);
  }

  useEffect(() => {
    if (active === "notes") setActive("lessons");
  }, [active]);

  function openLessonNotes(filterLessonId = null, compose = false) {
    setNotesFilterLessonId(lessons.some((item) => item.id === filterLessonId) ? filterLessonId : null);
    setLessonView(null);
    setComposeNote(Boolean(compose) && canAccess(permissions, "notes.create"));
    setModal("lesson-notes");
    setActive("lessons");
    setMenuOpen(false);
  }

  function openLessonMenu(lesson) {
    setFocusLessonId(lesson.id);
    setModal("lesson-menu");
  }

  function openCall(lesson) {
    setFocusLessonId(lesson.id);
    setLessonView("call");
    setModal(null);
    setActive("lessons");
  }

  function openActivity(lesson) {
    setFocusLessonId(lesson.id);
    setLessonView("activity");
    setModal(null);
    setActive("lessons");
  }

  function toggleMark(lessonId, personId, state) {
    setMarks((current) => {
      const lessonMarks = current[lessonId] ?? {};
      return {
        ...current,
        [lessonId]: { ...lessonMarks, [personId]: lessonMarks[personId] === state ? "" : state },
      };
    });
  }

  function logActivity(lessonId, kind, text, detail = "") {
    setActivity((current) => [
      { id: `act${Date.now()}`, lessonId, kind, text, detail, ...activityStamp() },
      ...current,
    ]);
  }

  function markAll(lessonId, personIds, state = "presente") {
    setMarks((current) => {
      const lessonMarks = { ...(current[lessonId] ?? {}) };
      for (const id of personIds) lessonMarks[id] = state;
      return { ...current, [lessonId]: lessonMarks };
    });
  }

  function sendCall(lessonId, classId) {
    const classLabel = classes.find((item) => item.id === classId)?.name ?? "turma";
    const isStudent = (person) => person.active && person.role === "aluno";
    const classStudents = people.filter((person) => isStudent(person) && person.classId === classId);
    // Quem ficou sem marcar entra como ausente no envio.
    const lessonMarks = { ...(marks[lessonId] ?? {}) };
    for (const person of classStudents) {
      if (!lessonMarks[person.id]) lessonMarks[person.id] = "ausente";
    }
    const presentInClass = classStudents.filter((person) => lessonMarks[person.id] === "presente").length;
    setMarks((current) => ({ ...current, [lessonId]: lessonMarks }));
    setLessons((current) => current.map((lesson) => {
      if (lesson.id !== lessonId) return lesson;
      const targets = lesson.classId ? [lesson.classId] : classes.map((item) => item.id);
      const sent = { ...(lesson.sent ?? {}), [classId]: true };
      const sentCount = targets.filter((id) => sent[id]).length;
      const students = people.filter((person) => isStudent(person) && targets.includes(person.classId));
      const present = students.filter((person) => lessonMarks[person.id] === "presente" && sent[person.classId]).length;
      const closed = sentCount >= targets.length;
      return {
        ...lesson,
        sent,
        callsSent: sentCount,
        callsTotal: targets.length,
        status: closed ? "fechada" : "aberta",
        present: closed ? present : lesson.present,
        expected: students.length || lesson.expected,
      };
    }));
    logActivity(
      lessonId,
      "chamada",
      `Enviou a chamada de ${classLabel}`,
      `${countLabel(presentInClass, "presente")} · ${countLabel(classStudents.length - presentInClass, "ausente")}`,
    );
    const lesson = lessons.find((item) => item.id === lessonId);
    const targets = lesson?.classId ? [lesson.classId] : classes.map((item) => item.id);
    const willClose = targets.every((id) => id === classId || lesson?.sent?.[id]);
    notify(willClose ? "Chamada enviada · aula fechada" : "Chamada enviada");
  }

  function deleteLesson() {
    const lesson = lessons.find((item) => item.id === focusLessonId);
    setLessons((current) => current.filter((item) => item.id !== focusLessonId));
    setLessonNotes((current) => current.filter((note) => note.lessonId !== focusLessonId));
    setLessonView(null);
    setFocusLessonId(null);
    setComposeNote(false);
    setModal(null);
    notify(lesson ? `Lição ${lesson.number} excluída` : "Aula excluída");
  }

  function saveLessonNote({ id, title, body, visibility, lessonId }) {
    const nextVisibility = visibility === "shared" ? "shared" : "private";
    // Só a nota compartilhada pertence a uma aula, e é sempre a que o professor escolheu.
    const target = nextVisibility === "shared" ? lessons.find((item) => item.id === lessonId) : null;
    if (nextVisibility === "shared" && !target) return;
    const nextLessonId = target?.id ?? null;
    const placeLabel = target ? ` na Lição ${target.number}` : " só para você";
    if (id) {
      setLessonNotes((current) => current.map((note) => (
        note.id === id ? { ...note, title, body, visibility: nextVisibility, lessonId: nextLessonId } : note
      )));
      notify(`Anotação atualizada${placeLabel}`);
      return;
    }
    setLessonNotes((current) => [
      ...current,
      { id: `n${Date.now()}`, lessonId: nextLessonId, title, body, visibility: nextVisibility },
    ]);
    notify(`Anotação salva${placeLabel}`);
  }

  const screen = useMemo(() => {
    if (active === "profile") {
      return (
        <ProfileScreen
          viewer={viewer}
          onChange={updateProfile}
          lessons={lessons}
          peopleCount={people.length}
          classCount={classes.length}
          onOpenLessons={() => navigate("lessons")}
          onBack={() => navigate(previousActiveRef.current || "home")}
          onToast={notify}
        />
      );
    }
    const view = active === "notes" ? "lessons" : active;
    if (!canViewScreen(permissions, view)) {
      return (
        <div className="desktop-page page-enter">
          <PageTitle eyebrow="Acesso" title="Sem permissão" subtitle="Seu grupo de usuário não libera esta tela." onBack={() => setActive("home")} />
          <article className="panel empty-card">
            <Shield size={28} />
            <h3>Tela bloqueada</h3>
            <p>Peça a um administrador para ajustar as permissões do grupo {currentGroup?.name}.</p>
            <button type="button" className="primary-button" onClick={() => setActive("home")}>Voltar ao início</button>
          </article>
        </div>
      );
    }
    if (active === "home") {
      return (
        <HomeScreen
          lessons={lessons}
          notes={lessonNotes}
          classCount={classes.length}
          onNavigate={navigate}
          onContinue={canAccess(permissions, "lessons.call") ? openCall : undefined}
          onOpenNotes={openLessonNotes}
          viewer={viewer}
        />
      );
    }
    if (view === "lessons") {
      const focusLesson = lessons.find((item) => item.id === focusLessonId) ?? lessons[0];
      if (lessonView === "call" && focusLesson) {
        return (
          <CallScreen
            lesson={focusLesson}
            classes={classes}
            people={people}
            marks={marks}
            onToggle={toggleMark}
            onMarkAll={markAll}
            onSend={sendCall}
            onBack={() => setLessonView(null)}
          />
        );
      }
      if (lessonView === "activity" && focusLesson) {
        return (
          <ActivityScreen
            lesson={focusLesson}
            items={activity.filter((item) => item.lessonId === focusLesson.id)}
            onBack={() => setLessonView(null)}
          />
        );
      }
      return (
        <LessonsScreen
          lessons={lessons}
          classes={classes}
          onCreate={canAccess(permissions, "lessons.create") ? setModal : undefined}
          onLessonMenu={openLessonMenu}
          onContinue={canAccess(permissions, "lessons.call") ? openCall : undefined}
        />
      );
    }
    if (active === "classes") {
      return (
        <ClassesScreen
          classes={classes}
          people={people}
          onAddPerson={canAccess(permissions, "people.create") ? (preset) => { setPersonPreset(preset); setModal("student"); } : undefined}
        />
      );
    }
    if (active === "people") {
      return (
        <PeopleScreen
          people={people}
          classes={classes}
          groups={groups}
          permissions={permissions}
          onCreate={(type) => { setPersonPreset(null); setModal(type); }}
        />
      );
    }
    if (active === "groups") {
      return (
        <GroupsScreen
          groups={groups}
          people={people}
          permissions={permissions}
          onSaveGroup={(id, patch) => {
            setGroups((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
            setToast("Grupo atualizado");
            window.setTimeout(() => setToast(""), 2200);
          }}
          onCreateGroup={() => {
            const created = {
              id: `g${Date.now()}`,
              name: "Novo grupo",
              description: "Defina as telas e funcionalidades deste grupo.",
              permissions: ["home.view"],
            };
            setGroups((current) => [...current, created]);
            setToast("Grupo criado");
            window.setTimeout(() => setToast(""), 2200);
            return created;
          }}
          onDeleteGroup={(id) => {
            setGroups((current) => current.filter((item) => item.id !== id));
            setToast("Grupo excluído");
            window.setTimeout(() => setToast(""), 2200);
          }}
        />
      );
    }
    if (active === "finance") {
      return <FinanceScreen school={school} onCreate={canAccess(permissions, "finance.create") ? setModal : undefined} />;
    }
    if (active === "overview") return <OverviewScreen school={school} people={people} lessons={lessons} />;
    return (
      <SettingsScreen
        school={school}
        people={people}
        onSaveSchool={(next) => {
          setSchool(next);
          try {
            localStorage.setItem(CHURCH_KEY, JSON.stringify(next));
          } catch {
            notify("A igreja ficou só nesta sessão.");
            return;
          }
          notify("Igreja cadastrada");
        }}
        onOpenGroups={() => navigate("groups")}
      />
    );
  }, [active, lessons, classes, people, groups, permissions, currentGroup, viewer, school, focusLessonId, lessonView, marks, activity, lessonNotes]);

  if (!logged) {
    return (
      <>
        {boot !== "done" && <BootScreen leaving={boot === "leave"} />}
        <Login
          onEnter={() => {
            setLogged(true);
            playBoot();
          }}
        />
      </>
    );
  }

  function saveModal(payload = {}) {
    if (payload.type === "student" && payload.person) {
      const person = payload.person;
      setPeople((current) => [
        {
          id: `p${Date.now()}`,
          name: person.name,
          role: person.role,
          classId: person.classId,
          groupId: person.groupId,
          birthday: person.birthday,
          phone: person.phone,
          email: person.email,
          sex: person.sex,
          address: "",
          guardian1: "",
          guardian2: "",
          enrolledAt: "2026-12-16",
          active: true,
          photoUrl: person.photoUrl ?? null,
          avatar: person.avatar ?? null,
        },
        ...current,
      ]);
    }
    if (payload.type === "lesson" && payload.lesson) {
      const lesson = payload.lesson;
      const newId = `l${Date.now()}`;
      const parsed = Number(String(lesson.number).replace(",", "."));
      const nextNumber = Number.isFinite(parsed) && parsed > 0
        ? parsed
        : Math.max(0, ...lessons.map((item) => Number(item.number) || 0)) + 1;
      const expected = people.filter((item) => item.role === "aluno" && item.classId === lesson.classId).length;
      setLessons((current) => [
        ...current,
        {
          id: newId,
          number: nextNumber,
          date: lesson.date,
          title: lesson.title.trim(),
          content: lesson.content.trim(),
          classId: lesson.classId,
          status: "aberta",
          present: 0,
          expected,
          sent: {},
          callsSent: 0,
          callsTotal: lesson.classId ? 1 : classes.length,
        },
      ]);
      logActivity(newId, "cadastro", `Cadastrou a aula Lição ${nextNumber}`, formatShortDate(lesson.date));
      setModal(null);
      setToast("Aula cadastrada");
      window.setTimeout(() => setToast(""), 2200);
      return;
    }
    if (payload.type === "lesson-update" && payload.lesson) {
      const next = payload.lesson;
      const before = lessons.find((item) => item.id === next.id);
      if (!before) {
        setModal(null);
        return;
      }
      const parsed = Number(String(next.number).replace(",", "."));
      const number = Number.isFinite(parsed) && parsed > 0 ? parsed : before.number;
      const classId = next.classId || "";
      const title = next.title.trim();
      const content = next.content.trim();
      const changes = [];
      if (number !== before.number) changes.push(`Número ${before.number} → ${number}`);
      if (next.date !== before.date) changes.push(`Data ${formatShortDate(before.date)} → ${formatShortDate(next.date)}`);
      if (classId !== (before.classId ?? "")) {
        const label = (id) => (id ? lessonClassName(classes, id) : "Todas as turmas");
        changes.push(`Turma ${label(before.classId)} → ${label(classId)}`);
      }
      if (title !== (before.title ?? "")) changes.push("Título alterado");
      if (content !== (before.content ?? "")) changes.push("Conteúdo alterado");
      if (changes.length === 0) {
        setModal(null);
        notify("Nada foi alterado");
        return;
      }
      setLessons((current) => current.map((item) => {
        if (item.id !== next.id) return item;
        const updated = { ...item, number, date: next.date, classId, title, content };
        if (classId === (item.classId ?? "")) return updated;
        const sent = item.sent ?? {};
        // Aula já fechada sem registro por turma: mantém como está.
        if (item.status === "fechada" && !Object.values(sent).some(Boolean)) return updated;
        // A turma mudou: refaz a contagem de chamadas para as turmas da aula.
        const targets = classId ? [classId] : classes.map((entry) => entry.id);
        const sentCount = targets.filter((id) => sent[id]).length;
        const students = people.filter((person) => person.active && person.role === "aluno" && targets.includes(person.classId));
        const lessonMarks = marks[item.id] ?? {};
        const closed = targets.length > 0 && sentCount >= targets.length;
        return {
          ...updated,
          callsSent: sentCount,
          callsTotal: targets.length,
          status: closed ? "fechada" : "aberta",
          present: closed ? students.filter((person) => lessonMarks[person.id] === "presente").length : 0,
          expected: students.length,
        };
      }));
      logActivity(next.id, "alteração", `Alterou a aula Lição ${number}`, changes.join(" · "));
      setModal(null);
      notify("Aula atualizada");
      return;
    }
    setModal(null);
    setToast("Alterações salvas");
    window.setTimeout(() => setToast(""), 2200);
  }

  return (
    <>
    {boot !== "done" && <BootScreen leaving={boot === "leave"} />}
    <div className="portal-shell">
      <div className="portal-frame">
        <Sidebar
          active={active}
          onNavigate={navigate}
          platformItems={platformItems}
          governanceItems={governanceItems}
          collapsed={collapsed}
          onToggleCollapsed={() => {
            setCollapsed((value) => {
              localStorage.setItem("sas.menu-collapsed", value ? "0" : "1");
              return !value;
            });
          }}
          mobileOpen={menuOpen}
          onCloseMobile={() => setMenuOpen(false)}
          schoolName={school.name}
        />
        <div className="portal-content">
          <AppHeader
            schoolName={school.name}
            viewer={viewer}
            theme={theme}
            onToggleTheme={() => setTheme((current) => (current === "black" ? "light" : "black"))}
            onOpenMenu={() => setMenuOpen(true)}
            onOpenProfile={() => navigate("profile")}
            onLogout={() => {
              setLogged(false);
              setActive("home");
              setMenuOpen(false);
              playBoot();
            }}
          />
          <main className="portal-main">{screen}</main>
        </div>
      </div>
      {modal && (
        <ActionModal
          type={modal}
          groups={groups}
          classes={classes}
          people={people}
          lesson={lessons.find((item) => item.id === focusLessonId) ?? null}
          lessons={lessons}
          lessonNotes={lessonNotes}
          notesFilterLesson={modal === "lesson-notes" ? lessons.find((item) => item.id === notesFilterLessonId) ?? null : null}
          canEditNotes={canAccess(permissions, "notes.create")}
          composingNote={composeNote}
          personPreset={modal === "student" ? personPreset : null}
          onClose={() => { setModal(null); setComposeNote(false); }}
          onSave={saveModal}
          onEditLesson={() => setModal("lesson-edit")}
          onOpenCall={() => {
            const lesson = lessons.find((item) => item.id === focusLessonId);
            if (lesson) openCall(lesson);
          }}
          onOpenActivity={() => {
            const lesson = lessons.find((item) => item.id === focusLessonId);
            if (lesson) openActivity(lesson);
          }}
          onOpenNotes={() => openLessonNotes(focusLessonId, false)}
          onSaveNote={saveLessonNote}
          onDeleteLesson={deleteLesson}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
    </>
  );
}
