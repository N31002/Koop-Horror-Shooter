export const loginPage = (text, form) => `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tiefenruh</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#050607;color:#d9d4c7;font:17px/1.5 Georgia,serif}
main{width:100%;max-width:360px}h1{font:700 44px/1.1 Impact,"Arial Narrow",sans-serif;letter-spacing:.05em;margin:0 0 6px;color:#e8e1d0}p{margin:0 0 22px;color:#a49d8e}
label{display:block;margin-bottom:6px}input,button{width:100%;min-height:48px;border-radius:4px;font-size:17px}input{background:#0f0e0c;color:#f3ead8;border:1px solid #4a443a;padding:0 12px}
button{margin-top:14px;border:0;background:#9e1b1b;color:#fff;font-weight:700;cursor:pointer}button:hover{background:#b52222}:focus-visible{outline:2px solid #d9d4c7;outline-offset:2px}
.err{color:#f0a08c;margin:14px 0 0}</style></head><body><main><h1>Tiefenruh</h1>
${form ? `<p>Koop-Horror für bis zu vier Spieler. Das Passwort bekommst du von der Person, die dich eingeladen hat.</p>
<form method="post"><label for="pw">Passwort</label><input id="pw" name="passwort" type="password" autocomplete="current-password" maxlength="200" required autofocus><button>Eintreten</button></form>` : ''}
${text ? `<p class="err" role="alert">${text}</p>` : ''}</main></body></html>`;
