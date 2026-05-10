# Architecture Decision Records (ADR) - Job Aggregator

Ce document retrace les choix techniques et architecturaux majeurs du projet. Chaque décision est documentée pour expliquer le contexte, la solution retenue, les compromis acceptés et les preuves de validité.

---

## ADR 1 : Choix du Framework Frontend
**Domaine :** Architecture Client / UI

* **Pourquoi (Why) :** La plateforme nécessite un tableau de bord candidat très interactif, avec des filtres complexes (salaires, technologies, télétravail) qui doivent s'appliquer instantanément sans recharger la page pour garantir une UX fluide. L'interface doit aussi être hautement scalable pour supporter des milliers d'utilisateurs simultanés.
* **Comment (How) :** Utilisation de **React.js** (associé à Vite.js pour la rapidité de build).
* **Compromis (Trade-off) :** React en tant que SPA (Single Page Application) peut présenter des défis pour le référencement naturel (SEO) par rapport à un rendu côté serveur traditionnel. Cependant, comme notre valeur ajoutée se situe post-connexion (dans le tableau de bord de recherche), l'UX prime sur le SEO des pages internes.
* **Preuves (Evidence) :** L'architecture en composants de React permet une grande réutilisabilité du code (ex: les "cartes" d'offres d'emploi). Cela accélère le développement et facilite l'intégration de la norme d'accessibilité (WCAG 2.1 AA) de manière centralisée.

---

## ADR 2 : Choix du Langage pour le Backend et l'IA
**Domaine :** Architecture Serveur / Intelligence Artificielle

* **Pourquoi (Why) :** Nous devons intégrer notre fonctionnalité d'IA "Smart Audit" (analyse de CV et suggestions de mise en page) qui nécessite de manipuler des règles logiques et des bibliothèques d'analyse de données légères, tout en développant une API robuste.
* **Comment (How) :** Utilisation de **Python** (via le framework FastAPI ou Flask).
* **Compromis (Trade-off) :** Python est nativement moins rapide à l'exécution pure que des langages compilés comme Go ou Rust. Néanmoins, l'écosystème Python est le standard absolu pour le traitement de données et l'intégration de modèles d'IA (NLP, Scikit-learn).
* **Preuves (Evidence) :** Python nous permet de charger notre modèle d'IA "frugal" (< 500 Mo) directement en mémoire. FastAPI permet de gérer les requêtes de manière asynchrone, compensant largement les limites de vitesse du langage et garantissant des temps de réponse sous la seconde.

---

## ADR 3 : Système de Gestion de Base de Données
**Domaine :** Data / Stockage

* **Pourquoi (Why) :** La plateforme gère des données utilisateurs sensibles (comptes, mots de passe hashés), des statuts d'abonnement (Freemium vs Premium) et des relations strictes (un utilisateur possède X préférences de filtres et Y offres sauvegardées). Il nous faut une intégrité transactionnelle forte pour être conforme au RGPD.
* **Comment (How) :** Utilisation d'une base de données relationnelle **SQL** (PostgreSQL).
* **Compromis (Trade-off) :** Une base SQL a un schéma rigide, ce qui rend les itérations de structure de données un peu plus lourdes qu'avec une base NoSQL (type MongoDB). En contrepartie, elle empêche l'insertion de données incohérentes ou orphelines.
* **Preuves (Evidence) :** Les requêtes complexes avec jointures (ex: "Trouver tous les utilisateurs Premium qui cherchent du React en télétravail pour leur envoyer une alerte") sont exécutées de manière ultra-optimisée par le moteur SQL, ce qui est vital pour notre modèle économique basé sur l'engagement.

---

## ADR 4 : Intégration et Stratégie de Cache pour l'API WeLoveDevs
**Domaine :** Intégration Externe / Éco-responsabilité

* **Pourquoi (Why) :** Nous dépendons de l'API WeLoveDevs pour obtenir les offres. Faire une requête directe à leur API à chaque fois qu'un de nos utilisateurs clique sur "Rechercher" épuiserait nos quotas, ralentirait l'application et alourdirait notre bilan carbone numérique.
* **Comment (How) :** Mise en place d'un système de **Job asynchrone (Cron) couplé à un Cache (Redis ou table SQL temporaire)**. Le serveur récupère et standardise les offres WeLoveDevs toutes les X heures en arrière-plan, et nos utilisateurs interrogent notre propre base mise en cache.
* **Compromis (Trade-off) :** Les données affichées aux candidats peuvent avoir quelques heures de décalage avec le site d'origine. C'est un compromis acceptable dans le domaine du recrutement où une offre reste généralement en ligne plusieurs jours/semaines.
* **Preuves (Evidence) :** Cette architecture réduit de 95% les appels sortants vers WeLoveDevs, garantissant la résilience de notre application (si WeLoveDevs est hors-ligne 10 minutes, notre site fonctionne toujours) et respectant notre charte de sobriété numérique.

---

## ADR 5 : Déploiement et Intégration Continue (CI/CD)
**Domaine :** DevOps / Qualité du Code

* **Pourquoi (Why) :** Pour travailler efficacement en équipe et éviter le fameux "ça marche sur ma machine mais pas en production", il est impératif d'automatiser les tests et le déploiement.
* **Comment (How) :** Utilisation de **GitHub Actions** pour l'intégration continue et de **Docker** pour la conteneurisation des environnements (Front, Back Python, DB SQL).
* **Compromis (Trade-off) :** La configuration initiale des Dockerfiles et des pipelines YAML prend du temps au début du projet et demande une courbe d'apprentissage à l'équipe.
* **Preuves (Evidence) :** Le code ne peut être mergé sur la branche principale que si le pipeline (Linting, Tests de sécurité, Build Docker) réussit. Cela garantit une stabilité totale de la plateforme lors des démonstrations en direct (exigence du projet).