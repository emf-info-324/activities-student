# 09 · Exercice Kubernetes 1 — Premiers pas

**Sujet** (module **324**) : kubectl, Pod et Deployment

**Modalité** : individuel, chacun sur son poste

**Durée indicative** : 110 minutes, accès au cluster compris

---

## Objectifs

- Se connecter à un cluster Kubernetes avec `kubectl`
- Créer un Pod, l'observer et le supprimer
- Déployer mini-notes avec un **Deployment** et voir Kubernetes réparer, multiplier et mettre à jour l'application

### Valeurs à remplacer

| Valeur | Signification | Où la trouver |
| --- | --- | --- |
| `<NAMESPACE>` | Votre namespace | Enseignant |
| `<REGISTRE>` | Adresse du registre d'images | Enseignant |
| `<EQUIPE>` | Nom court de votre équipe, le même que dans 08-exo-ci | Vous |
| `<TAG>` | Tag de votre image mini-notes | Onglet *Actions* de votre dépôt |

> Si vous partagez un namespace à plusieurs, ajoutez votre prénom aux noms des ressources, par exemple `mini-notes-lea`.

---

## Étape 0 — Installation et accès au cluster (20 minutes)

1. Installez `kubectl` depuis PowerShell :

```powershell
winget install -e --id Kubernetes.kubectl
kubectl version --client
```

2. Créez le dossier `.kube` et placez-y le fichier kubeconfig fourni, **renommé en `config`, sans extension** :

```powershell
mkdir $env:USERPROFILE\.kube
# Fichier attendu : %USERPROFILE%\.kube\config
```

> Le kubeconfig est une **clé d'accès**. Ne le versionnez pas et ne l'envoyez à personne.

3. Vérifiez la connexion, puis choisissez votre namespace pour toutes les commandes suivantes :

```bash
kubectl get nodes
kubectl config set-context --current --namespace=<NAMESPACE>
kubectl get pods
```

**Résultat attendu** : des nœuds `Ready`, puis `No resources found in <NAMESPACE> namespace.`

Un **namespace** regroupe et isole des ressources. Deux équipes peuvent avoir chacune une application `mini-notes` sans conflit.

---

## Étape 1 — Un Pod (25 minutes)

Un **Pod** est la plus petite unité que Kubernetes déploie. Il contient un conteneur, parfois plusieurs, qui partagent la même adresse IP.

1. Lancez un Pod avec une image publique de démonstration, en une commande :

```bash
kubectl run hello --image=nginxdemos/hello
kubectl get pods
```

C'est l'approche **impérative** : rapide pour un essai, mais rien ne garde la trace de ce que vous avez fait.

2. Faites la même chose de façon **déclarative**. Fichier `pod.yml` :

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: hello-yaml
spec:
  containers:
    - name: hello
      image: nginxdemos/hello
      ports:
        - containerPort: 80
```

```bash
kubectl apply -f pod.yml
```

Vous décrivez l'**état désiré**, Kubernetes se charge de l'atteindre. Ce fichier peut être versionné dans Git.

3. Observez le Pod. Ces trois commandes vous serviront à chaque problème :

```bash
kubectl get pods                 # quel est l'état ?
kubectl describe pod hello-yaml  # que s'est-il passé ? (voir Events, tout en bas)
kubectl logs hello-yaml          # que dit l'application ?
```

4. Ouvrez un tunnel entre votre poste et le Pod :

```bash
kubectl port-forward pod/hello-yaml 8080:80
```

Ouvrez <http://localhost:8080>, puis arrêtez avec CTRL + C.

5. Supprimez les deux Pods :

```bash
kubectl delete pod hello hello-yaml
kubectl get pods
```

> **Question 1.** Les Pods sont-ils revenus ? Que se passerait-il si un nœud tombait en panne à 3 heures du matin ?

---

## Étape 2 — Accéder au registre privé (10 minutes)

Votre image mini-notes est sur un registre privé. Kubernetes a besoin d'identifiants pour la télécharger. Vérifiez d'abord si le secret existe déjà :

```bash
kubectl get secret acr-pull
```

S'il n'existe pas, créez-le avec les identifiants de l'enseignant (une seule ligne) :

```bash
kubectl create secret docker-registry acr-pull --docker-server=<REGISTRE> --docker-username=<utilisateur> --docker-password=<mot-de-passe>
```

---

## Étape 3 — Déployer mini-notes avec un Deployment (45 minutes)

Un **Deployment** maintient le nombre de Pods demandé. Si un Pod disparaît, il en crée un autre.

1. Fichier `deployment.yml` :

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mini-notes
spec:
  replicas: 1 # nombre de Pods souhaité
  selector:
    matchLabels:
      app: mini-notes # le Deployment gère les Pods qui portent ce label
  template: # modèle des Pods à créer
    metadata:
      labels:
        app: mini-notes
    spec:
      imagePullSecrets:
        - name: acr-pull
      containers:
        - name: mini-notes
          image: <REGISTRE>/mini-notes-<EQUIPE>:<TAG>
          ports:
            - containerPort: 3000
```

```bash
kubectl apply -f deployment.yml
kubectl get deploy,rs,pods --show-labels
```

**Résultat attendu** : un Deployment, un ReplicaSet et un Pod `Running`.

> Pod en `ImagePullBackOff` ? Lisez les événements avec `kubectl describe pod <pod>`. C'est presque toujours le tag ou le secret `acr-pull`.

2. Ouvrez l'application, puis arrêtez le tunnel :

```bash
kubectl port-forward deploy/mini-notes 8080:3000
```

La ligne « Servi par » en bas de la page donne le nom du Pod.

3. **Réparation automatique.** Supprimez le Pod et regardez tout de suite :

```bash
kubectl delete pod -l app=mini-notes
kubectl get pods
```

**Résultat attendu** : un nouveau Pod, avec un autre nom.

4. **Montée en charge.** Passez `replicas` à `3` dans `deployment.yml`, puis :

```bash
kubectl apply -f deployment.yml
kubectl get pods -o wide
```

> **Question 2.** Sur quels nœuds tournent vos trois Pods ? Quel est l'intérêt ?

5. **Mise à jour sans coupure.** Changez le titre de mini-notes par une Pull Request, laissez la CI produire une nouvelle image, puis mettez le nouveau tag dans `deployment.yml` :

```bash
kubectl apply -f deployment.yml
kubectl rollout status deploy/mini-notes
kubectl rollout history deploy/mini-notes
```

6. **Retour en arrière.** La nouvelle version a un problème ? Revenez à la précédente :

```bash
kubectl rollout undo deploy/mini-notes
kubectl get deploy mini-notes -o wide
```

> **Question 3.** Après cette commande, votre fichier `deployment.yml` décrit-il encore ce qui tourne sur le cluster ? C'est exactement le problème qu'Argo CD résout.

---

## Nettoyage

```bash
kubectl delete -f deployment.yml
```

Gardez le secret `acr-pull` : il sert dans [10-exo-k8s-02](../10-exo-k8s-02/README.md).

## Pour conclure (10 minutes)

- [ ] Je sais expliquer la différence entre un Pod et un Deployment
- [ ] Je sais trouver pourquoi un Pod ne démarre pas
- [ ] Je sais à quoi servent les labels
- [ ] Je préfère un fichier YAML à une commande, et je sais dire pourquoi
