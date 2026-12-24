const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'adjuntos_y_cuerpo');
const files = fs.readdirSync(baseDir).filter(f => f.endsWith('.rar'));

for (const f of files) {
  const folderName = f.replace('.rar', '');
  const targetDir = path.join(baseDir, folderName);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  const archivePath = path.join(baseDir, f);
  console.log(`Extracting ${f} to ${folderName}...`);
  try {
    const cmd = `tar -xf "${archivePath}" -C "${targetDir}"`;
    execSync(cmd);
    console.log(`Success extracting ${f}`);
  } catch (err) {
    console.error(`Error extracting ${f}:`, err.message);
  }
}
