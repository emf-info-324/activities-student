# Module 324 — Activités

Exercices et guides du module **324 — Prendre en charge des processus DevOps avec des outils logiciels**. Le dépôt est en lecture seule : copiez les fichiers dont vous avez besoin dans vos propres dépôts.

## Le fil rouge

Vous découvrez chaque notion sur une petite application, **mini-notes**, puis vous l'appliquez au projet de groupe, **petites annonces**.

```mermaid
flowchart LR
  A[Conteneuriser<br/>exo-docker] --> B[Analyser le code<br/>exo-lint]
  B --> C[Versionner à plusieurs<br/>exo-git]
  C --> D[Automatiser<br/>exo-ci]
  D --> E[Déployer<br/>exo-k8s-01 et 02]
  E --> F[Livrer en continu<br/>argocd-guide]
```

## Les activités

### Exigences et organisation

| Activité | Contenu |
| --- | --- |
| [exo-scrum](./exo-scrum/README.md) | EPIC, user stories, Definition of Done, MVP |
| [exo-initrepo](./exo-initrepo/README.md) | Dépôt du projet, protection de `main`, GitHub Project |
| [exo-pullrequest](./exo-pullrequest/README.md) | GitHub Flow et revue de code |

### Fil rouge mini-notes, dans l'ordre

| Activité | Contenu | Réutilise |
| --- | --- | --- |
| [exo-docker](./exo-docker/README.md) | Dockerfile, Docker Compose, volume | |
| [exo-lint](./exo-lint/README.md) | Règles ESLint et erreurs à corriger | |
| [exo-git](./exo-git/README.md) | Conflits, mise à jour de branche, annulation | exo-docker, exo-lint |
| [exo-ci](./exo-ci/README.md) | GitHub Actions : linter et image Docker | exo-git |
| [exo-k8s-01](./exo-k8s-01/README.md) | Accès au cluster, Pod, Deployment | exo-ci |
| [exo-k8s-02](./exo-k8s-02/README.md) | Stockage, Secret, Service, Gateway API, HTTPS | exo-k8s-01 |
| [argocd-guide](./argocd-guide/README.md) | Argo CD avec un dépôt privé | exo-ci, exo-k8s-02 |

### Projet de groupe

| Activité | Contenu |
| --- | --- |
| [exo-petitesannonces](./exo-petitesannonces/README.md) | Prise en main de l'application de départ |
| [Project-Guideline](./Project-Guideline/README.md) | Exigences du projet, documentation et présentation |

## Conventions

- Une valeur entre `< >` est **à remplacer** par la vôtre. Chaque exercice indique où la trouver.
- Aucun mot de passe, token ou kubeconfig ne va dans Git.

