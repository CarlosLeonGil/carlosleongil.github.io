// Construit le site deux fois et sert les deux en local, sans dépendance :
//   port PORT     : version « essais », avec l'accès des tests automatisés (m5-essais.js) ;
//   port PORT + 1 : version publiée, construite comme par deploy.yml.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import os from 'node:os'; import path from 'node:path';
const racine = path.resolve(import.meta.dirname, '../../../..'), port = Number(process.env.PORT || 4180);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'route-du-brevet-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit());

// La version publiée d'abord : quand « essais » répond (adresse attendue par Playwright), tout est prêt.
for (const [env, p] of [['production', port + 1], ['essais', port]]) {
  const dossier = path.join(tmp, env);
  execFileSync('hugo', ['--quiet', '--minify', '--environment', env, '--baseURL', `http://localhost:${p}/`, '--destination', dossier], { cwd: racine, stdio: 'inherit' });
  http.createServer((req, res) => {
    // Demandé d'office par le navigateur sur l'adresse courte, dont la page de redirection ne déclare pas d'icône.
    if (req.url === '/favicon.ico') { res.writeHead(204); return res.end(); }
    let f = path.join(dossier, path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (f.endsWith(path.sep)) f = path.join(f, 'index.html');
    fs.readFile(f, (e, corps) => { res.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(e ? '' : corps); });
  }).listen(p, 'localhost');
}
