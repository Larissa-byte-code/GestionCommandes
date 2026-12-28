
GestionCommandes API — Gestion des Commandes, Produits & Clients

API RESTful développée avec ASP.NET Core (.NET 10) et Entity Framework Core permettant de gérer un catalogue de produits, les clients et le cycle complet des commandes avec leurs lignes de commande et le suivi des stocks.

 Fonctionnalités Principales

• Gestion des Produits : CRUD complet, recherche multicritère (référence, libellé), tri dynamique et pagination côté serveur (GetPagedAsync).
• Gestion des Clients : Création, consultation, mise à jour et historique des commandes par client.
• Gestion des Commandes & Lignes de commande : Création transactionnelle d'une commande avec calcul automatique des montants totaux, vérification des stocks disponibles et mise à jour des quantités.
• Intégrité des Données : Transactions SQL explicites pour garantir la cohérence entre la création des lignes de commande et la décrémentation du stock.

 Stack Technique

• Langage & Framework : C# / ASP.NET Core Web API (.NET 10)
• ORM & Base de données : Entity Framework Core & Microsoft SQL Server
• Optimisation & Qualité : .AsNoTracking() en lecture, projections DTOs (records), indexation SQL Server et gestion centralisée des erreurs
• Tests & Documentation : Fichiers .http (REST Client) & Swagger / OpenAPI
