# GeoAssist — Interventions techniques de proximité

## 1. Présentation

GeoAssist est une application web de gestion des interventions techniques géolocalisées. Les clients signalent des problèmes sur leurs sites et les techniciens recherchent et prennent en charge les interventions proches de leur position.

## 2. Fonctionnalités

### Espace client

- Authentification et consultation des secteurs.
- Création, modification et localisation des sites sur une carte.
- Signalement, consultation et filtrage des interventions.
- Suivi des statuts, historique et ajout de notes.
- Statistiques par secteur.

### Espace technicien

- Authentification et gestion de la disponibilité.
- Enregistrement manuel ou automatique de la position.
- Recherche des cinq interventions les plus proches dans un rayon donné.
- Prise en charge et suivi des missions.
- Modification des statuts, consultation de l'historique et ajout de notes.

## 3. Technologies

| Partie | Technologies |
|---|---|
| Frontend | React, Vite, React Router, Axios, Leaflet, React Leaflet, CSS |
| Backend | Node.js, Express, Mongoose, Joi, JWT, bcryptjs |
| Base de données | MongoDB 8 |
| Documentation et tests | Swagger, Vitest |
| Environnement | Docker, Docker Compose, Git, GitHub |

## 4. Architecture

```text
GeoAssist/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── seed/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
├── docker-compose.yml
└── README.md
```

Le backend utilise une architecture en couches :

- Routes : définition des endpoints.
- Middlewares : authentification, autorisation et validation.
- Controllers : gestion des requêtes et réponses HTTP.
- Services : logique métier.
- Repositories : accès aux données.
- Models : schémas Mongoose.
- Validators : validation Joi.

```text
Frontend → Routes → Middlewares → Controllers → Services → Repositories → MongoDB
```

## 5. Installation et lancement

### Prérequis

Node.js, npm, Git, Docker et Docker Compose.

### Backend et MongoDB

Depuis la racine du projet, créer le fichier de configuration s'il n'existe pas :

```bash
cp backend/.env.example backend/.env
```

Configuration de développement :

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27018/geoassist
JWT_SECRET=replace_with_your_secret
JWT_EXPIRES_IN=24h
```

Remplacer `JWT_SECRET` par une valeur secrète personnelle. Ne jamais publier le fichier `.env`.

```bash
docker compose up -d --build
```

MongoDB est accessible sur le port local 27018. Dans le réseau Docker, Compose remplace `MONGO_URI` par `mongodb://mongodb:27017/geoassist`. Le backend utilise le port 5000.

### Initialisation des données

**Attention : le Seed supprime les données existantes avant de remplir la base. À utiliser uniquement sur une base de développement prévue à cet effet.**

```bash
docker compose exec backend npm run seed
```

Le jeu initial comprend 2 clients, 2 techniciens, 3 secteurs, 6 sites et 10 interventions.

### Frontend

Créer `frontend/.env` :

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
cd frontend
npm install
npm run dev
```

| Service | Adresse |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| Swagger | http://localhost:5000/api-docs |

## 6. Comptes de test

| Rôle | Email | Mot de passe |
|---|---|---|
| Client | client1@test.com | 123456 |
| Client | client2@test.com | 123456 |
| Technicien | tech1@test.com | 123456 |
| Technicien | tech2@test.com | 123456 |

Ces comptes sont réservés au développement.

## 7. Modèles de données

| Modèle | Principaux champs |
|---|---|
| User | name, email, password, role, isAvailable, location, locationUpdatedAt |
| Secteur | code, label, isActive |
| Site | name, address, clientId, sectorId, location |
| Intervention | title, description, clientId, siteId, sectorId, technicianId, location, status, history, notes, createdAt, closedAt |

### Relations

- Un client possède plusieurs sites et peut signaler plusieurs interventions.
- Un secteur contient plusieurs sites et interventions.
- Un site peut avoir plusieurs interventions.
- Une intervention peut être affectée à un technicien.
- Une intervention contient des notes et un historique des statuts.

## 8. Règles métier

### Sites

Le client accède uniquement à ses propres sites. Le secteur doit être actif lors de la création d'un site ou d'un signalement. Après le premier signalement, le secteur et la localisation du site sont figés. Le nom et l'adresse restent modifiables.

### Prise en charge

Le technicien doit être disponible, géolocalisé, sans mission active et dans le rayon autorisé. La mise à jour atomique empêche deux techniciens de prendre la même intervention. Un index unique partiel protège contre plusieurs missions actives pour un même technicien.

### Cycle de vie

```text
a_prendre_en_charge → affectee → en_cours → terminee
```

Seul le technicien affecté peut modifier le statut. Chaque transition est enregistrée dans l'historique. Une intervention terminée ne peut pas être rouverte. La clôture libère le technicien ; le changement de disponibilité n'interrompt pas une mission active.

### Notes

Le client auteur et le technicien affecté peuvent ajouter des notes de 1 à 1000 caractères avant la clôture. L'auteur et la date sont renseignés côté serveur. Les notes et l'historique restent consultables après la clôture.

## 9. Géolocalisation et GeoJSON

```json
{
  "type": "Point",
  "coordinates": [-7.5918, 33.5751]
}
```

Les coordonnées sont stockées dans l'ordre `[longitude, latitude]`. La longitude est comprise entre -180 et 180 et la latitude entre -90 et 90.

Leaflet permet d'afficher les cartes. La position du technicien peut être obtenue via la géolocalisation du navigateur ou sélectionnée manuellement sur la carte.

## 10. Index MongoDB

L'index `2dsphere` sur la localisation des interventions permet les recherches géographiques :

```javascript
interventionSchema.index({ location: "2dsphere" })
```

Un index unique partiel sur `technicianId` protège contre plusieurs interventions actives (statuts `affectee` et `en_cours`) pour un même technicien.

## 11. Agrégations MongoDB

### Recherche des interventions proches

`$geoNear` est la première étape du pipeline. La recherche utilise la position du technicien, un rayon de 0,1 à 50 km converti en mètres, et filtre les interventions disponibles. Les distances sont converties en kilomètres. Les résultats sont triés par proximité et limités à cinq.

```text
$geoNear → $limit → $lookup → $unwind → $project
```

### Statistiques par secteur

L'agrégation filtre les interventions du client par période de création, puis les regroupe par secteur. Elle retourne le total, le nombre d'interventions terminées et le délai moyen de résolution en minutes.

```text
(closedAt - createdAt) / 60000
```

Seules les interventions terminées participent à la moyenne. Si aucune n'est terminée, la moyenne vaut `null`. Les secteurs inactifs ayant des interventions existantes restent inclus.

```text
$match → $group → $lookup → $unwind → $project → $sort
```

## 12. Documentation API

Les routes protégées nécessitent l'en-tête `Authorization: Bearer <token>`.

| Méthode | Endpoint | Paramètres ou données |
|---|---|---|
| POST | `/api/auth/login` | email, password |
| GET | `/api/auth/me` | — |
| GET | `/api/secteurs` | active (facultatif) |
| GET | `/api/sites` | — |
| POST | `/api/sites` | name, address, sectorId, location |
| PATCH | `/api/sites/:id` | name, address, sectorId, location (champs modifiables) |
| GET | `/api/interventions` | status, sectorId (facultatifs) |
| POST | `/api/interventions` | title, description, siteId |
| GET | `/api/interventions/proches` | rayon (km) |
| GET | `/api/interventions/:id` | — |
| PATCH | `/api/interventions/:id/prise-en-charge` | rayon (km) |
| PATCH | `/api/interventions/:id/statut` | status |
| POST | `/api/interventions/:id/notes` | text |
| PATCH | `/api/techniciens/me/position` | location |
| PATCH | `/api/techniciens/me/disponibilite` | isAvailable |
| GET | `/api/statistiques/secteurs` | dateDebut, dateFin (facultatives, ensemble) |

Documentation interactive : http://localhost:5000/api-docs

## 13. Sécurité

- Hachage des mots de passe avec bcrypt et authentification JWT.
- Autorisations selon les rôles et vérification de l'appartenance des ressources.
- Validation Joi et gestion centralisée des erreurs.
- Protection contre les prises en charge concurrentes.
- Port MongoDB publié uniquement sur l'interface locale.
- Variables sensibles conservées dans `.env` et exclues du dépôt.

## 14. Tests unitaires

```bash
docker compose exec backend npm test
```

Dernier résultat communiqué :

| Fichier | Tests réussis |
|---|---:|
| site.test.js | 5/5 |
| intervention.test.js | 7/7 |
| technicien.test.js | 4/4 |
| **Total** | **16/16** |

Les tests couvrent notamment les sites, l'éligibilité des techniciens, la prise en charge valide, les transitions de statut et les notes.

## 15. Compilation du frontend

```bash
cd frontend
npm run build
```

Le résultat est généré dans `dist/`. Le dernier build communiqué a réussi, avec un avertissement non bloquant concernant la taille du bundle JavaScript.

## 16. Commandes Docker utiles

```bash
docker compose up -d
docker compose ps
docker compose logs -f backend
docker compose restart backend
docker compose down
```

## 17. Limites connues

La vérification du verrouillage d'un site et sa modification sont deux opérations distinctes. Une création d'intervention simultanée peut entraîner une incohérence.

Les tests unitaires utilisent des mocks et ne remplacent pas les tests fonctionnels sur une base MongoDB réelle.

## 18. Auteur

Projet réalisé dans le cadre de la formation YouCode.