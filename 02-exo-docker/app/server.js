const os = require("os");
const express = require("express");
const store = require("./store");

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get("/", async (req, res) => {
  const notes = await store.list();
  const html = `
    <!doctype html>
    <html lang="fr">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <title>Mini Notes</title>
      </head>
      <body>
        <main>
          <h1>Mini Notes</h1>
          <form method="post" action="/notes">
            <input name="text" placeholder="Nouvelle note..." required />
            <button>Ajouter</button>
          </form>
          <h2>Notes</h2>
          <ul>${notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("")}</ul>
          <p><small>Stockage : ${escapeHtml(store.description)}</small></p>
          <p><small>Servi par : ${escapeHtml(os.hostname())}</small></p>
        </main>
      </body>
    </html>
  `;
  res.status(200).send(html);
});

app.get("/notes", async (req, res) => {
  res.status(200).json({ notes: await store.list() });
});

app.post("/notes", async (req, res) => {
  const text = (req.body?.text || "").trim();
  if (!text) {
    res.status(400).send("Texte vide");
    return;
  }
  await store.add(`${new Date().toISOString()} — ${text}`);
  res.redirect("/");
});

app.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.info(`Mini Notes écoute sur le port ${port} (stockage : ${store.description})`);
});

// Arrêt propre et immédiat quand Docker ou Kubernetes arrête le conteneur
process.on("SIGTERM", () => process.exit(0));

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
