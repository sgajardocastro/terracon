/* eslint-disable */
const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, 'data', 'registroCamarasMs.json');
const registroCamarasMs = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

const EMPTY_IDS = [];

const normalizeCamaraFilterKey = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase();

const normalizePkText = (value) => normalizeCamaraFilterKey(value).replace(/\s+/g, '');

const intersectIds = (left, right) => {
  if (!Array.isArray(left)) return right;
  if (!Array.isArray(right)) return left;
  const rightSet = new Set(right);
  return left.filter((id) => rightSet.has(id));
};

const getRecordByIdMap = () => {
  return new Map(
    registroCamarasMs.records.map((record) => [record.id, record])
  );
};

const filterRegistroCamarasMs = ({
  oleoducto = '',
  linea = '',
  pk = '',
  search = '',
  pkStart = null,
  pkEnd = null,
} = {}) => {
  let ids = null;
  const indexes = registroCamarasMs.indexes;
  const oleoductoKey = normalizeCamaraFilterKey(oleoducto);
  const lineaKey = normalizeCamaraFilterKey(linea);
  const pkKey = normalizePkText(pk);

  if (oleoductoKey && lineaKey) {
    ids = intersectIds(ids, indexes.byOleoductoLinea[`${oleoductoKey}::${lineaKey}`] || EMPTY_IDS);
  } else if (oleoductoKey) {
    ids = intersectIds(ids, indexes.byOleoducto[oleoductoKey] || EMPTY_IDS);
  } else if (lineaKey) {
    ids = intersectIds(ids, indexes.byLinea[lineaKey] || EMPTY_IDS);
  }

  const byId = getRecordByIdMap();
  let records = (ids || registroCamarasMs.records.map((record) => record.id))
    .map((id) => byId.get(id))
    .filter(Boolean);

  return records;
};

const getLineaOptionsByOleoducto = (oleoducto) => {
  if (!oleoducto) return registroCamarasMs.options.lineas;
  const seen = new Set();
  return filterRegistroCamarasMs({ oleoducto })
    .map((record) => String(record?.linea || '').trim())
    .filter((linea) => {
      if (!linea || seen.has(linea)) return false;
      seen.add(linea);
      return true;
    });
};

console.log('Options for QCC:', getLineaOptionsByOleoducto('QCC'));
console.log('Options for CCM:', getLineaOptionsByOleoducto('CCM'));
console.log('Options for empty:', getLineaOptionsByOleoducto(''));
console.log('Options in JSON options.lineas:', registroCamarasMs.options.lineas);
