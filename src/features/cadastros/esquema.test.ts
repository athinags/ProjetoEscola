import test from "node:test";
import assert from "node:assert/strict";
import { montarEsquema } from "./esquema.ts";
test("campos numéricos", () => {
  const e = montarEsquema([{ nome: "capacidade", rotulo: "Capacidade", tipo: "numero", obrigatorio: true }]);
  assert.equal(e.safeParse({ capacidade: "9", ativo: "true" }).success, true);
  assert.equal(e.safeParse({ capacidade: "", ativo: "true" }).success, false);
  assert.equal(e.safeParse({ capacidade: "-1", ativo: "true" }).success, false);
});
