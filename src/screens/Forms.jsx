import { useState } from "react";
import { Field, Sheet } from "../ui";

export function CreateSheet({ school, onClose, onPick }) {
  return (
    <Sheet title="O que você quer criar?" kicker={school.name} onClose={onClose}>
      <button className="choice" onClick={() => onPick("lesson")}><span className="grow"><strong>Nova aula</strong><small>As turmas recebem a chamada na hora</small></span></button>
      <button className="choice" onClick={() => onPick("student")}><span className="grow"><strong>Novo aluno</strong><small>Nome, turma e dados de contato</small></span></button>
      <button className="choice" onClick={() => onPick("teacher")}><span className="grow"><strong>Novo professor</strong><small>Mesmos campos do aluno, com acesso ao app</small></span></button>
      <button className="choice" onClick={() => onPick("class")}><span className="grow"><strong>Nova turma</strong><small>Nome e faixa etária</small></span></button>
      <button className="choice" onClick={() => onPick("finance")}><span className="grow"><strong>Novo lançamento</strong><small>Entrada ou saída do período</small></span></button>
    </Sheet>
  );
}

export function PersonForm({ role, classes, onClose, onSave }) {
  const [form, setForm] = useState({
    name: "",
    classId: classes[0]?.id ?? "",
    sex: "",
    birthday: "",
    phone: "",
    email: "",
    address: "",
    guardian1: "",
    guardian2: "",
  });
  const [extra, setExtra] = useState(false);
  const [currentRole, setCurrentRole] = useState(role);
  const [error, setError] = useState("");

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function save() {
    if (!form.name.trim() || !form.classId) {
      setError("Nome e turma são obrigatórios.");
      return;
    }
    onSave({ ...form, role: currentRole, name: form.name.trim() });
  }

  return (
    <Sheet title={currentRole === "professor" ? "Novo professor" : "Novo aluno"} kicker="Pessoas" onClose={onClose}>
      <p className="sub">Só o nome e a turma são obrigatórios. O resto pode ficar para depois.</p>
      <div className="segment">
        <button type="button" className={currentRole === "aluno" ? "on" : ""} onClick={() => setCurrentRole("aluno")}>Aluno</button>
        <button type="button" className={currentRole === "professor" ? "on" : ""} onClick={() => setCurrentRole("professor")}>Professor</button>
      </div>
      <Field label="Nome completo">
        <input aria-label="Nome completo" placeholder="Nome e sobrenome" value={form.name} onChange={(event) => set("name", event.target.value)} />
      </Field>
      <div className="two">
        <Field label="Turma">
          <select aria-label="Turma" value={form.classId} onChange={(event) => set("classId", event.target.value)}>
            {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </Field>
        <Field label="Sexo">
          <select aria-label="Sexo" value={form.sex} onChange={(event) => set("sex", event.target.value)}>
            <option value="">—</option>
            <option value="F">F</option>
            <option value="M">M</option>
          </select>
        </Field>
      </div>
      <div className="two">
        <Field label="Nascimento">
          <input aria-label="Nascimento" placeholder="00/00/0000" value={form.birthday} onChange={(event) => set("birthday", event.target.value)} />
        </Field>
        <Field label="Telefone">
          <input aria-label="Telefone" placeholder="(00) 00000-0000" value={form.phone} onChange={(event) => set("phone", event.target.value)} />
        </Field>
      </div>
      <Field label="E-mail">
        <input aria-label="E-mail" placeholder="nome@email.com" value={form.email} onChange={(event) => set("email", event.target.value)} />
      </Field>
      <button className="btn-ghost" type="button" onClick={() => setExtra((value) => !value)}>
        {extra ? "Ocultar dados extras" : "+ Dados extras"}
      </button>
      {extra && (
        <>
          <Field label="Endereço"><input value={form.address} onChange={(event) => set("address", event.target.value)} /></Field>
          <Field label="Responsável 1"><input value={form.guardian1} onChange={(event) => set("guardian1", event.target.value)} /></Field>
          <Field label="Responsável 2"><input value={form.guardian2} onChange={(event) => set("guardian2", event.target.value)} /></Field>
        </>
      )}
      {error && <p className="error">{error}</p>}
      <button className="btn" style={{ marginTop: 16 }} onClick={save}>
        Cadastrar {currentRole === "professor" ? "professor" : "aluno"}
      </button>
    </Sheet>
  );
}

export function LessonForm({ onClose, onSave }) {
  const [number, setNumber] = useState("11");
  const [date, setDate] = useState("2026-12-13");
  return (
    <Sheet title="Nova aula" kicker="Aulas" onClose={onClose}>
      <Field label="Número da lição"><input value={number} onChange={(event) => setNumber(event.target.value)} /></Field>
      <Field label="Data"><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></Field>
      <button className="btn" style={{ marginTop: 16 }} onClick={() => onSave({ number: Number(number), date })}>Criar aula</button>
    </Sheet>
  );
}

export function ClassForm({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [ages, setAges] = useState("");
  return (
    <Sheet title="Nova turma" kicker="Turmas" onClose={onClose}>
      <Field label="Nome"><input value={name} onChange={(event) => setName(event.target.value)} /></Field>
      <Field label="Faixa etária"><input value={ages} onChange={(event) => setAges(event.target.value)} placeholder="7 a 10 anos" /></Field>
      <button className="btn" style={{ marginTop: 16 }} disabled={!name.trim()} onClick={() => onSave({ name: name.trim(), ages: ages.trim() || "A definir" })}>Criar turma</button>
    </Sheet>
  );
}

export function FinanceForm({ onClose, onSave }) {
  const [kind, setKind] = useState("entrada");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  return (
    <Sheet title="Novo lançamento" kicker="Financeiro" onClose={onClose}>
      <div className="segment">
        <button type="button" className={kind === "entrada" ? "on" : ""} onClick={() => setKind("entrada")}>Entrada</button>
        <button type="button" className={kind === "saida" ? "on" : ""} onClick={() => setKind("saida")}>Saída</button>
      </div>
      <Field label="Valor"><input inputMode="decimal" placeholder="0,00" value={amount} onChange={(event) => setAmount(event.target.value)} /></Field>
      <Field label="Descrição"><input value={note} onChange={(event) => setNote(event.target.value)} /></Field>
      <button className="btn" style={{ marginTop: 16 }} disabled={!amount.trim()} onClick={() => onSave({ kind, amount, note })}>Lançar</button>
    </Sheet>
  );
}

export function MoreSheet({ onClose, onTransfer, onImport }) {
  return (
    <Sheet title="Mais opções" onClose={onClose}>
      <button className="choice" onClick={onTransfer}><span className="grow"><strong>Troca de turma</strong><small>Alunos que passaram da idade da turma</small></span></button>
      <button className="choice" onClick={onImport}><span className="grow"><strong>Importar em lote</strong><small>Cadastrar várias pessoas por planilha</small></span></button>
      <button className="choice" onClick={onImport}><span className="grow"><strong>Baixar o modelo em branco</strong><small>A planilha com as colunas do cadastro</small></span></button>
      <button className="btn-ghost" onClick={onClose}>Cancelar</button>
    </Sheet>
  );
}

export function SimpleSheet({ title, text, onClose }) {
  return (
    <Sheet title={title} onClose={onClose}>
      <p className="sub">{text}</p>
      <button className="btn" style={{ marginTop: 16 }} onClick={onClose}>Entendi</button>
    </Sheet>
  );
}
