# 07 · Exercice — Git en équipe

**Sujet** (module **324**) : branches, conflits et annulation de changements

**Modalité** : par groupe de projet (2 ou 3 personnes)

**Durée indicative** : 45 minutes

---

## Objectifs

- Provoquer un conflit et le résoudre
- Mettre sa branche à jour avec `main`
- Choisir la bonne commande pour annuler un changement

## Étape 0 — Créer le dépôt mini-notes (10 minutes)

Une personne crée le dépôt **privé** `324-mininotes-<classe>-<nom groupe>` dans l'organisation de la classe et y ajoute les autres membres.

Elle y dépose le résultat des exercices précédents :

```
.
├── app/                  version corrigée de 06-exo-lint
├── Dockerfile            de 02-exo-docker
├── docker-compose.yml    de 02-exo-docker
├── .dockerignore         de 02-exo-docker
└── .gitignore            à créer, avec node_modules/ et data/
```

Les autres clonent le dépôt. Il servira aussi dans [08-exo-ci](../08-exo-ci/README.md), les exercices Kubernetes et le [guide Argo CD](../11-argocd-guide/README.md).

> `node_modules/` ne doit **jamais** apparaître sur GitHub. S'il y est déjà : `git rm -r --cached app/node_modules`, puis un commit.

## Étape 1 — Provoquer un conflit (10 minutes)

Les personnes **A** et **B** partent toutes les deux du même `main` :

```bash
git switch main
git pull
git switch -c feature/titre-<prenom>
```

Chacune remplace, dans `app/server.js`, le titre `<h1>Mini Notes</h1>` par un titre **différent**, puis :

```bash
git commit -am "feat: change le titre de la page"
git push -u origin feature/titre-<prenom>
```

Ouvrez deux Pull Requests. Mergez celle de **A**. Regardez ensuite celle de **B** : GitHub signale un conflit.

## Étape 2 — Résoudre le conflit (10 minutes)

La personne **B**, sur son poste :

```bash
git fetch origin
git merge origin/main
```

1. Ouvrez `app/server.js` et repérez `<<<<<<<`, `=======` et `>>>>>>>`.
2. Mettez-vous **d'accord avec A** sur le titre final, puis supprimez les trois marqueurs.
3. Vérifiez que l'application démarre et que `npm run lint` passe.
4. Terminez :

```bash
git add app/server.js
git commit
git push
```

**Résultat attendu** : la Pull Request de B peut être mergée.

> **Question 1.** Pourquoi Git n'a-t-il pas pu décider seul ? Que se serait-il passé si A et B avaient modifié deux endroits éloignés du fichier ?

> **Question 2.** `git rebase origin/main` aurait aussi mis la branche à jour. Qu'est-ce qui change dans l'historique ? Pourquoi faut-il l'éviter sur une branche que d'autres utilisent ?

## Étape 3 — Annuler au bon endroit (10 minutes)

Créez une nouvelle branche et poussez-la tout de suite (`git push -u origin <branche>`). Provoquez puis réparez ensuite chaque situation.

| Situation | Commande |
| --- | --- |
| J'ai modifié un fichier et je veux revenir à la version du dernier commit | `git restore <fichier>` |
| J'ai fait `git add` trop vite | `git restore --staged <fichier>` |
| Mes commits **pas encore poussés** sont à refaire | `git reset --soft origin/<branche>` |
| Un commit **déjà poussé** doit être annulé | `git revert <hash>` |

`git reset --soft origin/<branche>` ramène votre branche à la version qui est sur GitHub. Vos modifications restent dans les fichiers, prêtes pour un nouveau commit.

> **Question 3.** Pourquoi utilise-t-on `revert`, et non `reset`, pour un commit déjà poussé ?

## Pour conclure (5 minutes)

- [ ] `git log --oneline --graph --all` montre vos branches et le commit de merge
- [ ] Chaque membre du groupe a fait au moins un commit
- [ ] Je sais expliquer la différence entre `restore`, `reset` et `revert`
