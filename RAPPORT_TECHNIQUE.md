# Rapport Technique - Aurora Events

## Application de Billetterie Événementielle

---

## 1. Présentation du Projet

**Aurora Events** est une application web full-stack de billetterie événementielle permettant aux utilisateurs d'acheter des billets pour des événements et aux administrateurs de gérer les événements et les catégories de billets.

### Fonctionnalités Principales

| Fonction | Description |
|----------|-------------|
| Authentification | Inscription/connexion avec JWT |
| Gestion des événements | CRUD complet (Admin) |
| Catégories de billets | Prix, quantités, disponibilité |
| Achat de billets | Limite de 4 billets par catégorie |
| Génération QR Code | Code unique par billet |
| Tableau de bord | Statistiques utilisateur et admin |

---

## 2. Architecture Technique

### Stack Technologique

| Couche | Technologie |
|--------|-------------|
| **Backend** | Spring Boot 3.2, Java 17+ |
| **Frontend** | React 18, Vite |
| **Base de données** | H2 (fichier persistant) |
| **Sécurité** | Spring Security, JWT |
| **QR Code** | ZXing Library |
| **Style** | CSS vanilla (thème sombre) |

### Diagramme d'Architecture

```mermaid
graph TB
    subgraph Frontend["Frontend (React + Vite)"]
        UI["Interface Utilisateur"]
        API["API Client"]
        CTX["AuthContext"]
    end

    subgraph Backend["Backend (Spring Boot)"]
        SEC["Security Layer"]
        CTRL["Controllers"]
        SVC["Services"]
        REPO["Repositories"]
    end

    subgraph DB["Base de Données"]
        H2["H2 File DB"]
    end

    UI --> API
    API --> CTX
    API -->|HTTP/JSON| SEC
    SEC -->|JWT| CTRL
    CTRL --> SVC
    SVC --> REPO
    REPO --> H2
```

---

## 3. Backend - Spring Boot

### Structure des Packages

```
com.aurora.events/
├── config/          # Configuration Spring Security
├── controller/      # Endpoints REST
├── dto/             # Objets de transfert (Request/Response)
├── entity/          # Entités JPA
├── exception/       # Gestion des erreurs
├── repository/      # Accès données (Spring Data JPA)
├── security/        # JWT Utils, Filtres
└── service/         # Logique métier
```

### Entités et Relations

```mermaid
erDiagram
    USER ||--o{ PURCHASE : effectue
    PURCHASE ||--|{ TICKET : contient
    EVENT ||--|{ TICKET_CATEGORY : possède
    TICKET_CATEGORY ||--o{ TICKET : génère

    USER {
        Long id PK
        String email UK
        String password
        String firstName
        String lastName
        Role role
    }

    EVENT {
        Long id PK
        String name
        String venue
        LocalDateTime eventDate
        Boolean active
    }

    TICKET_CATEGORY {
        Long id PK
        Long eventId FK
        String name
        BigDecimal price
        Integer totalQuantity
        Integer availableQuantity
    }

    TICKET {
        Long id PK
        Long categoryId FK
        Long purchaseId FK
        String qrCode UK
        Boolean used
    }
```

### Endpoints API

| Méthode | Endpoint | Accès | Description |
|---------|----------|-------|-------------|
| POST | `/api/auth/register` | Public | Inscription |
| POST | `/api/auth/login` | Public | Connexion |
| GET | `/api/events` | Public | Liste événements |
| GET | `/api/events/{id}` | Public | Détails événement |
| POST | `/api/admin/events` | Admin | Créer événement |
| POST | `/api/admin/events/{id}/categories` | Admin | Ajouter catégorie |
| POST | `/api/purchases` | User | Acheter billets |
| GET | `/api/user/tickets` | User | Mes billets |

### Sécurité JWT

Le flux d'authentification :

1. L'utilisateur envoie ses identifiants à `/api/auth/login`
2. Le serveur valide et génère un token JWT (validité : 24h)
3. Le client stocke le token dans `localStorage`
4. Chaque requête inclut le header `Authorization: Bearer <token>`
5. `JwtAuthenticationFilter` valide le token à chaque requête

---

## 4. Frontend - React

### Structure des Fichiers

```
frontend/src/
├── api/
│   └── client.js        # Client HTTP avec gestion JWT
├── context/
│   └── AuthContext.jsx  # État d'authentification global
├── components/
│   ├── Navbar.jsx       # Navigation
│   ├── EventCard.jsx    # Carte événement
│   ├── TicketCard.jsx   # Carte billet avec QR
│   └── ProtectedRoute.jsx
└── pages/
    ├── Home.jsx         # Accueil
    ├── Events.jsx       # Liste événements
    ├── EventDetails.jsx # Détails + achat
    ├── Login.jsx        # Connexion
    ├── Register.jsx     # Inscription
    ├── Dashboard.jsx    # Tableau de bord
    ├── MyTickets.jsx    # Mes billets
    └── admin/
        ├── AdminDashboard.jsx
        ├── AdminTickets.jsx
        └── AdminCategories.jsx
```

### Communication Frontend-Backend

Le fichier `client.js` centralise toutes les requêtes :

```javascript
// Exemple simplifié
class ApiClient {
  async request(endpoint, options) {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:8080/api${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      ...options
    });
    return response.json();
  }
}
```

### Design System (CSS)

Thème sombre avec effets glassmorphism :

| Variable | Valeur | Usage |
|----------|--------|-------|
| `--primary` | `#8b5cf6` | Boutons, accents |
| `--bg-dark` | `#0f0f1a` | Arrière-plan |
| `--bg-card` | `rgba(255,255,255,0.03)` | Cartes |
| `--radius-lg` | `20px` | Coins arrondis |

---

## 5. Base de Données

### Configuration H2

```yaml
datasource:
  url: jdbc:h2:file:./data/auroradb;DB_CLOSE_DELAY=-1
  username: sa
  password: password
```

- **Mode fichier** : Données persistantes dans `./data/auroradb.mv.db`
- **Console H2** : Accessible à `/h2-console`
- **DDL Auto** : `update` (création/modification automatique des tables)

### Initialisation

Au démarrage, `DataInitializer` crée un utilisateur admin si absent :
- Email : `admin@aurora.com`
- Mot de passe : `admin123`

---

## 6. Instructions d'Exécution

### Prérequis

- Java 17+
- Node.js 18+

### Démarrage

```bash
# Terminal 1 - Backend
cd aurora-events
./mvnw spring-boot:run

# Terminal 2 - Frontend
cd aurora-events/frontend
npm install  # (première fois)
npm run dev
```

### URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8080/api |
| H2 Console | http://localhost:8080/h2-console |

---

## 7. Conclusion

Aurora Events démontre une architecture moderne full-stack avec :

- **Séparation claire** entre frontend et backend
- **Sécurité robuste** via JWT et Spring Security
- **Design responsive** avec thème sombre professionnel
- **API RESTful** complète et documentée
- **Gestion des rôles** (USER/ADMIN)

### Améliorations Futures

1. Migration vers PostgreSQL pour la production
2. Ajout de tests unitaires et d'intégration
3. Déploiement cloud (Docker, Kubernetes)
4. Système de paiement (Stripe)
5. Notifications par email
