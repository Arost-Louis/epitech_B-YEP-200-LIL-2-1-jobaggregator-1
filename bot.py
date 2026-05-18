import os
import pandas as pd
import mysql.connector
from dotenv import load_dotenv
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import joblib

load_dotenv()

def fetch_data_from_db():
    print("Connexion à la base de données MySQL...")

    db_host = os.getenv("MYSQL_HOST", "localhost")
    if db_host == "database":
        db_host = "127.0.0.1"
        
    try:
        conn = mysql.connector.connect(
            host=db_host,
            user=os.getenv("MYSQL_USER", "root"),
            password=os.getenv("MYSQL_PASSWORD", ""),
            database=os.getenv("MYSQL_DATABASE", "JobAggregator"),
            port=int(os.getenv("MYSQL_PORT", 3306))
        )
        
        query = """
            SELECT 
                jo.id, 
                jo.title, 
                jo.descriptionPreview,
                jod.requiredExperience,
                jod.remotePolicy,
                jo.contractTypes
            FROM job_offer jo
            LEFT JOIN job_offer_details jod ON jod.details_id = jo.id
            WHERE jo.status = 'JOB_PUBLISHED'
        """
        
        df = pd.read_sql(query, conn)
        conn.close()
        print(f"{len(df)} offres récupérées")
        return df
        
    except Exception as e:
        print(f"Erreur de connexion à la DB : {e}")
        return pd.DataFrame()


def generate_labels(df):
    print("Génération des labels d'entraînement...")
    labels = []
    
    for index, row in df.iterrows():
        exp = str(row['requiredExperience']) if pd.notnull(row['requiredExperience']) else "0"
        try:
            exp_years = float(exp)
        except ValueError:
            exp_years = 0
            
        desc = str(row['descriptionPreview']).lower()
        title = str(row['title']).lower()
        remote = str(row['remotePolicy']).lower()
                
        is_junior = exp_years <= 2 or 'alternance' in title or 'stage' in title
        tip_portfolio = 1 if is_junior else 0
        
        is_senior = exp_years >= 5 or 'senior' in title or 'lead' in title
        is_cloud = 'aws' in desc or 'azure' in desc or 'gcp' in desc
        tip_certifs = 1 if (is_senior or is_cloud) else 0
        
        needs_soft_skills = any(word in desc for word in ['équipe', 'agile', 'communication', 'relationnel', 'leader'])
        tip_softskills = 1 if needs_soft_skills else 0
        
        is_full_remote = 'fulltime' in remote
        tip_remote = 1 if is_full_remote else 0
        
        labels.append([tip_portfolio, tip_certifs, tip_softskills, tip_remote])
        
    return pd.DataFrame(labels, columns=['Tip_Portfolio', 'Tip_Certifs', 'Tip_SoftSkills', 'Tip_Remote'])


if __name__ == "__main__":
    df_offres = fetch_data_from_db()
    
    if df_offres.empty:
        print("aucune donnée disponible")
        exit()
        
    df_offres['texte_complet'] = df_offres['title'].fillna('') + " " + df_offres['descriptionPreview'].fillna('')
    
    y = generate_labels(df_offres)
    X = df_offres['texte_complet']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Création et entraînement du modèle Random Forest...")
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(max_features=2000, lowercase=True)),
        ('clf', RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1))
    ])
    
    pipeline.fit(X_train, y_train)
    print("Entraînement terminé")
    
    print("\nÉvaluation du modèle sur les données de test :")
    y_pred = pipeline.predict(X_test)
    print(classification_report(y_test, y_pred, target_names=y.columns, zero_division=0))
    
    joblib.dump(pipeline, 'smart_audit_model.pkl')
    print("Modèle sauvegardé avec succès sous 'smart_audit_model.pkl'")