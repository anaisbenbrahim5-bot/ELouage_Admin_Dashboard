# e-Louage : Interface web d'administration

Ce dépôt contient la partie web d'administration de e-Louage, une plateforme de gestion des stations de louage en Tunisie, réalisée en groupe dans le cadre du projet d'intégration (ISET Charguia, 2026/2027).

> Projet d'équipe. Le serveur (Spring Boot) et l'application mobile (Flutter) ont été développés par d'autres membres du groupe. Ce dépôt ne présente que l'interface d'administration. Backend : https://github.com/marambenkhemis/elouage_backend

## Le projet

Aujourd'hui, les louages fonctionnent sans réservation : les passagers cherchent un véhicule à la station et la file de départ est gérée à la main. e-Louage numérise ce fonctionnement : réservation de places avec visibilité sur leur disponibilité, file de départ construite selon l'ordre d'arrivée des louagistes, et équilibrage de l'offre entre les lignes grâce au planning hebdomadaire des louagistes.

La méthode de travail est Scrum (3 sprints).

## Fonctionnalités de l'interface d'administration

| Domaine | Description | User story |
|---|---|---|
| Lignes de transport | Ajouter, modifier et supprimer des lignes, définir le minimum de louagistes | Sprints 1 et 2 |
| Louagistes | Lister les comptes, consulter les documents déposés, valider un compte et lui attribuer des lignes autorisées | US03 / US04 |
| Comptes | Suspendre (avec un motif) ou réactiver un compte passager ou louagiste | US07 |
| Plaintes | Lister les plaintes, filtrer par statut, marquer comme lue, pastille de plaintes non lues dans le menu | US24 |

## Technologies
- Angular / TypeScript
- Communication avec l'API REST Spring Boot via `HttpClient`
- Authentification par jeton JWT (`Authorization: Bearer <token>`), ajouté automatiquement par un intercepteur HTTP
- Protection des routes par des gardes (`guards`) selon le rôle)

## Structure

```
src/app/
├── components/
│   ├── layouts/       menu latéral (sidebar)
│   └── pages/         écrans : ligne, login, louagiste, passager,
│                      plainte, planning, station
├── gards/             gardes de routes (accès réservé à l'ADMIN)
├── interceptor/       ajout du jeton JWT, gestion des erreurs 401/403
├── models/            modèles de données (ligne, ligne-request, localisation, station)
└── services/          appels à l'API (auth, compte, ligne, louagiste, plainte, station)
```

## Lancer l'application

Prérequis : TODO : version de Node.js, et le backend lancé sur le port 8081.

1. Lance le backend (voir son dépôt).
2. Vérifie l'adresse du serveur dans les services ou le fichier d'environnement (par exemple `src/environments/environment.ts`) : `http://localhost:8081`.
3. Dans le dossier du projet :

```
npm install
npm start
```
L'application est ensuite disponible sur `http://localhost:4200`.
## Authentification

1. `POST /api/auth/login` avec `{ "email": "...", "motDePasse": "..." }`.
2. Conserver le `token` renvoyé et l'envoyer dans l'en-tête `Authorization: Bearer <token>` à chaque requête.
3. Seuls les comptes de rôle `ADMIN` accèdent à l'application. Tout autre rôle est redirigé vers la page de connexion.
4. Sur une réponse `401` (jeton expiré, compte suspendu ou supprimé), supprimer le jeton et rediriger vers la connexion.
5. Sur une réponse `403`, afficher un message « accès refusé ».

## API utilisée

Toutes les routes exigent le rôle `ADMIN`. Les erreurs renvoient `{ "erreur": "message" }`.

### Louagistes et documents

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/admin/louagistes?statut=EN_ATTENTE` | Lister les louagistes (filtre : `EN_ATTENTE`, `ACTIF`, `SUSPENDU`) |
| GET | `/api/admin/louagistes/{id}/documents` | Documents déposés par un louagiste |
| GET | `/api/admin/documents/{id}/fichier` | Afficher un document (PDF, JPG ou PNG) |
| PUT | `/api/admin/louagistes/{id}/validation` | Valider un compte. Corps : `{ "ligneIds": [1, 2] }` |

La validation exige les quatre documents (CIN, PERMIS, CARTE_GRISE, AUTORISATION_TRANSPORT) et au moins une ligne.

### Suspension et réactivation (US07)

| Méthode | Route | Corps |
|---|---|---|
| PUT | `/api/admin/comptes/{id}/suspension` | `{ "motif": "Comportement abusif" }` (obligatoire, 500 caractères max) |
| PUT | `/api/admin/comptes/{id}/reactivation` | aucun |

Réponse :

```json
{ "id": 10, "nom": "anissa", "prenom": "ben brahim", "email": "aaa@gmail.com",
  "telephone": "22222", "role": "LOUAGISTE", "statut": "SUSPENDU",
  "motifSuspension": "Comportement abusif", "reservationsAnnulees": 0 }
```

Seul un passager ou un louagiste `ACTIF` peut être suspendu. Un administrateur ne peut pas l'être.

### Plaintes (US24)

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/admin/plaintes` | Toutes les plaintes (filtre optionnel `?statut=OUVERTE` ou `LUE`) |
| GET | `/api/admin/plaintes/nb-ouvertes` | `{ "ouvertes": 3 }`, pour la pastille du menu |
| GET | `/api/admin/plaintes/{id}` | Détail d'une plainte |
| PUT | `/api/admin/plaintes/{id}/lue` | Marquer comme lue (sans corps, idempotent) |

Objet plainte :

```json
{ "id": 241, "reference": "LOU-2026-0241", "type": "RETARD",
  "description": "...", "dateDepot": "2026-11-19T18:30:00",
  "statut": "OUVERTE", "dateLecture": null,
  "trajet": { "id": 17, "date": "2026-11-10", "ligne": "Tunis → Sousse", "louagiste": "Mohamed Salah" },
  "louagiste": { "id": 5, "nom": "Mohamed Salah", "matricule": "123 TUN 4567" },
  "passager": { "id": 8, "nom": "Amine Ben" } }
```

Valeurs de `type` : `RETARD`, `COMPORTEMENT`, `VEHICULE`, `SECURITE`, `AUTRE`.

### Lignes et stations

- `GET /api/lignes`, `GET /api/stations` : lecture publique
- `POST /api/lignes`, `POST /api/stations` : réservé à l'administrateur

## Écrans

| Écran | Composant | Contenu |
|---|---|---|
| Connexion | `login-component` | Écran commun, redirection selon le rôle |
| Lignes de transport | `ligne-component` | Tableau, fenêtre « Ajouter une ligne » |
| Stations | `station-component` | Liste et ajout de stations |
| Louagistes | `louagiste-component` | Tableau, documents, validation |
| Passagers | `passager-component` | Liste des passagers, suspension / réactivation |
| Plaintes | `plainte-component` | Tableau avec filtre par statut, bouton « Marquer comme lue » |
| Plannings | `planning-component` | Consultation des plannings |

## Limites connues

- Aucune route ne liste tous les comptes (passagers et louagistes ensemble) : seuls les louagistes sont listables (US05 non réalisée côté serveur).
- Pas de canal « push » : la pastille de plaintes non lues se rafraîchit en interrogeant `nb-ouvertes` toutes les 10 à 30 secondes.

## Dépannage

| Problème | Cause |
|---|---|
| `401` juste après la connexion | Préfixe `Bearer ` manquant, ou jeton expiré |
| `403` | Le compte connecté n'a pas le rôle `ADMIN` |
| Erreur CORS | Le serveur doit autoriser l'origine du front |
| Un document ne s'affiche pas | Envoyer le jeton avec la requête (récupérer le fichier en blob, pas un simple `<img src>`) |

## Équipe

Eya Benali , Arwa Barnat, Anissa Ben Brahim, Maram Ben Khemis.
