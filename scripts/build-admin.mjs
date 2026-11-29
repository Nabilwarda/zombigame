// Embeds admin/app.html into src/adminHtml.js (the admin page is served only at the secret path).
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../admin/app.html', import.meta.url), 'utf8');
fs.writeFileSync(new URL('../src/adminHtml.js', import.meta.url), 'export const ADMIN_HTML = ' + JSON.stringify(html) + ';\n');
console.log('admin page embedded');
