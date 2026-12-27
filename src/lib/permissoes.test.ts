import test from "node:test";
import assert from "node:assert/strict";
import { NIVEL, pode } from "./permissoes.ts";
test("níveis de acesso", () => {
  assert.equal(pode(NIVEL.monitor, "alterarHorarios"), false);
  assert.equal(pode(NIVEL.professor, "alterarHorarios"), true);
  assert.equal(pode(NIVEL.professor, "editarAcademico"), false);
  assert.equal(pode(NIVEL.funcionario, "gerirFuncionarios"), false);
  assert.equal(pode(NIVEL.administrador, "excluir"), true);
});
