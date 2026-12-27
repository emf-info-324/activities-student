# 04 · Exercice — Créer le dépôt et le projet GitHub

**Sujet** (module **324**) : GitHub (repository et project)

**Ressources** : votre compte GitHub

**Modalité** : par groupe de projet

**Durée indicative** : 30 minutes

---

## Objectifs

- Créer le dépôt du projet « petites annonces » et y déposer le code
- Protéger la branche `main`
- Créer le GitHub Project qui servira au suivi

---

## 1. Créer le dépôt

Avec le compte d'une personne du groupe :

1. Créez un dépôt **privé** dans l'organisation de votre classe (*emf-info-XY*).
2. Nommez-le `324-repo-<classe>-<nom groupe>-<prenom pef1>-<prenom pef2>`. Exemple : `324-repo-fd31-teamFnatic-arnaud-jonas`.
3. Ajoutez les autres membres comme admin : **Settings → Collaborators and teams → Add people**.

## 2. Déposer le code

Copiez le contenu d'[03-exo-petitesannonces](../03-exo-petitesannonces/README.md), avec vos `Dockerfile` et votre `docker-compose.yml`. **Avant le premier commit**, créez un fichier `.gitignore` à la racine :

```
node_modules/
```

```bash
git add .
git status          # aucun fichier de node_modules ne doit apparaître
git commit -m "chore: code de départ"
git push
```

## 3. Protéger la branche main

Faites-le **après** ce premier push. Ouvrez **Settings → Rules → Rulesets → New ruleset → New branch ruleset** :

| Réglage | Valeur | Pourquoi |
| --- | --- | --- |
| *Ruleset name* | `main` | |
| *Enforcement status* | **Active** | Sinon la règle existe, mais ne bloque rien |
| *Target branches* | *Include default branch* | La règle s'applique à `main` |
| *Bypass list* | **Vide** | Même un admin doit passer par une Pull Request |
| *Restrict deletions* | ✅ | `main` ne peut pas être supprimée |
| *Block force pushes* | ✅ | L'historique ne peut pas être réécrit |
| *Require a pull request before merging* | ✅ | Interdit le push direct |
| *Required approvals* | **1** | Une autre personne relit |
| *Dismiss stale pull request approvals when new commits are pushed* | ✅ | Un changement après la revue annule l'approbation |

Bon à savoir : GitHub empêche toujours l'auteur d'une Pull Request d'approuver la sienne. Avec une approbation requise, il faut donc forcément être deux.

**Vérifiez que la règle fonctionne** : essayez de pousser un petit commit directement sur `main`.

**Résultat attendu** : GitHub refuse le push (`GH013: Repository rule violations found`). Annulez ensuite ce commit en local avec `git reset --hard origin/main`.

> Vous compléterez cette règle plus tard : le linter obligatoire dans [08-exo-ci](../08-exo-ci/README.md), puis une exception pour le déploiement automatique, mise en place par l'enseignant, dans le [guide Argo CD](../11-argocd-guide/README.md).

## 4. Créer le projet

1. Dans l'onglet **Projects du dépôt**, créez un nouveau projet à partir du template :

![Création d'un projet à partir du template](./docs/newproject.png)

2. Nommez-le `324-proj-<classe>-<nom groupe>-<prenom pef1>-<prenom pef2>`. Exemple : `324-proj-fd31-teamFnatic-arnaud-jonas`.

## Pour conclure

- [ ] Chaque membre a cloné le dépôt et peut lancer l'application
- [ ] `node_modules/` n'est pas sur GitHub
- [ ] Un push direct sur `main` est refusé
- [ ] Le projet est visible depuis l'onglet *Projects* du dépôt

Vous pouvez maintenant créer les user stories dans le projet et vous les répartir.
