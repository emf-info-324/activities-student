# 11 · Guide — Déployer avec Argo CD depuis un dépôt privé

**Sujet** (module **324**) : déploiement continu (CD) avec l'approche GitOps

**Modalité** : par groupe de projet, d'abord avec mini-notes, puis avec le projet

**Durée indicative** : 90 minutes

---

## Le principe

Argo CD tourne dans le cluster. Il lit les manifests de votre dépôt Git, les compare à ce qui tourne réellement et applique les différences. **Git devient la seule source de vérité** : on ne fait plus de `kubectl apply` à la main.

```mermaid
flowchart LR
  D[Merge sur main] --> CI[GitHub Actions<br/>lint, build, push]
  CI -->|image| R[(Registre)]
  CI -->|nouveau tag dans k8s/| G[(Dépôt Git privé)]
  A[Argo CD] -->|lit avec un token| G
  A -->|synchronise| K[Cluster Kubernetes]
  K -->|télécharge l'image| R
```

## Prérequis

- Le dépôt mini-notes contient un dossier `k8s/` **sur `main`**, avec les manifests d'[10-exo-k8s-02](../10-exo-k8s-02/README.md) et leurs vraies valeurs
- Les secrets `acr-pull` et `mysql-secret` existent dans votre namespace. Ils ne sont **pas** dans Git

### Valeurs à remplacer

| Valeur | Exemple | Où la trouver |
| --- | --- | --- |
| Adresse d'Argo CD | <https://argocd2.baq.emf-informatique.ch/> | Enseignant |
| Identifiant de l'équipe | `fd31-red` | Enseignant |
| Projet Argo CD | `team-fd31-red-prod` | Enseignant |
| `<NAMESPACE>` | `fd31-red-prod` | Enseignant |
| `<EQUIPE>` et `<REGISTRE>` | Les mêmes que dans 08-exo-ci | Vous, enseignant |

---

## Partie 1 — Donner à Argo CD l'accès au dépôt privé (20 minutes)

Votre dépôt est privé : sans identifiants, Argo CD ne peut pas le lire.

### 1.1 Créer un token GitHub

Une personne du groupe, membre du dépôt :

1. Sur GitHub, ouvrez **Settings** (de votre compte) **→ Developer settings → Personal access tokens → Tokens (classic)**.
2. Cliquez sur **Generate new token → Generate new token (classic)**.
3. Remplissez :
   - *Note* : `ArgoCD module 324`
   - *Expiration* : date personnalisée, quelques jours après la fin du module
   - *Scopes* : cochez uniquement **`repo`**
4. Copiez le token tout de suite, GitHub ne le montre qu'une fois.

![Page des tokens classic sur GitHub](./docs/pat-classic.png)

> ⚠️ Prenez bien un token **classic**. Un token *fine-grained* doit d'abord être autorisé par l'organisation.
>
> ⚠️ Un token classic avec `repo` ouvre **tous** les dépôts auxquels vous avez accès. Ne l'écrivez ni dans le dépôt ni dans Teams, et supprimez-le à la fin du module.

### 1.2 Se connecter à Argo CD

Ouvrez Argo CD avec l'identifiant de votre équipe et le mot de passe reçu. À la première connexion, changez-le dans **User Info → Update password**.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/77c1ef5a-7a97-4b46-8444-cf391714cc8d/8107c614-234b-4884-9911-0bec380ec0fb.png?crop=focalpoint&fit=crop&fp-x=0.8235&fp-y=0.1458&fp-z=2.9171&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=197&mark-y=484&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz04MDYmaD0xNjcmZml0PWNyb3AmY29ybmVyLXJhZGl1cz0xMA%3D%3D)

### 1.3 Déclarer le dépôt

1. Ouvrez **Settings → Repositories → + CONNECT REPO**.
2. Choisissez **VIA HTTP/HTTPS** et remplissez :

| Champ | Valeur |
| --- | --- |
| *Type* | `git` |
| *Name* | `mini-notes` |
| *Project* | le projet Argo CD de votre équipe, à ne pas oublier |
| *Repository URL* | l'URL HTTPS du dépôt, qui se termine par `.git` |
| *Username* | votre nom d'utilisateur GitHub |
| *Password* | le **token**, pas votre mot de passe GitHub |

3. Cliquez sur **CONNECT**.

![Formulaire de connexion à un dépôt](./docs/connect-repo.png)

**Résultat attendu** : le dépôt apparaît avec l'état **Successful**.

---

## Partie 2 — Créer l'application (20 minutes)

1. Ouvrez **Applications** et cliquez sur **CREATE APPLICATION** (ou **+ NEW APP**).

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/2ec227ef-cbf4-40b4-bfa5-964df9ac9758/f10ee45d-1a8e-48f8-8758-09bf1cf31a36.png?crop=focalpoint&fit=crop&fp-x=0.5296&fp-y=0.5973&fp-z=2.0165&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=363&mark-y=611&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz00NzQmaD0xMTImZml0PWNyb3AmY29ybmVyLXJhZGl1cz0xMA%3D%3D)

2. Donnez un nom à l'application, par exemple `mini-notes-<EQUIPE>`.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/178b124f-9f01-4bc9-a688-0ff92f48f320/06701e2d-f6d8-4fdb-b006-ced28e243db8.png?crop=focalpoint&fit=crop&fp-x=0.5418&fp-y=0.1946&fp-z=1.1927&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=56&mark-y=276&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz0xMDg4Jmg9NjgmZml0PWNyb3AmY29ybmVyLXJhZGl1cz0xMA%3D%3D)

3. Sélectionnez le **projet** de votre équipe et laissez *Sync Policy* sur **Manual** : rien ne change sur le cluster sans votre clic, ce qui est souvent préférable en production. Le mode automatique convient bien à un environnement de test (*staging*).

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/11af07d2-8eb7-4130-b9c4-214f5298e15a/74d91cbe-f4fd-4cb7-a1c6-0f3c19280c7b.png?crop=focalpoint&fit=crop&fp-x=0.5418&fp-y=0.3594&fp-z=1.1927&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=56&mark-y=534&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz0xMDg4Jmg9NzYmZml0PWNyb3AmY29ybmVyLXJhZGl1cz0xMA%3D%3D)

4. Choisissez l'**URL du dépôt** déclaré dans la partie 1. Elle doit être identique, `.git` compris.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/de3d6b71-3980-4512-b38b-1c1282f84bde/9eec0975-71b7-4d6f-b1cf-b69c9625f298.png?crop=focalpoint&fit=crop&fp-x=0.5067&fp-y=0.5447&fp-z=1.0885&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=149&mark-y=949&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz04MDgmaD01OSZmaXQ9Y3JvcCZjb3JuZXItcmFkaXVzPTEw)

5. Indiquez `main` comme *Revision* et `k8s` comme *Path*.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/47798b8c-36f8-497b-9ef4-198f2305f966/38b212b7-1184-4d07-af20-ec5357461e47.png?crop=focalpoint&fit=crop&fp-x=0.5072&fp-y=0.5065&fp-z=1.0117&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=182&mark-y=1233&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz05MjMmaD01NSZmaXQ9Y3JvcCZjb3JuZXItcmFkaXVzPTEw)

6. Pour la destination, choisissez le cluster `https://kubernetes.default.svc`.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/f9d717e7-5242-4663-9bc2-5c6212609ab3/710ef09b-e110-4f65-85d0-2e115b0fafc0.png?crop=focalpoint&fit=crop&fp-x=0.4709&fp-y=0.7636&fp-z=1.1927&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=157&mark-y=920&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz04ODYmaD03NiZmaXQ9Y3JvcCZjb3JuZXItcmFkaXVzPTEw)

7. Indiquez votre namespace.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/28a5d0f9-6f8e-49b3-bd03-12ec615b8d0b/042e619e-da70-4d53-a678-572cef34964b.png?crop=focalpoint&fit=crop&fp-x=0.3711&fp-y=0.7496&fp-z=2.0000&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=97&mark-y=779&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz0xODI1Jmg9MTE0JmZpdD1jcm9wJmNvcm5lci1yYWRpdXM9MTA%3D)

8. Cliquez sur **CREATE**.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/88b6c18a-fec7-47ff-beba-048ce8800870/678442f2-f9f5-41c4-bbc4-a1de2a32bcc6.png?crop=focalpoint&fit=crop&fp-x=0.2465&fp-y=0.1214&fp-z=2.4955&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=246&mark-y=13&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz0zMDImaD0xMzkmZml0PWNyb3AmY29ybmVyLXJhZGl1cz0xMA%3D%3D)

**Résultat attendu** : l'application apparaît en `OutOfSync`. Argo CD a lu Git, mais n'a encore rien appliqué.

---

## Partie 3 — Synchroniser (15 minutes)

1. Cliquez sur **SYNC**.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/35406e36-d44a-4b44-bd96-a439f3643e70/6b97caab-4d4a-4456-ac7a-b749c05f71a2.png?crop=focalpoint&fit=crop&fp-x=0.3391&fp-y=0.3892&fp-z=1.4750&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=198&mark-y=746&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz0xODQmaD04MiZmaXQ9Y3JvcCZjb3JuZXItcmFkaXVzPTEw)

2. Vérifiez la liste des ressources, puis cliquez sur **SYNCHRONIZE**.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/10c5abde-8f16-41fa-8a01-c186f0160662/0d118a59-791f-4905-bf2e-0ed8a6785254.png?crop=focalpoint&fit=crop&fp-x=0.4294&fp-y=0.0249&fp-z=2.2417&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=403&mark-y=12&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz0zOTMmaD0xMjUmZml0PWNyb3AmY29ybmVyLXJhZGl1cz0xMA%3D%3D)

3. Ouvrez l'application et suivez l'état.

![Capture Argo CD](https://images.tango.us/workflows/d42de029-ae4d-43af-9f15-74ae92475618/steps/18ca28c8-dc03-42df-a3ee-4f62ccc07c2e/e9c35216-8f5a-4d03-aee9-3865d4f4c296.png?crop=focalpoint&fit=crop&fp-x=0.2711&fp-y=0.0767&fp-z=2.5294&w=1200&border=2%2CF4F2F7&border-radius=8%2C8%2C8%2C8&border-radius-inner=8%2C8%2C8%2C8&blend-align=bottom&blend-mode=normal&blend-x=0&blend-w=1200&blend64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL21hZGUtd2l0aC10YW5nby13YXRlcm1hcmstdjIucG5n&mark-x=455&mark-y=115&m64=aHR0cHM6Ly9pbWFnZXMudGFuZ28udXMvc3RhdGljL2JsYW5rLnBuZz9tYXNrPWNvcm5lcnMmYm9yZGVyPTYlMkNGRjc0NDImdz0yODkmaD04NiZmaXQ9Y3JvcCZjb3JuZXItcmFkaXVzPTEw)

**Résultat attendu** : `Synced` et `Healthy`, et mini-notes répond sur son URL.

### Voir la dérive (drift)

Changez quelque chose à la main, sans passer par Git :

```bash
kubectl scale deploy/mini-notes --replicas=1
```

Cliquez sur **REFRESH**. L'application passe en `OutOfSync` : ouvrez **DIFF** pour voir l'écart, puis synchronisez.

> **Question 1.** Quel état a gagné, celui du cluster ou celui de Git ? Pourquoi est-ce rassurant en production ?

---

## Partie 4 — Mettre à jour le tag automatiquement (30 minutes)

Pour l'instant, il faut modifier le tag de l'image à la main dans `k8s/`. La CI peut le faire : après avoir poussé l'image, elle écrit le nouveau tag dans Git, et Argo CD voit le changement.

Problème : `main` est protégée et n'accepte que des Pull Requests. La CI a donc besoin d'une **exception**, limitée au strict nécessaire.

### 4.1 L'accès (avec l'enseignant)

L'enseignant s'occupe de deux choses, dépôt par dépôt :

- il ajoute au dépôt le secret d'Actions **`DEPLOY_PAT`**, un token limité à **ce seul dépôt**
- il s'ajoute à la **Bypass list** de la règle qui protège `main`

Vous-mêmes continuez à passer par des Pull Requests.

### 4.2 Le job de déploiement

Dans une branche, ajoutez ce job à la fin de `.github/workflows/ci.yml` :

```yaml
  deploy:
    needs: build
    runs-on: ubuntu-latest
    concurrency: deploy # un seul déploiement à la fois
    steps:
      - name: Récupérer la dernière version de main
        uses: actions/checkout@v7
        with:
          ref: main
          token: ${{ secrets.DEPLOY_PAT }}
      - name: Écrire le nouveau tag dans le manifest
        env:
          TAG: ${{ needs.build.outputs.tag }}
        run: |
          sed -i "s|image: $IMAGE:.*|image: $IMAGE:$TAG|" k8s/deployment.yml
          grep "image:" k8s/deployment.yml
      - name: Commit et push sur main
        env:
          TAG: ${{ needs.build.outputs.tag }}
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add k8s/deployment.yml
          git diff --cached --quiet && exit 0
          git commit -m "deploy: mini-notes $TAG"
          git push origin main
```

> ⚠️ **Boucle infinie.** Un push fait avec un token personnel relance les workflows. C'est la ligne `paths-ignore: ["k8s/**"]`, ajoutée dans 08-exo-ci, qui l'évite. Vérifiez qu'elle est bien là.

### 4.3 Tester la chaîne complète

1. Changez un texte visible de mini-notes et passez par une Pull Request.
2. Après le merge, suivez les jobs `lint`, `build` et `deploy`.
3. Vérifiez le commit `deploy: mini-notes ...` sur `main`.
4. Dans Argo CD, cliquez sur **REFRESH**, puis sur **SYNC**. C'est le seul clic manuel prévu par la guideline.

> **Question 2.** Pourquoi la CI n'a-t-elle jamais besoin du kubeconfig du cluster ?

---

## En cas de problème

| Symptôme | Cause fréquente |
| --- | --- |
| Dépôt en `Failed`, message `authentication required` | Token expiré, scope `repo` oublié, ou organisation qui exige une autorisation du token |
| Le dépôt n'apparaît pas à la création de l'application | Champ *Project* oublié ou différent |
| `application repo ... is not permitted in project` | Mauvais projet, ou dépôt pas autorisé dans ce projet : voir avec l'enseignant |
| `app path does not exist` | Le dossier `k8s/` n'est pas sur `main`, ou *Path* est mal écrit |
| Application `Degraded`, Pods en `ImagePullBackOff` | Secret `acr-pull` absent du namespace, ou tag inexistant |
| Job `deploy` refusé avec `GH013` ou `protected branch` | L'enseignant n'est pas dans la *Bypass list* |

---

## Transfert vers le projet « petites annonces »

Refaites les parties 1 à 4 avec le dépôt du projet. Il y a cette fois **deux images** à mettre à jour, donc deux remplacements `sed`.
