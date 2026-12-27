import test from "node:test";
import assert from "node:assert/strict";
import { destino } from "./rotas.ts";
test("proteção das páginas", () => {
  assert.equal(destino("/alunos", false), "/login");
  assert.equal(destino("/login", false), null);
  assert.equal(destino("/login", true), "/inicio");
  assert.equal(destino("/alunos", true), null);
});
