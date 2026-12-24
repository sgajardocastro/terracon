const path = require('path');
const xlsx = require('../lg-terracon-main/node_modules/xlsx');

const filePath = path.join(__dirname, 'adjuntos_y_cuerpo', 'Parte de Produccion', 'Parte de Produccion', 'TPI-OTC-PRT-ENA02-18 Parte de Producción_rev0.xlsx');
console.log('Loading:', filePath);

const workbook = xlsx.readFile(filePath);
console.log('Sheet Names:', workbook.SheetNames);

for (const sheetName of workbook.SheetNames) {
  console.log(`\n=================== SHEET: ${sheetName} ===================`);
  const sheet = workbook.Sheets[sheetName];
  const range = xlsx.utils.decode_range(sheet['!ref'] || 'A1:A1');
  console.log(`Range: cols ${range.s.c} to ${range.e.c}, rows ${range.s.r} to ${range.e.r}`);

  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  console.log(`Total rows: ${rows.length}`);
  
  rows.forEach((row, rIdx) => {
    // only print rows that have at least one non-empty value
    const hasData = row.some(cell => String(cell).trim().length > 0);
    if (hasData) {
      // truncate long cells for overview
      const rowStr = row
        .map((c, cIdx) => {
          const val = String(c).trim();
          return val ? `[Col ${xlsx.utils.encode_col(cIdx)}: ${val}]` : null;
        })
        .filter(Boolean)
        .join(' ');
      console.log(`R${rIdx + 1}: ${rowStr}`);
    }
  });
}
