export const USERS = {
  "ana@x.pt": { id: "11111111-1111-1111-1111-111111111111", name: "Ana Silva" },
  "bruno@x.pt": { id: "22222222-2222-2222-2222-222222222222", name: "Bruno Costa" },
};

export const PASSWORD = "segredo123";
export const ANA = USERS["ana@x.pt"].id;
export const BRUNO = USERS["bruno@x.pt"].id;

export const SYSTEM_TAGS = {
  pessoal: { id: "tag-pessoal", user_id: null, name: "Pessoal", color: "verde", archived_at: null },
  trabalho: { id: "tag-trabalho", user_id: null, name: "Trabalho", color: "azul", archived_at: null },
};

export const db = {
  tasks: [],
  tags: [],
  profiles: {},
  passwords: {},
  deletedUsers: [],
  files: {},
  calls: [],
  failNext: {},
};

export function resetDb() {
  delete db.lastCreateTask;
  delete db.logoutScope;
  db.tasks = [];
  db.tags = [{ ...SYSTEM_TAGS.pessoal }, { ...SYSTEM_TAGS.trabalho }];
  db.profiles = {};
  db.passwords = {};
  db.deletedUsers = [];
  db.files = {};
  db.calls = [];
  db.failNext = {};
}
