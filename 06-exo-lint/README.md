# 06 · Exercice — Linting avec ESLint

**Sujet** (module **324**) : analyse statique du code

**Modalité** : partie A par groupe, partie B individuelle, partie C dans le projet

**Durée indicative** : 75 minutes pour les parties A et B

---

## Objectifs

- Comprendre ce qu'une règle de linting interdit, et pourquoi
- Lire un rapport ESLint et corriger les erreurs
- Distinguer une correction automatique d'une correction qui demande de réfléchir

---

## Partie A — Expliquer des règles (40 minutes)

Chaque groupe reçoit une série de cinq règles et prépare une courte présentation, avec un slide par règle.

| Série | Thème | Règles |
| --- | --- | --- |
| 1 | Erreurs critiques | `no-undef`, `no-unreachable`, `no-duplicate-case`, `no-dupe-keys`, `valid-typeof` |
| 2 | Variables et portée | `no-unused-vars`, `no-shadow`, `no-redeclare`, `no-use-before-define`, `no-const-assign` |
| 3 | Conditions et logique | `eqeqeq`, `no-constant-condition`, `no-fallthrough`, `no-unneeded-ternary`, `no-unsafe-negation` |
| 4 | Bonnes pratiques | `curly`, `default-case`, `no-eval`, `no-implied-eval`, `no-throw-literal` |
| 5 | JavaScript moderne | `prefer-const`, `no-var`, `object-shorthand`, `prefer-template`, `arrow-body-style` |
| 6 | Lisibilité | `camelcase`, `no-nested-ternary`, `no-else-return`, `no-lonely-if`, `no-multi-assign` |
| 7 | Qualité et CI | `no-console`, `no-debugger`, `max-params`, `complexity`, `max-depth` |

Pour chaque règle :

- ce qu'elle interdit
- un exemple de code refusé et un exemple accepté
- pourquoi elle est utile dans une chaîne CI

Documentation : <https://eslint.org/docs/latest/rules/>

> **Et les espaces, guillemets et points-virgules ?** ESLint a déprécié ses règles de pure mise en forme (`indent`, `quotes`, `semi`…). C'est le travail d'un **formateur** comme Prettier. Le linter, lui, cherche les erreurs.

---

## Partie B — Corriger mini-notes (35 minutes)

Le dossier [`mini-notes/`](./mini-notes) contient une version de l'application avec des erreurs. Elle démarre et semble fonctionner.

### 1. Tester à la main

Copiez le dossier sur votre poste, puis :

```bash
npm ci
npm start
```

Sur <http://localhost:3000>, ajoutez une note, puis une note contenant `<b>gras</b>`. Notez ce qui vous semble anormal.

### 2. Lancer le linter

```bash
npm run lint
```

**Résultat attendu** : 13 erreurs. Chaque ligne indique la position, le message et le nom de la règle.

### 3. Trier avant de corriger

Remplissez ce tableau pour les 13 erreurs :

| Ligne | Règle | Simple question de style, ou vrai bug pour l'utilisateur ? |
| --- | --- | --- |
| | | |

### 4. Corriger

1. Lancez `npx eslint . --fix` et regardez ce qui a changé.
2. Corrigez le reste **à la main**, en comprenant chaque erreur.

Règles du jeu : pas de `eslint-disable`, et pas de modification de `eslint.config.mjs`.

### 5. Vérifier

- [ ] `npm run lint` n'affiche plus rien
- [ ] La note `<b>gras</b>` s'affiche telle quelle, sans mise en gras
- [ ] Cette commande renvoie un message clair, et plus une trace d'erreur (sous PowerShell, écrivez `curl.exe`) :

```bash
curl -d "text=" http://localhost:3000/notes
```

### Questions

1. Deux des erreurs étaient de vrais bugs, visibles par l'utilisateur. Lesquelles ? Laquelle est une **faille de sécurité** ?
2. Pourquoi `--fix` n'a-t-il pas corrigé ces deux-là ?
3. Votre test à la main du point 1 aurait-il suffi à trouver les deux ?

**Gardez votre version corrigée** : elle sert de point de départ à [07-exo-git](../07-exo-git/README.md).

---

## Partie C — Transfert vers le projet « petites annonces »

Dans une branche dédiée, avec une Pull Request :

1. **Backend** : la configuration `eslint.config.mjs` existe déjà. Ajoutez le script `"lint": "eslint ."` dans `package.json`, lancez-le et corrigez.
2. **Frontend** : il n'y a encore rien. Créez un `package.json`, installez ESLint (`npm install --save-dev eslint @eslint/js globals`) et ajoutez une configuration. Le code tourne dans un navigateur, avec des modules ES : adaptez `globals` et `sourceType`.
3. Choisissez en équipe **au moins trois règles** en plus de `js/recommended`. Vous devrez les justifier dans la documentation du projet.

> Indice pour le frontend : `bootstrap` vient d'une balise `<script>`. ESLint ne peut pas le savoir, il faut déclarer cette variable globale dans la configuration.
