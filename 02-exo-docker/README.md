# 02 · Exercice de rappel — Dockerfile et Docker Compose

**Sujet** (module **324**) : conteneuriser une petite application web

**Modalité** : individuel

**Durée indicative** : 45 minutes

Vous avez déjà travaillé avec Docker dans un module précédent. Cet exercice vous remet dans le bain et vous présente **mini-notes**, l'application que vous retrouverez dans tous les exercices du module.

---

## Objectifs

- Écrire un `Dockerfile` pour une application Node.js
- Lancer l'application avec `docker compose`
- Rendre ses données persistantes avec un volume

## L'application mini-notes

Le code est fourni dans le dossier `app/`. Vous n'avez pas à le modifier.

| Route | Rôle |
| --- | --- |
| `GET /` | Affiche la page avec les notes |
| `GET /notes` | Renvoie les notes en JSON |
| `POST /notes` | Ajoute une note |
| `GET /health` | Indique que l'application répond |

Deux variables d'environnement la configurent :

| Variable | Valeur par défaut | Rôle |
| --- | --- | --- |
| `PORT` | `3000` | Port d'écoute |
| `DATA_DIR` | `./data` | Dossier où est écrit `notes.json` |

> Le fichier `store.js` contient aussi un mode MySQL. Il servira plus tard, sur Kubernetes. Ignorez-le pour l'instant.

```mermaid
flowchart LR
  U[Navigateur] -->|localhost:3000| C[Conteneur web<br/>Node.js + Express]
  C -->|lit et écrit| F["/data/notes.json"]
  F --- V[(Volume Docker<br/>notes_data)]
```

---

## Travail à réaliser

Copiez le dossier `app/` dans un nouveau dossier `mini-notes/`, puis créez les fichiers manquants :

```
mini-notes/
├── app/                  (fourni)
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   └── store.js
├── Dockerfile            (à créer)
├── docker-compose.yml    (à créer)
└── .dockerignore         (à créer)
```

### 1. Le Dockerfile

- Image de base : `node:24-alpine`
- Dossier de travail : `/app`
- Copiez d'abord `package.json` et `package-lock.json`, installez les dépendances avec `npm ci`, **puis** copiez le reste du code
- Port documenté : 3000
- Commande de démarrage : `node server.js`

> **Question 1.** Pourquoi copier les fichiers `package*.json` avant le reste du code ? Modifiez une ligne de `server.js`, reconstruisez l'image et observez les étapes marquées `CACHED`.

### 2. Le fichier .dockerignore

Excluez au minimum `app/node_modules` et `app/data`.

> **Question 2.** Que se passerait-il si le `node_modules` de votre poste Windows était copié dans l'image Linux ?

### 3. Le fichier docker-compose.yml

- Un service `web`, construit à partir de votre `Dockerfile`
- Le port 3000 du conteneur accessible sur le port 3000 de votre poste
- La variable `DATA_DIR` réglée sur `/data`
- Un volume **nommé** `notes_data` monté sur `/data`

---

## Vérifier son travail

```bash
docker compose up --build
```

- [ ] <http://localhost:3000> affiche mini-notes
- [ ] Le bas de la page indique `Stockage : fichier /data/notes.json`
- [ ] Une note ajoutée est **toujours là** après `docker compose down` puis `docker compose up`
- [ ] Les notes **disparaissent** après `docker compose down -v`

> **Question 3.** Quelle est la différence entre `docker compose down` et `docker compose down -v` ?

**Gardez ce dossier** : vous le réutiliserez dans [07-exo-git](../07-exo-git/README.md).
