const { execFileSync } = require('child_process');
const path = require('path');
const root = path.join(__dirname, '..');
try {
  const out = execFileSync(process.execPath, [path.join(root, 'node_modules/eslint/bin/eslint.js'), '--ext', '.vue,.js',
    'src/components/ppdenap', 'src/views/PpdEnapView.vue', 'src/utils/ppdEnap.js', 'src/services/ppdEnapApi.js', 'src/router/index.js'],
    { cwd: root, encoding: 'utf8', timeout: 120000, env: { ...process.env, NODE_ENV: 'production' } });
  console.log('LINT OK\n' + out);
} catch (e) { console.log('LINT CON PROBLEMAS (exit ' + e.status + ')\n' + (e.stdout || '') + (e.stderr || '')); }
