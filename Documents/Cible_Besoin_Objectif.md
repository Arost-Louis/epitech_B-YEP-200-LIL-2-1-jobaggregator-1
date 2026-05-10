# Document Produit : Cibles, Besoins et Objectifs

## 1. Définition des Cibles (Personas)

Pour que la plateforme réponde à des problèmes réels, nous avons identifié trois profils types représentant nos cibles principales (les candidats). La plateforme étant un agrégateur, elle s'adresse exclusivement aux chercheurs d'emploi.

* **Cible Candidat 1 : Le profil en reconversion / Junior (Joseph)**
    * **Profil** : Homme de 34 ans, ancien professionnel du marketing reconverti dans le développement backend après un bootcamp.
    * **Situation** : En veille active, autodidacte passionné, marié et père d'un enfant résidant dans une grande métropole.
* **Cible Candidat 2 : Le profil avec des besoins spécifiques d'inclusivité (Hector)**
    * **Profil** : Jeune homme de 23 ans, récemment diplômé en informatique (Bac+5) et actuellement au chômage.
    * **Situation** : Déterminé et compétiteur, il est en situation de handicap et nécessite un environnement et des outils de travail adaptés, comme un clavier à une main.
* **Cible Candidat 3 : Le profil expérimenté exigeant (Sarah)**
    * **Profil** : Femme de 30 ans, développeuse Fullstack avec 5 ans d'expérience. 
    * **Situation** : Déjà en poste mais en "veille passive". Elle ne cherche pas à tout prix mais souhaite rester informée des opportunités très spécifiques (100% télétravail, salaire attractif, stack technique moderne).

---

## 2. Besoins et Frustrations (Pain points)

L'analyse des cibles révèle des frustrations majeures lors de la recherche d'emploi sur le marché IT actuel que notre agrégateur doit résoudre.

* **Besoins liés à l'expérience et l'accompagnement (Joseph) :**
    * Trouver des entreprises qui recrutent sans préjugés et sont capables de donner une chance à une première expérience tech.
    * Identifier rapidement les offres proposant un programme de mentorat pour contrer le syndrome de l'imposteur.
* **Besoins liés à l'inclusivité et l'accessibilité (Hector) :**
    * Accéder à une transparence claire sur les politiques d'inclusivité des entreprises (ex: aménagement de poste) directement depuis les offres.
    * Naviguer sur une plateforme fluide et accessible avec ses outils adaptés.
* **Besoins liés à l'efficacité et au ciblage (Sarah) :**
    * Frustration face à la perte de temps sur les plateformes classiques avec des offres mal formatées, sans salaire affiché, ou avec une stack technique floue.
    * Besoin d'outils de filtres avancés pour ne voir que les offres qui correspondent à ses critères stricts (ex: full remote, fourchette salariale précise).

---

## 3. Objectifs du Projet

En croisant les besoins des utilisateurs et les contraintes techniques du produit, voici les objectifs principaux de la plateforme :

* **Objectif Principal** : Concevoir et déployer une plateforme complète d'agrégation d'offres d'emploi IT qui collecte, standardise la donnée et aide les candidats à prendre de meilleures décisions avant d'être redirigés vers la source originale pour postuler.
* **Objectifs Fonctionnels & Produit** :
    * **Standardisation et Centralisation** : Utiliser l'API WeLoveDevs comme source principale pour collecter les offres et normaliser les données (titre, entreprise, lieu, type de contrat, salaire) afin d'offrir une lecture claire et unifiée aux candidats.
    * **Traitement de la donnée (Data Feature)** : Implémenter des fonctionnalités de filtrage avancé, de tri et de comparaison (ex: analyse de la répartition des salaires, filtres sur le télétravail ou le mentorat) pour répondre aux recherches pointues de profils comme Sarah ou Joseph.
    * **Intelligence Artificielle (AI Feature)** : Intégrer une fonctionnalité d'IA légère pour faciliter l'exploration, par exemple : extraction automatique de mots-clés (stack technique, avantages, politique handicap) ou détection de doublons entre différentes sources d'offres.
    * **Expérience Utilisateur et Redirection** : Fournir un tableau de bord candidat intuitif permettant de sauvegarder des recherches ou des offres pertinentes, avec un système de redirection fluide et transparent vers le site d'origine (WeLoveDevs ou autres) pour l'acte de candidature.
    * **Accessibilité stricte** : Garantir une accessibilité exemplaire de l'interface (norme WCAG 2.1 Level AA) sur les flux principaux (recherche, détails de l'offre), une nécessité absolue pour inclure les candidats en situation de handicap comme Hector.