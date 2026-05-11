# Analyse d'Impact Éthique ( Ethical Impact )

## 1. Intelligence Artificielle et Transparence

* **Risques de biais et "Boîte Noire" :**
    Notre plateforme intègre une IA pour faciliter l'exploration des offres (extraction de mots-clés, résumé de l'offre). Le risque principal est que cet algorithme développe ou reproduise des biais (ex: occulter certaines offres pour des profils atypiques) ou que l'utilisateur prenne les suggestions de l'IA pour des vérités absolues.
* **Mesures mises en place :**
    * Utilisation d'un modèle d'IA léger (moins de 1 Go) : ses critères d'analyse se basent uniquement sur le champ lexical de l'offre (technologies, localisation) et non sur le profilage prédictif de l'utilisateur.
    * Messages d'avertissement clairs indiquant que les résumés sont générés par une IA et peuvent omettre certains détails de l'offre originale.
    * Redirection systématique vers l'offre source (WeLoveDevs) pour la lecture complète et la candidature.

---

## 2. Risques potentiels et Impacts sur les Utilisateurs

* **Risque 1 : Désinformation par des données obsolètes ou inexactes**
    * *Le risque :* Étant un agrégateur alimenté par l'API WeLoveDevs, il est possible d'afficher des offres d'emploi déjà pourvues ou dont les conditions ont changé à la source sans que notre base ne soit encore synchronisée.
    * *L'impact :* Un candidat (comme notre persona Joseph) pourrait investir du temps et de l'énergie émotionnelle à préparer une candidature pour un poste indisponible. Cela génère de la frustration, un sentiment d'échec infondé et une perte de confiance envers l'outil, ralentissant sa dynamique de recherche.

* **Risque 2 : Dépendance excessive aux résumés générés par l'IA**
    * *Le risque :* L'utilisateur pourrait prendre l'habitude de ne lire que le résumé simplifié généré par notre IA pour gagner du temps, ignorant le texte original plus dense.
    * *L'impact :* Le candidat pourrait manquer des détails critiques (ex: condition stricte sur les horaires, ou absence d'aménagement pour handicap). Cela l'amènerait à postuler à des offres inadaptées, lui faisant perdre son temps en entretien et décrédibilisant son profil auprès des recruteurs.

* **Risque 3 : Biais de discrimination indirecte par les filtres algorithmiques**
    * *Le risque :* Si nos algorithmes de tri s'appuient trop sur des parcours "standards", ils pourraient masquer les offres les plus pertinentes pour des profils en reconversion ou autodidactes.
    * *L'impact :* Les candidats atypiques verraient leurs opportunités réduites de manière invisible. Ils se retrouveraient enfermés dans une "bulle de filtres", limitant leur évolution de carrière et perpétuant les inégalités structurelles du marché du travail IT.

---

## 3. Mesures de prévention et de Mitigation (Atténuation)

Pour contrer ces impacts, nous appliquons les mesures suivantes :
* **Transparence des sources et Horodatage :** Chaque offre affiche clairement sa source d'origine et la date de sa dernière synchronisation, avertissant l'utilisateur de la fraîcheur de la donnée.
* **Disclaimer IA :** Un bandeau permanent dans l'interface rappelle : *"Ce résumé a été généré par une IA pour faciliter votre lecture. Veuillez consulter l'offre originale avant toute candidature."*
* **Neutralité algorithmique :** Nos filtres et algorithmes de tri sont basés sur des requêtes explicites de l'utilisateur (salaire, technologies, télétravail) et non sur des suggestions opaques basées sur son comportement passé.

---

## 4. Protection des données et Vie Privée (RGPD)

* **Données collectées et Traitement :**
    * Nous appliquons le principe de minimisation. Seules les données strictement nécessaires sont collectées : adresse email (authentification) et préférences de filtres (personnalisation du tableau de bord).
    * **Anonymat total :** Aucune donnée personnelle sensible ou démographique (nom, genre, origine, âge, photo) n'est requise, collectée ni stockée. 
* **Sécurité :**
    * Les mots de passe sont hachés et les secrets de connexion sont protégés par des variables d'environnement, conformément au cahier des charges technique.
* **Droits des utilisateurs :**
    * Un bouton "Supprimer mon compte" dans le tableau de bord permet l'effacement instantané et définitif de toutes les données liées à l'utilisateur (Droit à l'oubli).

---

## 5. Engagement éthique et Sobriété

* **Accessibilité (WCAG 2.1 AA) :** L'interface est conçue pour être utilisable par tous, incluant les candidats en situation de handicap (navigation clavier, contrastes), garantissant une inclusion réelle.
* **Sobriété numérique :** En limitant les requêtes API (système de cache) et en utilisant un modèle IA de petite taille exécutable avec peu de ressources, nous minimisons l'impact énergétique de la plateforme.