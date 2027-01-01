import test from "node:test";
import assert from "node:assert/strict";
import { classificar, mapear } from "./regras.ts";
test("importação: mapeia, valida e não duplica", () => {
  const mapa = mapear(["Código", "Nome", "Nascimento", "Tel. Celular", "Tel Resp."]);
  assert.equal(mapa.telefone, "Tel. Celular");
  const ana = { "Código": "1", Nome: "Ana Lima", Nascimento: "03/10/2009" };
  const r = classificar([ana, ana, { Nome: "" }, { Nome: "Ana Lima", Nascimento: "01/01/2000" }, { Nome: "Bia", Nascimento: "31/02/2010" }], mapa, []);
  assert.deepEqual(r.map((l) => l.status), ["novo", "existe", "erro", "novo", "erro"]);
});
