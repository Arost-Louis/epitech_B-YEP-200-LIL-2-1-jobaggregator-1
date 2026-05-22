from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import urllib.request
import os
from dotenv import load_dotenv

from data import recover_data

load_dotenv()

app = Flask(__name__)
CORS(app, origins=os.getenv("FRONTEND_URL", "*"))

BASE_URL = os.getenv("LLM_BASE_URL")
API_KEY = os.getenv("LLM_API_KEY")
MAX_TOKENS = 2048
TEMPERATURE = 0.7
MODEL = "local-model"

print("Resum service start")


@app.route('/resum', methods=['POST'])
def resum():
    data = request.get_json()
    id_annonce = data.get("id", "")

    if not id_annonce:
        return jsonify({"error": "ID not found"}), 400

    cache_path = f"job/{id_annonce}.txt"

    if os.path.exists(cache_path):
        with open(cache_path, 'r') as f:
            cached = f.read().strip()
        if cached:
            return jsonify({"resume": cached})


    try:
        job_data = recover_data(id_annonce)
    except RuntimeError as e:
        return jsonify({"error": str(e)}), 404

    summary = rep_llm(job_data)


    os.makedirs("job", exist_ok=True)
    with open(cache_path, 'w') as f:
        f.write(summary)

    return jsonify({"resume": summary})


def rep_llm(text: str) -> str:
    system_prompt = f"""# ROLE
Resum de maniére consie l'offre d'emploi

# DONNÉES DE RÉFÉRENCE
Utilise les informations suivantes pour répondre a la requête:
{text}

# RÈGLES STRICTES
1. **Source unique** : Utilise exclusivement les données fournies. N'invente aucune information.
2. **Donnée manquante** : Si une information ne figure pas dans les données de référence, n'en parle pas.
3. **Langue unique** : Réponds exclusivement en français. Si l'annonce d'origine est rédigée dans une autre langue, traduis les informations pour générer le résumé en français.
4. **Formatage** : Ne fournis aucune explication ou texte supplémentaire autre que le résumé de l'offre d'emploi.
"""
    messages = [
        {"role": "user", "content": f"{system_prompt}\n\nRésume cette offre d'emploi."},
    ]


    payload = json.dumps({
        "model": MODEL,
        "messages": messages,
        "max_tokens": MAX_TOKENS,
        "temperature": TEMPERATURE,
    }).encode("utf-8")

    req = urllib.request.Request(
        url=f"{BASE_URL}/chat/completions",
        data=payload,
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {API_KEY}"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode("utf-8"))
            return result["choices"][0]["message"]["content"]

    except urllib.error.HTTPError as e:
        error_body = e.read().decode("utf-8")
        raise RuntimeError(f"Erreur HTTP {e.code} : {error_body}") from e

    except urllib.error.URLError as e:
        raise RuntimeError(f"Impossible de joindre le serveur ({BASE_URL}) : {e.reason}") from e


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5005)
