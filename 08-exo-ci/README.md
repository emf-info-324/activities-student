# 08 · Exercice — Intégration continue avec GitHub Actions

**Sujet** (module **324**) : linting et image Docker automatisés

**Modalité** : par groupe de projet, dans le dépôt mini-notes créé dans [07-exo-git](../07-exo-git/README.md)

**Durée indicative** : 60 minutes, puis 30 minutes de transfert au projet

---

## Objectifs

- Lancer le linter automatiquement sur chaque Pull Request
- Bloquer le merge quand le linter échoue
- Construire l'image Docker et la pousser sur le registre après chaque merge

```mermaid
flowchart LR
  PR[Pull Request] --> L1[lint]
  L1 -->|vert| M[Merge sur main]
  M --> L2[lint] --> I[build<br/>image et push] --> R[(Registre)]
```

### Valeurs à remplacer

| Valeur | Signification | Où la trouver |
| --- | --- | --- |
| `<REGISTRE>` | Adresse du registre d'images | Enseignant |
| `<EQUIPE>` | Nom court de votre équipe, en minuscules, par exemple `fd31-red` | Vous |

---

## Étape 1 — Le linter sur chaque Pull Request (20 minutes)

Dans une branche `feature/ci`, créez `.github/workflows/ci.yml` :

```yaml
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
    paths-ignore: ["k8s/**"] # un changement de déploiement ne reconstruit pas l'image

permissions:
  contents: read # le workflow n'a pas besoin de plus

jobs:
  lint:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: app
    steps:
      - name: Récupérer le code
        uses: actions/checkout@v7
      - name: Installer Node.js
        uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
          cache-dependency-path: app/package-lock.json
      - name: Installer les dépendances
        run: npm ci
      - name: Lancer le linter
        run: npm run lint
```

Poussez la branche et ouvrez une Pull Request. Le job `lint` apparaît en bas de la page.

**Test important** : ajoutez une variable inutilisée dans `server.js`, poussez, et vérifiez que le job devient **rouge**. Lisez l'erreur dans les logs, corrigez, poussez de nouveau. Un contrôle que l'on n'a jamais vu échouer n'est pas un contrôle fiable.

> **Question 1.** Pourquoi `npm ci` et pas `npm install` ?

## Étape 2 — Rendre le linter obligatoire (5 minutes)

Dans **Settings → Rules → Rulesets**, créez une règle pour `main` si elle n'existe pas (voir [04-exo-initrepo](../04-exo-initrepo/README.md)). Activez **Require status checks to pass** et ajoutez le check `lint`.

**Résultat attendu** : une Pull Request avec un linter rouge ne peut plus être mergée.

## Étape 3 — Construire et pousser l'image (30 minutes)

1. Dans **Settings → Secrets and variables → Actions**, créez les secrets `ACR_USERNAME` et `ACR_PASSWORD`, avec les valeurs reçues de l'enseignant. Choisissez **New repository secret**. Si vous les créez plutôt dans un *environment*, le job doit le déclarer avec `environment: <nom>`.
2. Ajoutez ce bloc `env` au niveau principal du fichier, juste avant `jobs:` :

```yaml
env:
  REGISTRY: <REGISTRE>
  IMAGE: <REGISTRE>/mini-notes-<EQUIPE>
```

3. Ajoutez ce job sous `lint`, avec la même indentation :

```yaml
  build:
    needs: lint # ne démarre que si le linter est vert
    if: github.event_name == 'push' # seulement après le merge, pas sur la PR
    runs-on: ubuntu-latest
    outputs:
      tag: ${{ steps.tag.outputs.TAG }}
    steps:
      - name: Récupérer le code
        uses: actions/checkout@v7
      - name: Calculer le tag
        id: tag
        run: echo "TAG=${GITHUB_SHA::7}" >> "$GITHUB_OUTPUT"
      - name: Se connecter au registre
        uses: azure/docker-login@v2
        with:
          login-server: ${{ env.REGISTRY }}
          username: ${{ secrets.ACR_USERNAME }}
          password: ${{ secrets.ACR_PASSWORD }}
      - name: Construire l'image
        run: docker build -t "$IMAGE:${{ steps.tag.outputs.TAG }}" .
      - name: Pousser l'image
        run: docker push "$IMAGE:${{ steps.tag.outputs.TAG }}"
```

> **Pourquoi `push`, alors que l'on veut réagir à un merge ?** Merger une Pull Request ajoute un commit sur `main`. Pour GitHub, c'est donc un `push` sur `main`. Comme les push directs sont interdits sur cette branche, un `push` sur `main` correspond ici à un merge.

Mergez la Pull Request et suivez l'exécution dans l'onglet **Actions**.

**Résultat attendu** : les deux jobs sont verts. Notez le tag de l'image, sept caractères comme `a1b2c3d` : vous en aurez besoin dans 09-exo-k8s-01.

> **Question 2.** Pourquoi utiliser le hash du commit comme tag, plutôt que `latest` ? Pensez à ce que vous feriez si la nouvelle version plantait en production.

> **Question 3.** Que se passerait-il si vous écriviez le mot de passe du registre directement dans `ci.yml`, puis le supprimiez dans le commit suivant ?

## Pour conclure (5 minutes)

- [ ] Le linter tourne sur chaque Pull Request
- [ ] Un linter rouge bloque le merge
- [ ] Chaque merge produit une image avec un tag unique
- [ ] Aucun mot de passe n'est dans le dépôt

---

## Transfert vers le projet « petites annonces » (30 minutes)

Mettez en place la même chaîne dans le dépôt du projet. Ce qui change :

- **deux** linters, un pour `backend/` et un pour `frontend/`
- **deux** images, `<REGISTRE>/annonces-backend-<EQUIPE>` et `<REGISTRE>/annonces-frontend-<EQUIPE>`

Ces points sont exigés par la [guideline du projet](../Project-Guideline/README.md).
