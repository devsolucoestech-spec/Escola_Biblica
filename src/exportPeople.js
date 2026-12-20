function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? "").trim());
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "";
}

function formatSex(value) {
  if (value === "F") return "Feminino";
  if (value === "M") return "Masculino";
  return "";
}

const COLUMNS = [
  { header: "Nome", key: "name", width: 28 },
  { header: "Papel", key: "role", width: 14 },
  { header: "Turma", key: "className", width: 16 },
  { header: "Grupo", key: "groupName", width: 16 },
  { header: "Nascimento", key: "birthday", width: 13 },
  { header: "Sexo", key: "sex", width: 11 },
  { header: "Telefone", key: "phone", width: 16 },
  { header: "E-mail", key: "email", width: 28 },
  { header: "Endereço", key: "address", width: 34 },
  { header: "Responsável 1", key: "guardian1", width: 24 },
  { header: "Responsável 2", key: "guardian2", width: 24 },
  { header: "Entrada", key: "enrolledAt", width: 12 },
  { header: "Status", key: "status", width: 10 },
];

export function peopleToRows(people, classMap, groupMap) {
  return people.map((person) => ({
    name: person.name ?? "",
    role: person.role === "professor" ? "Professor(a)" : "Aluno",
    className: classMap[person.classId] ?? "",
    groupName: groupMap[person.groupId] ?? "Sem grupo",
    birthday: formatDate(person.birthday),
    sex: formatSex(person.sex),
    phone: person.phone ?? "",
    email: person.email ?? "",
    address: person.address ?? "",
    guardian1: person.guardian1 ?? "",
    guardian2: person.guardian2 ?? "",
    enrolledAt: formatDate(person.enrolledAt),
    status: person.active === false ? "Inativo" : "Ativo",
  }));
}

export async function buildPeopleWorkbook(ExcelJS, rows) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "SAS";
  workbook.created = new Date();
  const sheet = workbook.addWorksheet("Pessoas", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = COLUMNS;
  sheet.addRows(rows);
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFC50022" } };
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: COLUMNS.length } };
  return workbook;
}

export function peopleExportFileName(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `pessoas-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.xlsx`;
}

export async function exportPeopleToExcel(people, classMap, groupMap) {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = await buildPeopleWorkbook(ExcelJS, peopleToRows(people, classMap, groupMap));
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = peopleExportFileName();
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
