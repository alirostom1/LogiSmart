# Docker Setup

## Services

- **app** : API Spring Boot (port 8080)
- **postgres** : Base de données PostgreSQL (port 5432)
- **redis** : Cache Redis (port 6379)
- **frontend** : Application Angular avec Nginx (port 4200)

## Utilisation

### Démarrer tous les services
```bash
cd api
docker-compose up -d
```

### Arrêter tous les services
```bash
cd api
docker-compose down
```

### Rebuild le frontend
```bash
cd api
docker-compose build frontend
docker-compose up -d frontend
```

### Voir les logs
```bash
cd api
docker-compose logs -f frontend
```

## Accès

- **Frontend** : http://localhost:4200
- **API** : http://localhost:8080
- **PostgreSQL** : localhost:5432
- **Redis** : localhost:6379

## Configuration

Le frontend utilise un proxy Nginx pour rediriger les requêtes `/api/*` vers le backend. L'URL de l'API est détectée automatiquement :
- En développement (port 4200) : `http://localhost:8080/api/v3/`
- En production/Docker : `/api/v3/` (proxied via Nginx)

