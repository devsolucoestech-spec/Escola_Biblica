export const account = {
  name: "Ana Ribeiro",
  initials: "AR",
  email: "ana.ribeiro@exemplo.com",
  handle: "anaribeiro",
  groupId: "admin",
  phone: "(19) 98800-1122",
  location: "Campinas, SP",
  jobTitle: "Coordenadora",
};

export function initialsFrom(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function firstTwoNames(name) {
  return String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).join(" ");
}

/** Telas e funcionalidades que um grupo pode liberar. */
export const permissionCatalog = [
  {
    screen: "home",
    label: "Início",
    features: [{ id: "home.view", label: "Acessar a tela" }],
  },
  {
    screen: "lessons",
    label: "Aulas",
    features: [
      { id: "lessons.view", label: "Acessar a tela" },
      { id: "lessons.create", label: "Criar e editar aulas" },
      { id: "lessons.call", label: "Registrar chamadas" },
    ],
  },
  {
    screen: "notes",
    label: "Anotações da aula",
    features: [
      { id: "notes.view", label: "Ver anotações da aula" },
      { id: "notes.create", label: "Criar e editar anotações" },
    ],
  },
  {
    screen: "classes",
    label: "Turmas",
    features: [
      { id: "classes.view", label: "Acessar a tela" },
      { id: "classes.manage", label: "Gerenciar turmas e membros" },
    ],
  },
  {
    screen: "people",
    label: "Pessoas",
    features: [
      { id: "people.view", label: "Acessar a tela" },
      { id: "people.create", label: "Criar e editar cadastros" },
      { id: "people.export", label: "Exportar lista" },
    ],
  },
  {
    screen: "groups",
    label: "Grupos",
    features: [
      { id: "groups.view", label: "Acessar a tela" },
      { id: "groups.manage", label: "Criar grupos e alterar permissões" },
    ],
  },
  {
    screen: "finance",
    label: "Financeiro",
    features: [
      { id: "finance.view", label: "Acessar a tela" },
      { id: "finance.create", label: "Criar lançamentos" },
      { id: "finance.export", label: "Exportar extrato" },
    ],
  },
  {
    screen: "overview",
    label: "Visão geral",
    features: [{ id: "overview.view", label: "Acessar a tela" }],
  },
  {
    screen: "settings",
    label: "Ajustes",
    features: [
      { id: "settings.view", label: "Acessar a tela" },
      { id: "settings.manage", label: "Alterar configurações da escola" },
    ],
  },
];

export const allPermissionIds = permissionCatalog.flatMap((item) =>
  item.features.map((feature) => feature.id),
);

function group(id, name, description, permissions) {
  return { id, name, description, permissions };
}

export const initialGroups = [
  group(
    "admin",
    "Administrador",
    "Acesso total às telas e às funcionalidades da escola.",
    [...allPermissionIds],
  ),
  group(
    "secretario",
    "Secretário",
    "Cuida de cadastros, aulas e financeiro, sem alterar grupos nem ajustes críticos.",
    [
      "home.view",
      "lessons.view",
      "lessons.create",
      "lessons.call",
      "notes.view",
      "notes.create",
      "classes.view",
      "classes.manage",
      "people.view",
      "people.create",
      "people.export",
      "finance.view",
      "finance.create",
      "finance.export",
      "overview.view",
      "settings.view",
    ],
  ),
  group(
    "professor",
    "Professor",
    "Acompanha a própria turma, registra chamadas e anotações.",
    [
      "home.view",
      "lessons.view",
      "lessons.call",
      "notes.view",
      "notes.create",
      "classes.view",
      "people.view",
      "overview.view",
    ],
  ),
  group(
    "aluno",
    "Aluno",
    "Sem acesso ao painel administrativo. Obrigatório para quem só está matriculado.",
    [],
  ),
];

export function groupById(groups, id) {
  return groups.find((item) => item.id === id) ?? null;
}

export function canAccess(permissions, key) {
  return permissions.includes("*") || permissions.includes(key);
}

export function canViewScreen(permissions, screen) {
  return canAccess(permissions, `${screen}.view`) || canAccess(permissions, "*");
}

export const initialSchool = {
  name: "Congregação Esperança",
  pastor: "",
  responsibleId: "",
  phone: "",
  email: "",
  zip: "",
  street: "",
  number: "",
  district: "",
  city: "Campinas",
  state: "SP",
};

export const initialClasses = [
  { id: "sementes", name: "Sementes", ages: "3 a 6 anos", order: 1 },
  { id: "caminheiros", name: "Caminheiros", ages: "7 a 10 anos", order: 2 },
  { id: "jovens", name: "Jovens", ages: "11 a 17 anos", order: 3 },
  { id: "adultos", name: "Adultos", ages: "18 a 59 anos", order: 4 },
  { id: "intercessao", name: "Intercessão", ages: "60 anos ou mais", order: 5 },
];

/** `avatar` é o id de um ícone em `src/avatars.js`; `photoUrl` (foto enviada) tem prioridade. */
export const initialPeople = [
  person("p1", "Helena Costa", "aluno", "sementes", "2019-04-02", "aluno", { avatar: "a6" }),
  person("p2", "Pedro Lima", "aluno", "sementes", "2018-11-19", "aluno", { avatar: "a5" }),
  person("p3", "Alice Nunes", "aluno", "sementes", "2020-01-08", "aluno", { avatar: "a10" }),
  person("p4", "Miguel Prado", "aluno", "caminheiros", "2015-07-22", "aluno", { avatar: "a1" }),
  person("p5", "Laura Mendes", "aluno", "caminheiros", "2014-12-15", "aluno", { avatar: "a2" }),
  person("p6", "Theo Barbosa", "aluno", "caminheiros", "2016-03-30", "aluno", { avatar: "a11" }),
  person("p7", "Sofia Duarte", "aluno", "jovens", "2011-09-14", "aluno", { avatar: "a9" }),
  person("p8", "Igor Pacheco", "aluno", "jovens", "2010-02-11", "aluno", { avatar: "a3" }),
  person("p9", "Beatriz Ramos", "aluno", "jovens", "2012-06-05", "aluno", { avatar: "a4" }),
  person("p10", "Caio Ferreira", "aluno", "adultos", "1994-08-18", "aluno", { avatar: "a7" }),
  person("p11", "Renata Melo", "aluno", "adultos", "1988-01-27", "aluno", { avatar: "a2" }),
  person("p12", "Otávio Dias", "aluno", "adultos", "1991-05-09", "aluno", { avatar: "a11" }),
  person("p13", "Lívia Campos", "aluno", "intercessao", "1958-12-15", "aluno", { avatar: "a12" }),
  person("p14", "Marcos Teixeira", "aluno", "intercessao", "1952-10-03", "aluno", { avatar: "a8" }),
  person("p15", "Nina Albuquerque", "aluno", "intercessao", "1961-04-21", "aluno", { avatar: "a4" }),
  person("t1", "Clara Vasconcelos", "professor", "sementes", "1986-02-14", "secretario", { avatar: "a4" }),
  person("t2", "Paulo Henrique", "professor", "caminheiros", "1982-09-01", "professor", { avatar: "a7" }),
  person("t3", "Rita Gomes", "professor", "jovens", "1979-12-08", "professor", { avatar: "a9" }),
  person("t4", "André Luz", "professor", "adultos", "1975-03-19", "professor", { avatar: "a1" }),
  person("t5", "Fernanda Brito", "professor", "intercessao", "1984-07-25", "professor", { avatar: "a10" }),
  person("t6", "Sérgio Antunes", "professor", "sementes", "1980-11-02", "professor", { avatar: "a8" }),
  person("t7", "Elisa Moraes", "professor", "caminheiros", "1990-06-17", "professor", { avatar: "a2" }),
  person("t8", "João Batista", "professor", "jovens", "1977-01-30", "professor", { avatar: "a3" }),
  person("t9", "Vicente Rocha", "professor", "adultos", "1969-08-12", "professor", { avatar: "a8" }),
  person("t10", "Helena Martins", "professor", "intercessao", "1983-05-06", "professor", { avatar: "a12" }),
];

function person(id, name, role, classId, birthday, groupId, extras = {}) {
  return {
    id,
    name,
    role,
    classId,
    groupId,
    birthday,
    phone: "",
    email: "",
    sex: "",
    address: "",
    guardian1: "",
    guardian2: "",
    enrolledAt: "2026-02-01",
    active: true,
    photoUrl: null,
    avatar: null,
    ...extras,
  };
}

export const initialLessons = [
  {
    id: "l10",
    number: 10,
    date: "2026-12-06",
    status: "aberta",
    present: 0,
    expected: 25,
  },
  {
    id: "l9",
    number: 9,
    date: "2026-11-29",
    status: "pendente",
    present: 0,
    expected: 23,
  },
  {
    id: "l8",
    number: 8,
    date: "2026-11-22",
    status: "fechada",
    present: 19,
    expected: 23,
  },
];

export const initialNotes = [
  {
    id: "n1",
    title: "Primeira nota",
    body: "Tópicos, versículos e o que conferir antes do domingo.",
  },
];

/** Anotações de exemplo do professor.
 *  visibility: "private" = só o professor (lessonId: null);
 *  "shared" = alunos da aula escolhida também veem (lessonId obrigatório).
 */
export const initialLessonNotes = [
  {
    id: "n1",
    lessonId: null,
    title: "Prepare a próxima aula aqui",
    body: "Tópicos, versículos e lembretes para a aula de domingo.",
    visibility: "private",
  },
  {
    id: "n2",
    lessonId: "l10",
    title: "Perguntas para a turma",
    body: "O que a turma já sabe? Quais dúvidas abrir no início?",
    visibility: "shared",
  },
  {
    id: "n3",
    lessonId: null,
    title: "Ideias de dinâmica",
    body: "Separar uma atividade curta em dupla para abrir a conversa.",
    visibility: "private",
  },
  {
    id: "n4",
    lessonId: "l9",
    title: "Versículos da semana",
    body: "Anotar os textos principais e um lembrete de aplicação.",
    visibility: "shared",
  },
];

export const initialActivity = [
  {
    id: "a1",
    lessonId: "l10",
    kind: "alteração",
    text: "Alterou a aula Lição 10",
    detail: "Número 9 → 10",
    at: "22h45",
    day: "2026-11-22",
  },
  {
    id: "a2",
    lessonId: "l10",
    kind: "cadastro",
    text: "Cadastrou a aula Lição 9",
    detail: "",
    at: "22h16",
    day: "2026-11-22",
  },
];

export const departments = ["Infantil", "Juniores", "Jovens", "Adultos", "Melhor idade"];

export function className(classes, id) {
  return classes.find((item) => item.id === id)?.name ?? "Sem turma";
}

export function formatLongDate(iso) {
  const date = new Date(`${iso}T12:00:00`);
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatShortDate(iso) {
  const date = new Date(`${iso}T12:00:00`);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  }).format(date);
}

export function weekdayLabel(date = new Date()) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

const HEADER_WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export function headerDateLabel(date = new Date()) {
  const weekday = HEADER_WEEKDAYS[date.getDay()];
  const rest = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  return `${weekday}, ${rest}`;
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function firstAndLast(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  return `${parts[0]} ${parts[parts.length - 1]}`;
}
