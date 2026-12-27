# Module 324 — Activités

Exercices et guides du module **324 — Prendre en charge des processus DevOps avec des outils logiciels**. Le dépôt est en lecture seule : copiez les fichiers dont vous avez besoin dans vos propres dépôts.

## Le fil rouge

Vous découvrez chaque notion sur une petite application, **mini-notes**, puis vous l'appliquez au projet de groupe, **petites annonces**.

```mermaid
flowchart LR
  A[Conteneuriser<br/>02-exo-docker] --> B[Analyser le code<br/>06-exo-lint]
  B --> C[Versionner à plusieurs<br/>07-exo-git]
  C --> D[Automatiser<br/>08-exo-ci]
  D --> E[Déployer<br/>09-exo-k8s-01<br/>10-exo-k8s-02]
  E --> F[Livrer en continu<br/>11-argocd-guide]
```

## Les activités

Les numéros suivent l'ordre du cours.

| Semaine | Activité | Contenu | Application |
| :---: | --- | --- | --- |
| 1 | [01-exo-scrum](./01-exo-scrum/README.md) | EPIC, user stories, Definition of Done, MVP | – |
| 1 | [02-exo-docker](./02-exo-docker/README.md) | Dockerfile, Docker Compose, volume | mini-notes |
| 1 | [03-exo-petitesannonces](./03-exo-petitesannonces/README.md) | Prise en main de l'application de départ | projet |
| 1 | [04-exo-initrepo](./04-exo-initrepo/README.md) | Dépôt du projet, protection de `main`, GitHub Project | projet |
| 1 | [05-exo-pullrequest](./05-exo-pullrequest/README.md) | GitHub Flow et revue de code | projet |
| 2 | [06-exo-lint](./06-exo-lint/README.md) | Règles ESLint et erreurs à corriger | mini-notes |
| 2 | [07-exo-git](./07-exo-git/README.md) | Conflits, mise à jour de branche, annulation | mini-notes |
| 2 | [08-exo-ci](./08-exo-ci/README.md) | GitHub Actions : linter et image Docker | mini-notes |
| 3 | [09-exo-k8s-01](./09-exo-k8s-01/README.md) | Accès au cluster, Pod, Deployment | mini-notes |
| 3 | [10-exo-k8s-02](./10-exo-k8s-02/README.md) | Stockage, Secret, Service, Gateway API, HTTPS | mini-notes |
| 3 | [11-argocd-guide](./11-argocd-guide/README.md) | Argo CD avec un dépôt privé | mini-notes |

Les activités sur mini-notes s'enchaînent : chacune réutilise le résultat de la précédente.

Pour le projet de groupe, qui commence en semaine 1, la référence est la [Project-Guideline](./Project-Guideline/README.md) : exigences, documentation et présentation.

## Conventions

- Une valeur entre `< >` est **à remplacer** par la vôtre. Chaque exercice indique où la trouver.
- Aucun mot de passe, token ou kubeconfig ne va dans Git.

