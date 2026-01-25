# Guide de Tests

## Tests Unitaires (Jasmine/Karma)

### Lancer les tests unitaires
```bash
npm run test:unit
```

### Tests créés
- `login.component.spec.ts` - Tests pour le composant de connexion
- `delivery-list.component.spec.ts` - Tests pour la liste des livraisons

### Exemples de tests
- Validation du formulaire
- Appels de service
- Gestion des erreurs
- Navigation

## Tests E2E (Cypress + Cucumber)

### Prérequis
1. Démarrer l'application : `npm start`
2. L'API backend doit être accessible sur `http://localhost:8080`

### Lancer les tests E2E
```bash
# Mode interactif (ouvre Cypress UI)
npm run test:e2e:open

# Mode headless (ligne de commande)
npm run test:e2e
```

### Scénarios Cucumber
- `login.feature` - Tests de connexion
- `deliveries.feature` - Tests de la liste des livraisons

### Structure
```
cypress/
├── e2e/
│   ├── login.feature          # Scénarios Gherkin
│   ├── login.steps.ts         # Implémentation des steps
│   ├── deliveries.feature
│   └── deliveries.steps.ts
└── support/
    ├── e2e.ts
    └── commands.ts            # Commandes personnalisées
```

### Commandes personnalisées
- `cy.login(email, password)` - Connexion rapide

