// node src/lib/risk.check.mjs
import assert from 'node:assert/strict';
import { HIGH_RISK_THRESHOLD, riskScore } from './risk.ts';

assert.equal(riskScore(120, 260), 0); // por debajo de lo esperado: sin riesgo
assert.equal(riskScore(260, 260), 0);
assert.equal(riskScore(520, 260), HIGH_RISK_THRESHOLD); // el doble de lo esperado pide código
assert.equal(riskScore(2400, 240), 0.9);
assert.ok(riskScore(5000, -10) <= 1); // una predicción inválida nunca pasa de 1
console.log('riesgo: ok');
