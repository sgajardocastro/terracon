const test = require('node:test');
const assert = require('node:assert/strict');

// === Oráculo Auditoría Legal SST (tramos de multa por dotación) ===
const UTM_TABLE = {
  PRIMERA:   { LEVE: 10, GRAVE: 20, GRAVISIMA: 40 },
  SEGUNDA:   { LEVE: 20, GRAVE: 40, GRAVISIMA: 60 },
  TERCERA:   { LEVE: 30, GRAVE: 40, GRAVISIMA: 60 }
};

function calcularMultaItemUTM(dotacionCategoria, gravedad, estado) {
  if (estado !== 'NO_CUMPLE') return 0;
  const row = UTM_TABLE[dotacionCategoria];
  if (!row) throw new Error(`Categoría desconocida: ${dotacionCategoria}`);
  return row[gravedad] ?? 0;
}

function calcularMetricasAuditoria(items, dotacionCategoria) {
  let cumple = 0, noCumple = 0, na = 0, sancionUTM = 0;
  for (const it of items) {
    if (it.estado === 'CUMPLE') cumple++;
    else if (it.estado === 'NO_CUMPLE') {
      noCumple++;
      sancionUTM += calcularMultaItemUTM(dotacionCategoria, it.gravedad, it.estado);
    } else na++;
  }
  const denom = cumple + noCumple;
  const cumplimientoPct = denom > 0 ? Math.round((cumple / denom) * 100) : 0;
  return { cumple, noCumple, na, cumplimientoPct, sancionUTM };
}

// === Oráculo Estadística Mensual SST ===
function calcularIndicesSST({ accCTP, diasPerdidos, hh, dotacion }) {
  const IF = hh > 0 ? Number(((accCTP * 1_000_000) / hh).toFixed(2)) : 0;
  const IG = hh > 0 ? Number(((diasPerdidos * 1_000_000) / hh).toFixed(2)) : 0;
  const IA = dotacion > 0 ? Number(((accCTP / dotacion) * 100).toFixed(2)) : 0;
  return { IF, IG, IA };
}

function calcularAvanceMinsal(protocolos) {
  let totalAct = 0, totalReal = 0;
  for (const p of protocolos) {
    totalAct += Number(p.total || 0);
    totalReal += Number(p.realizadas || 0);
  }
  return totalAct > 0 ? Number(((totalReal / totalAct) * 100).toFixed(2)) : 0;
}

test('Auditoría Legal SST: 1 LEVE + 1 GRAVE + 1 GRAVÍSIMA en PRIMERA = 70 UTM', () => {
  const items = [
    { estado: 'NO_CUMPLE', gravedad: 'LEVE' },
    { estado: 'NO_CUMPLE', gravedad: 'GRAVE' },
    { estado: 'NO_CUMPLE', gravedad: 'GRAVISIMA' },
    { estado: 'CUMPLE', gravedad: 'LEVE' },
    { estado: 'NA', gravedad: 'GRAVE' }
  ];
  const m = calcularMetricasAuditoria(items, 'PRIMERA');
  assert.equal(m.sancionUTM, 70);
  assert.equal(m.cumplimientoPct, 25); // 1 / (1 + 3)
  assert.equal(m.noCumple, 3);
});

test('Auditoría Legal SST: mismos ítems en SEGUNDA = 120 UTM', () => {
  const items = [
    { estado: 'NO_CUMPLE', gravedad: 'LEVE' },
    { estado: 'NO_CUMPLE', gravedad: 'GRAVE' },
    { estado: 'NO_CUMPLE', gravedad: 'GRAVISIMA' }
  ];
  assert.equal(calcularMetricasAuditoria(items, 'SEGUNDA').sancionUTM, 120);
});

test('Auditoría Legal SST: mismos ítems en TERCERA = 130 UTM', () => {
  const items = [
    { estado: 'NO_CUMPLE', gravedad: 'LEVE' },
    { estado: 'NO_CUMPLE', gravedad: 'GRAVE' },
    { estado: 'NO_CUMPLE', gravedad: 'GRAVISIMA' }
  ];
  assert.equal(calcularMetricasAuditoria(items, 'TERCERA').sancionUTM, 130);
});

test('Estadística Mensual SST: IF, IG, IA exactos (1 CTP, 5 días, 10000 HH, 25 trab.)', () => {
  const r = calcularIndicesSST({ accCTP: 1, diasPerdidos: 5, hh: 10000, dotacion: 25 });
  assert.equal(r.IF, 100.00);
  assert.equal(r.IG, 500.00);
  assert.equal(r.IA, 4.00);
});

test('Estadística Mensual SST: división por cero protegida (0 HH, 0 dotación)', () => {
  const r = calcularIndicesSST({ accCTP: 0, diasPerdidos: 0, hh: 0, dotacion: 0 });
  assert.deepEqual(r, { IF: 0, IG: 0, IA: 0 });
});

test('Protocolos MINSAL: avance global exacto sobre total actividades', () => {
  const pct = calcularAvanceMinsal([
    { total: 4, realizadas: 4 },
    { total: 6, realizadas: 3 }
  ]);
  assert.equal(pct, 70.00);
});
