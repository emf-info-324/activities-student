# Guideline du projet — Module 324

Ce document fait **référence** pour le projet. En cas de différence avec un slide, c'est lui qui compte.

## 1. Contexte

Chaque équipe reçoit une application **Node.js simple** (frontend et backend) de gestion de petites annonces. L'objectif est d'y ajouter des fonctionnalités et de mettre en place une **chaîne CI/CD complète**, jusqu'au **déploiement sur Kubernetes avec Argo CD**.

Le projet se réalise par **groupe de 2 à 3 personnes**.

---

## 2. Spécifications fonctionnelles

- Au minimum **4 user stories**, chacune avec ses critères d'acceptation
- Un **MVP** défini par le groupe, et entièrement réalisé à la fin du projet
- Une **Definition of Done** commune à toutes les user stories
- Le suivi dans un **GitHub Project** créé à partir du **template fourni**

### Ce que l'on entend par MVP

> **MVP** (*Minimum Viable Product*) : la version la plus simple d'un produit qui apporte déjà une **vraie valeur** à ses utilisateurs, et dont les **retours** guident la suite.
>
> Il est réduit, mais utilisable **de bout en bout**.

Le module 245 distingue trois notions, à ne pas confondre :

| | Question posée | Résultat |
| --- | --- | --- |
| **Prototype** | À quoi cela pourrait-il ressembler ? | Une ébauche pour essayer une idée, souvent jetée ensuite |
| **PoC** (*Proof of Concept*) | Est-ce techniquement faisable ? | Une démonstration de faisabilité |
| **MVP** | Est-ce utile à de vrais utilisateurs ? | Un produit réduit, mais **livré et utilisable** |

Un MVP contient **moins de fonctionnalités, pas moins de qualité** : ses user stories respectent la même Definition of Done que les autres.

---

## 3. Gestion du code — GitHub Flow (imposé)

Le dépôt GitHub est créé dans l'organisation de la classe.

**Nom du dépôt :**

```
324-repo-<classe>-<nom groupe>-<prenom pef1>-<prenom pef2>
```

**Exemple :** `324-repo-fd31-teamFnatic-arnaud-jonas`

- Une branche `main` stable et **protégée**
- Une branche par fonctionnalité : `feature/<nom-feature>`
- **Pull Request obligatoire** vers `main`, liée à son issue (`Closes #42`)
- **Revue de code obligatoire** par une autre personne avant chaque merge

> **Seule exception** : la CI peut écrire directement sur `main` le nouveau tag de l'image dans `k8s/`. L'accès est mis en place par l'enseignant (voir le [guide Argo CD](../11-argocd-guide/README.md)).

---

## 4. Intégration continue (CI) — GitHub Actions

Au minimum, un workflow qui se déclenche au **merge sur `main`** et qui réalise :

- l'installation des dépendances
- le lint du **frontend** et du **backend**
- le build des images Docker avec un **tag unique**
- le push des images sur le **registre**

**Recommandé** : lancer aussi le lint sur chaque **Pull Request**, pour trouver les erreurs *avant* le merge.

---

## 5. Déploiement continu (CD) — Kubernetes et Argo CD

- Déploiement avec **Argo CD**, sans action manuelle *(hormis une validation et un clic)*
- Manifests Kubernetes **versionnés dans le dépôt Git**
- Aucun changement manuel dans le cluster *(hormis la création préalable des secrets)*
- Données de la base **persistantes** (PVC avec la storageClass du cluster)
- Application publiée avec une **HTTPRoute**, en **HTTPS** (voir [10-exo-k8s-02](../10-exo-k8s-02/README.md))

---

## 6. Documentation

La documentation est rédigée dans le fichier **README.md** du dépôt. Elle contient :

- Introduction
- Description des fonctionnalités développées
- User stories, critères d'acceptation et MVP
- Definition of Done
- Règles de linting intégrées, avec leur justification
- Processus de **CI/CD**, avec un schéma de principe
- Problèmes rencontrés et solutions apportées
- Conclusion

---

## 7. Présentation finale

| Partie | Durée |
| --- | --- |
| Présentation | 15 minutes |
| Démo | 5 minutes |
| Questions des enseignants | 5 minutes |

La présentation et la démo traitent :

- la description du projet
- le découpage des tâches et le MVP
- le workflow **CI/CD**
- le retour d'expérience
- la démo des fonctionnalités et de la chaîne CI/CD

---

## 8. Liste de contrôle avant le rendu

- [ ] Les user stories du MVP sont terminées et respectent la Definition of Done
- [ ] Aucun mot de passe ni token dans le dépôt, y compris dans l'historique
- [ ] Le linter est vert pour le frontend et le backend
- [ ] Un merge sur `main` produit de nouvelles images et met à jour `k8s/`
- [ ] Argo CD affiche `Synced` et `Healthy`
- [ ] L'application répond en HTTPS, et les données survivent à la suppression du Pod de la base
- [ ] Le README est complet, avec le schéma CI/CD
- [ ] Une personne extérieure au groupe comprend le projet en lisant le README
