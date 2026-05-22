from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib

app = Flask(__name__)
CORS(app)

try:
    model = joblib.load('smart_audit_model.pkl')
    print("Modèle 'smart_audit_model.pkl' chargé")
except Exception as e:
    print(f"Erreur de chargement du modèle : {e}")
    model = None

@app.route('/api/tips', methods=['POST'])
def generate_tips():
    if not model:
        return jsonify({"error": "Modèle indisponible"}), 500

    data = request.json
    title = data.get('title', '')
    desc = data.get('descriptionPreview', '')
    
    texte_complet = f"{title} {desc}"

    prediction = model.predict([texte_complet])[0]

    tips = []
    
    if prediction[0] == 1:
        tips.append("Ajoutez un lien vers votre Portfolio ou GitHub. Les recruteurs pour ce type de poste (junior/alternance) aiment voir du concret")
    if prediction[1] == 1:
        tips.append("Mettez en avant vos certifications (AWS, Azure, GCP...). Pour ce profil cloud ou expérimenté, l'expertise technique validée est très recherchée.")
    if prediction[2] == 1:
        tips.append("Personnalisez votre lettre de motivation sur vos 'Soft Skills' (communication, agilité, esprit d'équipe). Ce poste exige de fortes qualités humaines.")
    if prediction[3] == 1:
        tips.append("Mettez en valeur votre autonomie et vos expériences passées en télétravail. Ce poste propose du remote.")

    if not tips:
        tips.append("Conseil général : Assurez-vous d'avoir un CV clair reprenant les mots-clés exacts mentionnés dans la description de cette offre.")

    return jsonify({"tips": tips})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001)