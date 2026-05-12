# Business Plan : Job Aggregator IT - Modèle "Smart Audit"

## 1. Vision et Proposition de Valeur

Notre plateforme se positionne comme l'agrégateur de référence pour lemonde de l'IT, en mettant l'accent sur la transparence, l'inclusivité et l'aide à la décision. Contrairement aux jobboards classiques, nous centralisons les meilleures offres (via WeLoveDevs) et offrons des outils de productivité assisté parl'IA pour maximiser les chances de succès des candidats.

### Valeur ajoutée :
- **Pour tous** : Centralisation, filtres avancés et accessibilité.
- **Pour les Premium** : Gain de temps massif et augmentation des chances de décrocher un entretien grâce à l'aide à la confection de documents de candidature ultra-personnalisés.

---

## 2. Stratégie Commerciale (Modèle Freemium Optimisé)

### Offre FREEMIUM (Gratuit) - Modèle de Volume
- **Accès complet** : Consultation des offres agrégées (WeLoveDevs).
- **Engagement élevé** : En période de recherche, un utilisateur consulte en moyenne 15 à 20 pages par session (recherche, filtres, détails des offres, redirection).
- **Monétisation** : Publicité display ciblée sur le secteur de la tech. 

### Offre PREMIUM (9,90€ / mois) - Modèle de Valeur
- **Zéro Publicité** : Navigation fluide et sans distraction.
- **Assistant IA "Smart Audit"** : 
    - Diagnostic du design du CV (lisibilité, structure).
    - Suggestions de mise en page adaptées au profil (ex: mettre les projets en avant pour un junior, ou l'expérience pour un senior).
    - Conseils de contenu pour la lettre de motivation (points clés à aborder selon l'entreprise ciblée).
- **Coût d'exécution minime** : L'IA ne générant pas de texte (pas de LLM lourd type GPT-4), elle fonctionne sur des modèles légers d'analyse de données, réduisant drastiquement les coûts serveurs.

---

## 3. Simulation des Revenus et Coûts (Mensuel)

Hypothèse de base : **10 000 Utilisateurs Actifs Mensuels (MAU)**.

### A. Revenus Estimés
| Source | Détails | Revenu Estimé |
| :--- | :--- | :--- |
| **Publicité (Freemium)** | 9 800 users (98%) - CPM 15€* (15 pages/user) | **2 205,00 €** |
| **Abonnements (Premium)** | 200 users (2% conv.) - 9,90€ TTC | **1 980,00 €** |
| **TOTAL REVENUS** | | **4 185,00 €** |

### B. Coûts Opérationnels
| Poste de dépense | Détails | Coût Estimé |
| :--- | :--- | :--- |
| **Serveur Web & DB** | Hébergement écoresponsable (Instance VPS) | **45,00 €** |
| **Infrastructure IA** | Modèle léger (Audit/Rules engine) | **30,00 €** |
| **Maintenance & API** | Support et frais de fonctionnement | **100,00 €** |
| **Marketing / SEO** | Acquisition organique et réseaux | **400,00 €** |
| **TOTAL COÛTS** | | **575,00 €** |

### C. Analyse de Rentabilité
- **Marge brute mensuelle** : 3 610,00 €
- **Rentabilité** : Le projet devient rentable dès **58 abonnés Premium**, ou uniquement via la publicité si le volume d'utilisateurs dépasse les 3 000 MAU.

---

## 4. Analyse Comparative Coûts / Profils

Grâce au choix d'une IA de "suggestion" plutôt que de "génération", la structure de coûts est extrêmement saine.

| Profil | Coût Infra / User | Revenu / User | Marge nette / User |
| :--- | :--- | :--- | :--- |
| **Utilisateur Freemium** | ~0,005 € | ~0,225 € (Ads) | **+ 0,22 €** |
| **Utilisateur Premium** | ~0,15 € | ~9,90 € | **+ 9,75 €** |

**Pourquoi ce modèle est scalable ?**
Le coût marginal d'un utilisateur Premium est quasiment identique à celui d'un utilisateur gratuit. Contrairement aux services basés sur l'IA générative (où chaque token coûte cher), notre modèle de "Smart Audit" repose sur des algorithmes prédictifs légers. Plus nous avons d'utilisateurs, plus la marge par utilisateur augmente.

---

## 5. Stratégie de Croissance et Rétention

1. **Focus SEO** : Création de pages de "conseils carrières" pour attirer les candidats en phase de veille.
2. **Viralité** : Possibilité de partager un "score de santé de CV" (généré par l'IA Premium) sur LinkedIn pour attirer de nouveaux utilisateurs.
3. **Engagement** : Notifications push/email pour les nouvelles offres correspondant aux filtres, maximisant le nombre de pages vues (et donc le revenu publicitaire).