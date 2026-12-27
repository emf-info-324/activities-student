# 03 · Exercice — Prise en main de l'application « Petites annonces »

**Sujet** (module **324**) : Node.js et application multi-tiers

**Ressources** : les sources fournies dans ce répertoire

**Modalité** : par groupe de projet

**Durée indicative** : 45 minutes

---

## Objectifs

- Se rappeler l'architecture client/serveur avec Node.js vue dans les modules 294 et 295
- Utiliser Docker comme environnement de développement local

## Contexte

Le code source d'une application de gestion de petites annonces vous est fourni. C'est le **point de départ de votre projet**. Vous allez la faire fonctionner sur votre poste avec trois conteneurs.

```mermaid
flowchart LR
  N[Navigateur] -->|localhost:8080| F[frontend<br/>nginx]
  N -->|localhost:3000| B[backend<br/>Node.js]
  B -->|db:3306| D[(db<br/>MySQL)]
```

> Remarquez les deux flèches qui partent du navigateur. Le frontend est du JavaScript **exécuté dans le navigateur** : c'est lui qui appelle le backend, pas le conteneur nginx.

---

## 1. Le Dockerfile du backend

Créez `backend/Dockerfile` :

- image de base : `node:24-alpine`
- répertoire de travail : `/usr/src/app`
- copiez `package.json` et `package-lock.json`, puis installez les dépendances avec `npm ci`
- copiez ensuite tous les autres fichiers
- commande de démarrage : `node ./src/server.js`

Créez aussi `backend/.dockerignore` avec la ligne `node_modules`.

Testez, depuis le dossier `backend` :

```shell
docker build -t petitesannonces-backend .
docker run --rm -p 3000:3000 petitesannonces-backend
```

**Résultat attendu** : `Server is running on port 3000`. L'adresse `/annonces/read` renvoie encore une erreur, c'est normal : il n'y a pas de base de données.

## 2. Le Dockerfile du frontend

Créez `frontend/Dockerfile` :

- image de base : `nginx:alpine`
- copiez tous les fichiers dans `/usr/share/nginx/html`

## 3. Le fichier docker-compose.yml

Créez `docker-compose.yml` à la racine, avec trois services.

| | `backend` | `frontend` | `db` |
| --- | --- | --- | --- |
| Source | build de `./backend` | build de `./frontend` | image `mysql:8.4` |
| Port du poste → conteneur | 3000 → 3000 | 8080 → 80 | 3306 → 3306 |

**Volumes du service `db`**

- `db_data:/var/lib/mysql` conserve les données. Déclarez `db_data` à la fin du fichier.
- `./backend/db/init_db.sql:/docker-entrypoint-initdb.d/init_db.sql:ro` initialise la base.

**Variables d'environnement**

| Variable | Valeur | `backend` | `db` |
| --- | --- | :---: | :---: |
| `MYSQL_DATABASE` | `db_annonces` | ✅ | ✅ |
| `MYSQL_USER` | `appuser` | ✅ | ✅ |
| `MYSQL_PASSWORD` | `userpwd` | ✅ | ✅ |
| `MYSQL_HOST` | `db` | ✅ | |
| `MYSQL_ROOT_PASSWORD` | `rootpassword` | | ✅ |

Dans un premier temps, écrivez ces valeurs directement dans le fichier. Vous verrez plus tard comment l'éviter.

> **Question 1.** Pourquoi `MYSQL_HOST` vaut-il `db`, et pas `localhost` ?

---

## 4. Vérifier

```shell
docker compose up --build
```

MySQL a besoin d'environ 30 secondes au premier démarrage.

Le backend, sur <http://localhost:3000/annonces/read> :

![Réponse JSON du backend](./docs/frontend.png)

Le frontend, sur <http://localhost:8080> :

![Page des petites annonces](./docs/backend.png)

> ⚠️ `init_db.sql` n'est exécuté que si la base est **vide**. Après une modification de ce fichier, recréez la base avec `docker compose down -v`, puis `docker compose up --build`. Cela **efface** les données locales.

## 5. Explorer le code

L'application est volontairement incomplète. Cherchez la réponse dans le code :

1. Quelles routes le backend propose-t-il ? Lesquelles le frontend essaie-t-il d'appeler ?
2. Que se passe-t-il quand on clique sur « Supprimer » ? Pourquoi ?
3. Quelle erreur apparaît dans la console du navigateur au chargement de la page ? D'où vient-elle ?

Notez vos réponses : elles donnent de bonnes idées de user stories pour le projet.
