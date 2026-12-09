import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

test("deployment na Vercel sem segredo falha antes de publicar um login quebrado", () => {
  const resultado = spawnSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", "await import('./next.config.ts')"], {
    cwd: new URL("..", import.meta.url),
    env: { ...process.env, VERCEL: "1", AUTH_SECRET: "" },
    encoding: "utf8",
  });
  assert.notEqual(resultado.status, 0);
  assert.match(resultado.stderr, /Configure AUTH_SECRET/);
});

test("deployment configurado aceita um segredo próprio sem imprimi-lo", () => {
  const segredo = randomBytes(32).toString("base64");
  const resultado = spawnSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", "await import('./next.config.ts')"], {
    cwd: new URL("..", import.meta.url),
    env: { ...process.env, VERCEL: "1", AUTH_SECRET: segredo },
    encoding: "utf8",
  });
  assert.equal(resultado.status, 0);
  assert.ok(!`${resultado.stdout}${resultado.stderr}`.includes(segredo));
});
