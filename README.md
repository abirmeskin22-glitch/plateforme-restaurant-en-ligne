# La Bella Pizza - Site Web Restaurant

Site web moderne pour restaurant construit avec Next.js 13.4.12, React 18.2.0 et Tailwind CSS.

## Installation

1. Installer les dépendances :
```bash
npm install
```

2. Configurer les variables d'environnement :
```bash
cp .env.example .env.local
```

Puis éditez `.env.local` et configurez :
- `MONGODB_URI` : URL de connexion à votre base de données MongoDB
- `JWT_SECRET` : Clé secrète pour JWT (changez-la en production)

3. Démarrer MongoDB (si local) :
```bash
# Sur Windows avec MongoDB installé
mongod

# Ou utiliser MongoDB Atlas (cloud)
```

4. Lancer le serveur de développement :
```bash
npm run dev
```

5. Ouvrir [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## Structure du Projet

```
/
├── components/          # Composants réutilisables
│   ├── Logo.js
│   ├── Navigation.js
│   ├── HeroSlider.js
│   ├── StorySection.js
│   ├── ReviewSection.js
│   ├── Footer.js
│   └── MenuItem.js
├── pages/              # Pages Next.js
│   ├── _app.js
│   ├── index.js
│   ├── menu.js
│   ├── login.js
│   ├── signup.js
│   ├── dashboard/
│   │   ├── client.js
│   │   ├── livreur.js
│   │   └── restaurant.js
│   └── api/           # API Routes
│       ├── auth/
│       ├── orders/
│       └── menu/
├── models/            # Modèles Mongoose
│   ├── User.js
│   ├── Order.js
│   └── MenuItem.js
├── lib/               # Utilitaires
│   ├── mongodb.js
│   ├── auth.js
│   └── utils.js
├── middleware/        # Middleware
│   └── auth.js
└── styles/           # Styles globaux
    └── globals.css
```

## Technologies Utilisées

- Next.js 13.4.12
- React 18.2.0
- Tailwind CSS 3.2.0
- MongoDB avec Mongoose
- JWT pour l'authentification
- bcryptjs pour le hachage des mots de passe
- Lucide React (icônes)
- Next.js Image (optimisation d'images)

## Fonctionnalités

### Pages Publiques
- Slider hero avec rotation automatique
- Section histoire du restaurant
- Section avis clients
- Page menu avec articles
- Navigation responsive
- Footer avec informations de contact

### Authentification
- Inscription pour 3 types d'utilisateurs : Client, Livreur, Restaurant
- Connexion avec JWT
- Gestion des sessions

### Dashboard Client
- Créer des commandes
- Voir l'historique des commandes
- Annuler des commandes en attente
- Sélectionner un restaurant et des articles

### Dashboard Livreur
- Voir les commandes disponibles
- Accepter des livraisons
- Marquer les commandes comme livrées
- Suivre les commandes en cours

### Dashboard Restaurant
- Gérer le menu (CRUD complet)
- Voir les commandes
- Changer le statut des commandes (confirmée, en préparation, prête)
- Gérer la disponibilité des articles

## API Routes

### Authentification
- `POST /api/auth/signup` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Récupérer l'utilisateur connecté

### Commandes
- `GET /api/orders` - Liste des commandes (selon le rôle)
- `POST /api/orders` - Créer une commande (client uniquement)
- `GET /api/orders/[id]` - Détails d'une commande
- `PATCH /api/orders/[id]` - Mettre à jour une commande
- `DELETE /api/orders/[id]` - Supprimer une commande (client uniquement)

### Menu
- `GET /api/menu` - Liste des articles du menu
- `POST /api/menu` - Créer un article (restaurant uniquement)
- `GET /api/menu/[id]` - Détails d'un article
- `PATCH /api/menu/[id]` - Mettre à jour un article (restaurant uniquement)
- `DELETE /api/menu/[id]` - Supprimer un article (restaurant uniquement)

### Restaurants
- `GET /api/restaurants` - Liste des restaurants

## Base de Données

### Modèles

#### User
- name, email, password, role (client/livreur/restaurant)
- phone, address
- restaurantName, restaurantAddress (pour restaurant)
- vehicleType, licenseNumber (pour livreur)
- isAvailable (pour livreur)

#### Order
- clientId, restaurantId, livreurId
- items (array)
- totalAmount
- status (pending/confirmed/preparing/ready/out_for_delivery/delivered/cancelled)
- deliveryAddress, deliveryPhone
- notes

#### MenuItem
- restaurantId
- name, description, price
- image, tag, category
- isAvailable

## Configuration

Le projet utilise Tailwind CSS pour le styling et Next.js Image pour l'optimisation des images. Les images sont chargées depuis img.freepik.com (configuré dans next.config.js).

## Déploiement

1. Configurer les variables d'environnement sur votre plateforme de déploiement
2. S'assurer que MongoDB est accessible
3. Builder le projet : `npm run build`
4. Lancer en production : `npm start`

## Notes

- Assurez-vous que MongoDB est démarré avant de lancer l'application
- Changez le JWT_SECRET en production
- Configurez MongoDB Atlas pour la production
- Les mots de passe sont hachés avec bcryptjs
- L'authentification utilise JWT stocké dans localStorage et cookies
