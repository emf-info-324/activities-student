# 10 · Exercice Kubernetes 2 — Persistance, configuration et accès HTTPS

**Sujet** (module **324**) : déployer mini-notes avec sa base de données et la publier en HTTPS

**Modalité** : par groupe de projet, chacun fait les manipulations dans son propre dossier

**Durée indicative** : 200 minutes, sur deux demi-journées. Coupure conseillée après l'étape 5.

---

## Objectifs

À la fin de cet exercice, vous serez capables de :

- expliquer pourquoi les données d'un Pod disparaissent et comment un **PersistentVolumeClaim (PVC)** les conserve
- choisir la bonne **storageClass** sur le cluster SKS
- sortir les mots de passe des Deployments avec un **Secret**
- faire communiquer deux applications avec un **Service**
- publier une application avec la **Gateway API** (`HTTPRoute`)
- la sécuriser en HTTPS avec un `Certificate` et un `ListenerSet`

L'exercice est progressif : l'étape 1 est **volontairement incomplète**, pour que vous voyiez le problème avant la solution.

## Prérequis

- [09-exo-k8s-01](../09-exo-k8s-01/README.md) terminé : `kubectl` fonctionne et le secret `acr-pull` existe dans votre namespace
- l'image de mini-notes sur le registre ([08-exo-ci](../08-exo-ci/README.md))

### Valeurs à remplacer

Les manifests contiennent des valeurs entre `< >`. Notez les vôtres ici avant de commencer.

| Valeur | Signification | Où la trouver |
| --- | --- | --- |
| `<REGISTRE>` | Adresse du registre d'images | Enseignant, la même que dans 08-exo-ci |
| `<TAG>` | Tag de votre image | Onglet *Actions* de votre dépôt |
| `<NAMESPACE>` | Namespace de votre équipe | Enseignant |
| `<EQUIPE>` | Nom court de votre équipe, en minuscules, par exemple `fd31-red` | Vous |
| `<GATEWAY>` | Nom de la Gateway partagée | Enseignant |
| `<NAMESPACE-GATEWAY>` | Namespace de cette Gateway | Enseignant |
| `<LISTENER-HTTP>` | Nom du listener HTTP de la Gateway | Enseignant |
| `<PORT-HTTPS>` | Port HTTPS **interne** de Traefik | Enseignant |
| `<DOMAINE>` | Domaine qui pointe vers la Gateway | Enseignant |
| `<ISSUER>` | Nom du `ClusterIssuer` de cert-manager | Enseignant |

Créez vos fichiers dans le dossier `k8s/` de votre dépôt mini-notes. Vous les réutiliserez avec Argo CD.

---

## Étape 0 — Choisir son namespace

```bash
kubectl config set-context --current --namespace=<NAMESPACE>
kubectl config view --minify | grep namespace     # PowerShell : | Select-String namespace
```

**Résultat attendu** : votre namespace s'affiche. Les commandes suivantes l'utilisent sans `-n`.

---

## Étape 1 — Déployer mini-notes sans volume

Fichier `deployment.yml` :

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mini-notes
spec:
  replicas: 1
  selector:
    matchLabels:
      app: mini-notes
  template:
    metadata:
      labels:
        app: mini-notes
    spec:
      imagePullSecrets:
        - name: acr-pull # accès au registre privé, créé dans 09-exo-k8s-01
      containers:
        - name: mini-notes
          image: <REGISTRE>/mini-notes-<EQUIPE>:<TAG>
          ports:
            - containerPort: 3000
          env:
            - name: DATA_DIR
              value: /data
```

Fichier `service.yml` :

```yaml
apiVersion: v1
kind: Service
metadata:
  name: mini-notes
spec:
  selector:
    app: mini-notes # doit correspondre au label des Pods
  ports:
    - name: http
      port: 80 # port du Service, dans le cluster
      targetPort: 3000 # port du conteneur
```

```bash
kubectl apply -f deployment.yml -f service.yml
kubectl rollout status deploy/mini-notes
kubectl port-forward svc/mini-notes 8080:80
```

Ouvrez <http://localhost:8080> et ajoutez deux notes. Arrêtez ensuite le port-forward (CTRL + C), puis supprimez le Pod :

```bash
kubectl delete pod -l app=mini-notes
kubectl rollout status deploy/mini-notes
kubectl port-forward svc/mini-notes 8080:80
```

**Résultat attendu** : l'application est de nouveau là, mais **les notes ont disparu**.

> **Question 1.** Le Deployment a bien recréé le Pod. Pourquoi les notes ne sont-elles pas revenues ? Où étaient-elles enregistrées ?

---

## Étape 2 — Conserver les données avec un PVC

Un **PersistentVolumeClaim** est une demande de disque : « je veux 1 Gi, de tel type ». Kubernetes fait créer le disque et l'attache au nœud où tourne le Pod.

Le type de disque s'appelle une **storageClass**. Listez celles du cluster :

```bash
kubectl get storageclass
```

Sur SKS (Exoscale), utilisez **`exoscale-sbs`**, le stockage en bloc d'Exoscale. Indiquez-la toujours explicitement : si aucune classe n'est marquée `(default)` et que vous l'oubliez, le PVC reste en `Pending`.

Deux propriétés à connaître :

- `ReadWriteOnce` : le disque ne s'attache qu'à **un seul nœud à la fois**. Plusieurs réplicas répartis sur plusieurs nœuds ne peuvent donc pas le partager.
- Politique `Delete` : **supprimer le PVC supprime aussi le disque et ses données**.

Fichier `pvc.yml` :

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: mini-notes-data
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: exoscale-sbs
  resources:
    requests:
      storage: 1Gi
```

Dans `deployment.yml`, ajoutez les parties signalées :

```yaml
spec:
  replicas: 1
  strategy:
    type: Recreate # AJOUT : arrêter l'ancien Pod avant de démarrer le nouveau
  # selector: inchangé
  template:
    # metadata: inchangé
    spec:
      # imagePullSecrets: inchangé
      containers:
        - name: mini-notes
          # image, ports, env : inchangés
          volumeMounts: # AJOUT
            - name: data
              mountPath: /data
      volumes: # AJOUT
        - name: data
          persistentVolumeClaim:
            claimName: mini-notes-data
```

```bash
kubectl apply -f pvc.yml -f deployment.yml
kubectl rollout status deploy/mini-notes
kubectl get pvc
```

Refaites le test de l'étape 1 : ajouter une note, supprimer le Pod, revenir sur la page.

**Résultat attendu** : le PVC est `Bound` et **les notes sont toujours là**.

> **Question 2.** Pourquoi faut-il `strategy: Recreate` ici ? Que risque-t-il de se passer pendant une mise à jour avec la stratégie par défaut, `RollingUpdate` ? Indice : `ReadWriteOnce`.

---

## Étape 3 — Préparer une base de données avec un Secret

Avec un fichier sur un seul disque, impossible de passer sereinement à trois réplicas. Une vraie application confie ses données à une base. Mini-notes sait utiliser MySQL, comme votre projet « petites annonces ».

Le mot de passe est sensible : il va dans un **Secret**, pas dans le Deployment.

```bash
kubectl create secret generic mysql-secret \
  --from-literal=MYSQL_DATABASE=db_notes \
  --from-literal=MYSQL_USER=appuser \
  --from-literal=MYSQL_PASSWORD=<un-mot-de-passe> \
  --from-literal=MYSQL_ROOT_PASSWORD=<un-autre-mot-de-passe>
```

> Sous PowerShell, écrivez la commande sur une seule ligne, sans les `\`.

```bash
kubectl get secret mysql-secret -o yaml
```

**Résultat attendu** : les valeurs apparaissent en base64.

> **Question 3.** Décodez une valeur, par exemple sur la ligne de commande ou avec un outil en ligne pour un mot de passe de test. Le base64 est-il un chiffrement ? Pourquoi ne faut-il donc **jamais** versionner ce Secret dans Git, même dans un dépôt privé ?

C'est l'exception prévue par la guideline du projet : le Secret se crée à la main, tout le reste passe par Git.

---

## Étape 4 — Déployer MySQL

Fichier `mysql.yml` :

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: mysql-data
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: exoscale-sbs
  resources:
    requests:
      storage: 5Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mysql
spec:
  replicas: 1 # une base de données ne se multiplie pas en changeant ce chiffre
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: mysql
  template:
    metadata:
      labels:
        app: mysql
    spec:
      containers:
        - name: mysql
          image: mysql:8.4
          ports:
            - containerPort: 3306
          envFrom:
            - secretRef:
                name: mysql-secret # chaque clé devient une variable d'environnement
          volumeMounts:
            - name: data
              mountPath: /var/lib/mysql
              subPath: mysql # MySQL exige un dossier vide au premier démarrage
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: mysql-data
---
apiVersion: v1
kind: Service
metadata:
  name: mysql # devient le nom DNS de la base dans le namespace
spec:
  selector:
    app: mysql
  ports:
    - name: mysql
      port: 3306
      targetPort: 3306
```

```bash
kubectl apply -f mysql.yml
kubectl rollout status deploy/mysql
kubectl logs deploy/mysql --tail=5
```

**Résultat attendu** : les logs se terminent par `ready for connections`. Le premier démarrage prend environ une minute.

> **Question 4.** Le Service `mysql` n'est pas accessible depuis Internet. Pourquoi est-ce exactement ce que l'on veut ?

---

## Étape 5 — Relier mini-notes à MySQL

Mini-notes passe en mode MySQL dès que la variable `MYSQL_HOST` existe. Le fichier et son disque ne servent plus. Remplacez **tout** le contenu de `deployment.yml` par celui-ci :

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mini-notes
spec:
  replicas: 3 # possible maintenant : les Pods ne stockent plus rien
  selector:
    matchLabels:
      app: mini-notes
  template:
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
          env:
            - name: MYSQL_HOST
              value: mysql # le nom du Service de l'étape 4
            - name: MYSQL_DATABASE
              valueFrom:
                secretKeyRef:
                  name: mysql-secret
                  key: MYSQL_DATABASE
            - name: MYSQL_USER
              valueFrom:
                secretKeyRef:
                  name: mysql-secret
                  key: MYSQL_USER
            - name: MYSQL_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: mysql-secret
                  key: MYSQL_PASSWORD
          readinessProbe: # le Pod ne reçoit du trafic que s'il répond ici
            httpGet:
              path: /health
              port: 3000
```

```bash
kubectl apply -f deployment.yml
kubectl rollout status deploy/mini-notes
kubectl get pods
```

Vérifiez avec un port-forward : le bas de la page indique `Stockage : MySQL sur mysql`. Ajoutez une note, supprimez **tous** les Pods de mini-notes, puis le Pod `mysql`. Les notes doivent survivre aux deux.

Supprimez enfin le disque devenu inutile, ainsi que son fichier :

```bash
kubectl delete -f pvc.yml
rm pvc.yml
```

> **Question 5.** Le Deployment de mini-notes ne reçoit pas `MYSQL_ROOT_PASSWORD`, alors que ce serait plus court avec `envFrom`. Quel est l'intérêt ?

---

## Étape 6 — Publier l'application avec une HTTPRoute

Jusqu'ici, seul votre poste accède à l'application, par un tunnel. Pour la publier, on utilise la **Gateway API** :

| Ressource | Rôle | Qui la gère |
| --- | --- | --- |
| `Gateway` | La porte d'entrée du cluster (adresse IP, ports), ici réalisée par **Traefik** | Les enseignants, une seule pour tout le monde |
| `HTTPRoute` | « Pour ce nom de domaine, envoie le trafic à ce Service » | Vous |
| `ListenerSet` | Ajoute à la Gateway une entrée HTTPS avec **votre** certificat | Vous |
| `Certificate` | Demande un certificat TLS à cert-manager | Vous |

```mermaid
flowchart LR
  N[Navigateur] --> G[Gateway partagée<br/>Traefik]
  G -->|HTTP| R1[HTTPRoute]
  G --- L[ListenerSet<br/>HTTPS de l'équipe]
  C[Certificate] -->|remplit| S[(Secret TLS)]
  S --> L
  L -->|HTTPS| R2[HTTPRoute]
  R1 --> V[Service mini-notes]
  R2 --> V
  V --> P[Pods]
```

> **Et Ingress ?** Vous trouverez beaucoup de tutoriels avec la ressource `Ingress` et le contrôleur *ingress-nginx*. Ce contrôleur n'est plus maintenu depuis mars 2026, correctifs de sécurité compris. La ressource `Ingress` existe toujours dans Kubernetes, mais la Gateway API est la voie recommandée pour un nouveau projet.

Fichier `httproute.yml` :

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: mini-notes
spec:
  parentRefs: # à quelle porte d'entrée se rattacher
    - name: <GATEWAY>
      namespace: <NAMESPACE-GATEWAY>
      sectionName: <LISTENER-HTTP>
  hostnames:
    - mini-notes-<EQUIPE>.<DOMAINE>
  rules:
    - backendRefs: # à quel Service envoyer le trafic
        - name: mini-notes
          port: 80
```

```bash
kubectl apply -f httproute.yml
kubectl describe httproute mini-notes
```

**Résultat attendu** : dans `Status`, les conditions `Accepted` et `ResolvedRefs` sont à `True`. L'application répond sur `http://mini-notes-<EQUIPE>.<DOMAINE>`. Rechargez la page plusieurs fois : la ligne « Servi par » change de Pod.

---

## Étape 7 — Passer en HTTPS

### 7.1 Demander un certificat

Fichier `certificate.yml` :

```yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: mini-notes-tls
spec:
  secretName: mini-notes-tls # Secret que cert-manager va créer et renouveler
  dnsNames:
    - mini-notes-<EQUIPE>.<DOMAINE>
  issuerRef:
    kind: ClusterIssuer
    name: <ISSUER>
```

```bash
kubectl apply -f certificate.yml
kubectl get certificate -w      # CTRL + C dès que READY vaut True
```

**Résultat attendu** : `READY` passe à `True` et le Secret `mini-notes-tls` existe. Attendez ce résultat avant de continuer.

### 7.2 Ajouter une entrée HTTPS à la Gateway

Vous ne pouvez pas modifier la Gateway partagée. Le `ListenerSet` vous permet d'y accrocher votre propre entrée depuis votre namespace.

Fichier `listenerset.yml` :

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: ListenerSet
metadata:
  name: mini-notes
spec:
  parentRef:
    group: gateway.networking.k8s.io
    kind: Gateway
    name: <GATEWAY>
    namespace: <NAMESPACE-GATEWAY>
  listeners:
    - name: https
      hostname: mini-notes-<EQUIPE>.<DOMAINE>
      port: <PORT-HTTPS> # port interne de Traefik, pas forcément 443
      protocol: HTTPS
      tls:
        mode: Terminate # le chiffrement s'arrête à la Gateway
        certificateRefs:
          - kind: Secret
            name: mini-notes-tls
```

```bash
kubectl apply -f listenerset.yml
kubectl describe listenerset mini-notes
```

**Résultat attendu** : les conditions `Accepted` et `Programmed` sont à `True`.

### 7.3 Servir en HTTPS et rediriger le HTTP

Remplacez le contenu de `httproute.yml` par deux routes :

```yaml
# Route HTTPS : rattachée au ListenerSet, elle sert l'application
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: mini-notes
spec:
  parentRefs:
    - group: gateway.networking.k8s.io
      kind: ListenerSet
      name: mini-notes
      sectionName: https
  hostnames:
    - mini-notes-<EQUIPE>.<DOMAINE>
  rules:
    - backendRefs:
        - name: mini-notes
          port: 80
---
# Route HTTP : rattachée à la Gateway, elle redirige vers HTTPS
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: mini-notes-redirect
spec:
  parentRefs:
    - name: <GATEWAY>
      namespace: <NAMESPACE-GATEWAY>
      sectionName: <LISTENER-HTTP>
  hostnames:
    - mini-notes-<EQUIPE>.<DOMAINE>
  rules:
    - filters:
        - type: RequestRedirect
          requestRedirect:
            scheme: https
            statusCode: 301
```

```bash
kubectl apply -f httproute.yml
curl -I http://mini-notes-<EQUIPE>.<DOMAINE>      # PowerShell : curl.exe -I ...
```

**Résultat attendu** : `301` avec un en-tête `Location: https://...`, et le cadenas dans le navigateur.

---

## En cas de problème

| Symptôme | Première commande | Cause fréquente |
| --- | --- | --- |
| Pod en `ImagePullBackOff` | `kubectl describe pod <pod>` | Tag inexistant ou secret `acr-pull` absent |
| PVC en `Pending` | `kubectl describe pvc <pvc>` | `storageClassName` absente ou mal écrite. Selon le cluster, le PVC attend aussi qu'un Pod l'utilise |
| Pod en `CreateContainerConfigError` | `kubectl describe pod <pod>` | Secret ou clé introuvable |
| Mini-notes affiche une erreur 500 | `kubectl logs -l app=mini-notes` | MySQL pas encore prêt, ou mauvais mot de passe |
| Mot de passe MySQL changé, mais refusé | `kubectl logs deploy/mysql` | MySQL ne lit ces variables qu'au **premier** démarrage. Supprimez le Deployment **et** le PVC `mysql-data`, puis réappliquez |
| Erreur 404 sur l'URL publique | `kubectl describe httproute` | Nom d'hôte différent, ou `parentRefs` incorrect |
| `Certificate` jamais `READY` | `kubectl describe certificate`, puis `kubectl get challenges` | Domaine qui ne pointe pas vers la Gateway, mauvais `<ISSUER>` |
| `ListenerSet` non accepté | `kubectl describe listenerset` | Mauvais `<PORT-HTTPS>`, ou Gateway qui n'autorise pas votre namespace |

---

## Transfert vers le projet « petites annonces »

Reprenez les mêmes briques, avec deux différences :

1. **La base doit être initialisée.** En local, Docker Compose monte `init_db.sql`. Sur Kubernetes, placez ce script dans une `ConfigMap` montée dans `/docker-entrypoint-initdb.d`.
2. **Le frontend s'exécute dans le navigateur.** `API_ENDPOINT` vaut `http://localhost:3000`, ce qui désigne le poste du visiteur, pas votre cluster. Le plus simple est de tout publier sous le même nom de domaine, avec une seule HTTPRoute :

```yaml
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /annonces
      backendRefs:
        - name: backend
          port: 3000
    - backendRefs: # tout le reste
        - name: frontend
          port: 80
```

Avec `API_ENDPOINT = ''`, le frontend appelle alors `/annonces/read` sur son propre domaine. Réfléchissez à la façon de garder une version qui fonctionne aussi en local.

---

## Nettoyage

Gardez votre déploiement : il sert dans le [guide Argo CD](../11-argocd-guide/README.md). Quand vous n'en aurez plus besoin, depuis le dossier `k8s/` :

```bash
kubectl delete -f .
kubectl delete secret mysql-secret mini-notes-tls
```

> ⚠️ `kubectl delete -f .` supprime aussi les PVC, donc **les données**.

## Bilan

- [ ] Je sais expliquer ce qui survit à la suppression d'un Pod, et pourquoi
- [ ] Je connais la storageClass à utiliser sur SKS
- [ ] Je sais pourquoi un Secret ne va pas dans Git
- [ ] Je sais dire à quoi servent Service, HTTPRoute, ListenerSet et Certificate
