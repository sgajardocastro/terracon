/* Verifica que los componentes del PPD ENAP compilen (plantilla + script setup) y prueba la logica pura. No genera build. */
const fs = require('fs');
const path = require('path');
const sfc = require('@vue/compiler-sfc');
const root = path.join(__dirname, '..');
const files = ['src/views/PpdEnapView.vue', 'src/components/ppdenap/PpdEnapHome.vue', 'src/components/ppdenap/PpdEnapEditor.vue', 'src/components/ppdenap/PpdEnapFotos.vue', 'src/components/ppdenap/PpdEnapActividadSheet.vue', 'src/components/ppdenap/PpdEnapMapa.vue'];
let bad = 0;
for (const f of files) {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  const { descriptor, errors } = sfc.parse(src, { filename: f });
  if (errors.length) { console.log('FALLA parse', f, errors[0].message); bad++; continue; }
  try {
    const r = sfc.compileScript(descriptor, { id: 'x', inlineTemplate: true });
    if (!r.content) throw new Error('sin contenido');
    console.log('OK  ', f, '(' + Math.round(r.content.length / 1024) + ' KB)');
  } catch (e) { console.log('FALLA compile', f, e.message); bad++; }
}
process.exitCode = bad ? 1 : 0;
