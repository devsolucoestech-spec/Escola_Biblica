import { useMemo, useState } from "react";
import {
  account,
  departments,
  initialActivity,
  initialClasses,
  initialLessons,
  initialNotes,
  initialPeople,
  initialSchool,
} from "./data";
import { BottomNav } from "./ui";
import { Login } from "./screens/Login";
import { Home } from "./screens/Home";
import { Activity, LessonSheet, Lessons } from "./screens/Lessons";
import { People } from "./screens/People";
import { Overview } from "./screens/Overview";
import { Call } from "./screens/Call";
import { Settings } from "./screens/Settings";
import { ClassForm, CreateSheet, FinanceForm, LessonForm, MoreSheet, PersonForm, SimpleSheet } from "./screens/Forms";

export default function App() {
  const [session, setSession] = useState(null);
  const [school, setSchool] = useState({ ...initialSchool, trialDays: 10, classCount: initialClasses.length });
  const [classes, setClasses] = useState(initialClasses);
  const [people, setPeople] = useState(initialPeople);
  const [lessons, setLessons] = useState(initialLessons.map((lesson) => ({ ...lesson, callsSent: lesson.status === "fechada" ? 5 : 0, callsTotal: 5, sent: {} })));
  const [notes, setNotes] = useState(initialNotes);
  const [activity, setActivity] = useState(initialActivity);
  const [marks, setMarks] = useState({});
  const [tab, setTab] = useState("home");
  const [page, setPage] = useState(null);
  const [sheet, setSheet] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [notice, setNotice] = useState(null);

  const birthdays = useMemo(
    () => people.filter((item) => item.active && item.birthday?.includes("-12-")),
    [people],
  );

  function enter(next) {
    setSession(next);
    setTab("home");
    setPage(null);
  }

  function addPerson(form) {
    setPeople((current) => [
      {
        id: `n${Date.now()}`,
        active: true,
        enrolledAt: new Date().toISOString().slice(0, 10),
        ...form,
      },
      ...current,
    ]);
    setSheet(null);
    setTab("people");
  }

  function addLesson(form) {
    const lesson = {
      id: `l${Date.now()}`,
      number: form.number || lessons.length + 1,
      date: form.date,
      status: "aberta",
      present: 0,
      expected: people.filter((item) => item.role === "aluno" && item.active).length,
      callsSent: 0,
      callsTotal: classes.length,
      sent: {},
    };
    setLessons((current) => [lesson, ...current]);
    setActivity((current) => [
      { id: `act${Date.now()}`, lessonId: lesson.id, kind: "cadastro", text: `Cadastrou a aula Lição ${lesson.number}`, detail: "", at: "agora", day: lesson.date },
      ...current,
    ]);
    setSheet(null);
    setTab("lessons");
  }

  function sendCall(classId) {
    if (!selectedLesson) return;
    setLessons((current) => current.map((lesson) => {
      if (lesson.id !== selectedLesson.id) return lesson;
      const sent = { ...lesson.sent, [classId]: true };
      const callsSent = Object.values(sent).filter(Boolean).length;
      return { ...lesson, sent, callsSent };
    }));
    setSelectedLesson((lesson) => lesson && ({
      ...lesson,
      sent: { ...lesson.sent, [classId]: true },
      callsSent: Object.values({ ...lesson.sent, [classId]: true }).filter(Boolean).length,
    }));
    setNotice({ title: "Chamada enviada", text: "A turma entrou no resumo desta aula." });
  }

  if (!session) {
    return (
      <Login onEnter={enter} />
    );
  }

  const lesson = lessons.find((item) => item.id === selectedLesson?.id) ?? selectedLesson;

  let body = null;
  if (page === "settings") {
    body = (
      <Settings
        school={school}
        classes={classes}
        departments={departments}
        account={account}
        onBack={() => setPage(null)}
        onChangeSchool={setSchool}
      />
    );
  } else if (page === "call" && lesson) {
    body = (
      <Call
        lesson={lesson}
        classes={classes}
        people={people}
        marks={marks}
        shortNames={false}
        onToggle={(id, state) => setMarks((current) => ({ ...current, [id]: current[id] === state ? "" : state }))}
        onSend={sendCall}
        onBack={() => setPage(null)}
      />
    );
  } else if (page === "activity" && lesson) {
    body = (
      <Activity
        lesson={lesson}
        items={activity.filter((item) => item.lessonId === lesson.id)}
        onBack={() => setPage(null)}
      />
    );
  } else if (tab === "home") {
    body = (
      <Home
        school={{ ...school, classCount: classes.length }}
        lessons={lessons}
        notes={notes}
        birthdays={birthdays}
        onLessons={() => setTab("lessons")}
        onContinue={(item) => { setSelectedLesson(item); setPage("call"); }}
        onSettings={() => setPage("settings")}
        onNote={() => setNotes((current) => [{ id: `note${Date.now()}`, title: "Nova nota", body: "Anotação local para a próxima aula." }, ...current])}
      />
    );
  } else if (tab === "lessons") {
    body = (
      <Lessons
        school={school}
        lessons={lessons}
        onOpen={(item, mode) => {
          setSelectedLesson(item);
          if (mode === "call") setPage("call");
          else setSheet("lesson");
        }}
        onSchedule={() => setNotice({ title: "Escala dos professores", text: "Cada turma mostra o professor da escala de domingo. A edição da escala entra na próxima etapa." })}
        onPending={() => setNotice({ title: "Chamadas pendentes", text: "As aulas em aberto continuam na lista até todas as turmas enviarem a chamada." })}
      />
    );
  } else if (tab === "people") {
    body = (
      <People
        school={school}
        classes={classes}
        people={people}
        onMore={() => setSheet("more")}
        onInactive={() => setNotice({ title: "Cadastros inativos", text: "Quem for arquivado sai da lista principal e permanece aqui." })}
        onExport={() => setNotice({ title: "Planilha", text: "A exportação gera a lista de alunos, professores e turmas. Neste protótipo o arquivo ainda não é baixado." })}
        onOpen={() => setSheet("person-detail")}
      />
    );
  } else {
    body = (
      <Overview
        school={school}
        lessons={lessons}
        classes={classes}
        onSettings={() => setPage("settings")}
        onLesson={(item) => { setSelectedLesson(item); setSheet("lesson"); }}
      />
    );
  }

  return (
    <div className="app-frame">
      {body}
      {!page && <BottomNav tab={tab} onTab={setTab} onCreate={() => setSheet("create")} />}
      {sheet === "create" && (
        <CreateSheet
          school={school}
          onClose={() => setSheet(null)}
          onPick={(kind) => setSheet(kind === "lesson" ? "new-lesson" : kind)}
        />
      )}
      {(sheet === "student" || sheet === "teacher") && (
        <PersonForm role={sheet === "teacher" ? "professor" : "aluno"} classes={classes} onClose={() => setSheet(null)} onSave={addPerson} />
      )}
      {sheet === "lesson" && lesson && (
        <LessonSheet
          lesson={lesson}
          onClose={() => setSheet(null)}
          onEdit={() => setSheet("edit-lesson")}
          onCall={() => { setSheet(null); setPage("call"); }}
          onActivity={() => { setSheet(null); setPage("activity"); }}
          onDelete={() => {
            setLessons((current) => current.filter((item) => item.id !== lesson.id));
            setSheet(null);
          }}
        />
      )}
      {sheet === "new-lesson" && (
        <LessonForm onClose={() => setSheet(null)} onSave={addLesson} />
      )}
      {sheet === "edit-lesson" && (
        <LessonForm
          onClose={() => setSheet(null)}
          onSave={(form) => {
            setLessons((current) => current.map((item) => item.id === lesson.id ? { ...item, number: form.number, date: form.date } : item));
            setSheet(null);
          }}
        />
      )}
      {sheet === "class" && (
        <ClassForm
          onClose={() => setSheet(null)}
          onSave={(form) => {
            setClasses((current) => [...current, { id: `c${Date.now()}`, order: current.length + 1, ...form }]);
            setSheet(null);
            setTab("people");
          }}
        />
      )}
      {sheet === "finance" && (
        <FinanceForm
          onClose={() => setSheet(null)}
          onSave={() => {
            setSheet(null);
            setNotice({ title: "Lançamento guardado", text: "A entrada ou a saída entra no movimento do período, na visão geral." });
          }}
        />
      )}
      {sheet === "more" && (
        <MoreSheet
          onClose={() => setSheet(null)}
          onTransfer={() => setNotice({ title: "Troca de turma", text: "A lista mostra alunos cuja idade passou da faixa da turma atual." })}
          onImport={() => setNotice({ title: "Importar em lote", text: "O modelo traz nome, turma, nascimento, telefone e e-mail. A leitura da planilha entra na próxima etapa." })}
        />
      )}
      {notice && <SimpleSheet title={notice.title} text={notice.text} onClose={() => { setNotice(null); if (sheet === "more") setSheet(null); }} />}
    </div>
  );
}
