# 05 · Exercice — Utiliser les Pull Requests de GitHub
**Sujet** (module **324**) : Github (Pull Request)

**Ressources** : le dépôt du projet créé dans [04-exo-initrepo](../04-exo-initrepo/README.md)

**Modalité** : par groupe de projet, une issue par personne

**Durée indicative** : 75 minutes

---
## Objectifs
- Comprendre le rôle d’une Pull Request
- Appliquer le GitHub Flow
- Travailler avec revue de code

---
## Consigne
Sur la base de l'application des petites annonces, réalisez les fonctionnalités décrites plus bas. Commencez par créer une **issue GitHub** pour chacune, dans votre dépôt, et ajoutez-la au projet. Répartissez-vous ensuite les issues.

Les issues 1 et 3 sont obligatoires. L'issue 2 est un bonus, ou la part de la troisième personne si vous êtes trois.

---

### Règles de travail

* Une **issue = une fonctionnalité**
* Une **branche par issue**, créée depuis `main`
* Une **Pull Request par issue**
* Aucun push direct sur `main`

---

### Déroulement attendu

1. Prendre une issue assignée
2. Créer une branche nommée `feature/<nom-issue>`
3. Implémenter la fonctionnalité demandée
4. Ouvrir une Pull Request vers `main`
5. Lier la PR à l’issue : écrire `Closes #<numéro>` dans sa **description**
6. Demander une review à une autre personne du groupe
7. Corriger si nécessaire
8. Merger uniquement après validation

---

### Contraintes

* La PR doit être **compréhensible et ciblée**
* Le code doit rester fonctionnel
* Les commits doivent être clairs
* Le merge est fait par **une autre personne**

### Relire une Pull Request

La personne qui relit lance le code sur son poste, puis vérifie :

* [ ] Les critères d'acceptation sont remplis
* [ ] Le code est compréhensible sans explication orale
* [ ] Rien d'inutile n'est inclus (fichiers de test, `console.log`, `node_modules`)

Écrivez **au moins un commentaire utile** par Pull Request, sur une ligne précise du code. « OK » n'est pas une revue.

---

## Issue 1 — Ajouter le prix d’une annonce

**Titre**
Ajouter un prix à une annonce

**Description**
En tant qu’utilisateur, je veux voir le prix d’une annonce afin de connaître son coût.

**Tâche**

* Ajouter un champ `prix` à une annonce
* Afficher le prix sur la carte d’une annonce

**Critères d’acceptation**

* Le prix est affiché clairement (ex. `CHF 120.–`)
* Le prix est visible sur toutes les annonces existantes
* L’application fonctionne comme avant

> **Indice** : il faut modifier la base (`init_db.sql`), le backend et le frontend. Le script SQL ne s'exécute que sur une base vide : relancez avec `docker compose down -v`, puis `docker compose up --build`.

---

## Issue 2 — Marquer une annonce comme vendue

**Titre**
Marquer une annonce comme vendue

**Description**
En tant qu’utilisateur, je veux pouvoir marquer une annonce comme vendue afin d’identifier les annonces terminées.

**Tâche**

* Ajouter un état `vendue` à une annonce
* Ajouter un bouton “Vendu”
* Adapter l’affichage pour une annonce vendue

**Critères d’acceptation**

* Une annonce vendue est visuellement identifiable
* L’action est réversible ou non (au choix, à préciser dans l’issue)
* L’état est conservé après un rechargement de la page
* Aucun effet de bord sur les autres annonces

---

## Issue 3 — Trier les annonces par titre

**Titre**
Trier les annonces par titre

**Description**
En tant qu’utilisateur, je veux pouvoir trier les annonces par titre afin de les parcourir plus facilement.

**Tâche**

* Ajouter un bouton ou un sélecteur de tri
* Trier les annonces par ordre alphabétique (A → Z)

**Critères d’acceptation**

* Le tri est appliqué immédiatement
* Le tri n’altère pas les données (affichage uniquement)
* Le comportement est prévisible et stable

---

## Pour conclure

- [ ] Chaque Pull Request est mergée, et son issue s'est fermée toute seule
- [ ] Chaque personne a ouvert une Pull Request **et** en a relu une
- [ ] L'application fonctionne toujours sur `main` avec toutes les fonctionnalités

**Question.** Deux Pull Requests ont peut-être modifié le même fichier. Que s'est-il passé au second merge ? Vous approfondirez ce cas dans [07-exo-git](../07-exo-git/README.md).
