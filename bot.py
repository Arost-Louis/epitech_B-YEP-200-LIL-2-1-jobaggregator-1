import requests

prompt = input("Pose ta question à l'IA : ")

BASE_URL = "http://localhost:1234/v1"
MODEL = "gemma-4-e4b"  # ou autre modèle chargé dans LM Studio

def ask_llm(prompt):
    url = f"{BASE_URL}/chat/completions"

    payload = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": "Tu es un assistant utile."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.7
    }

    response = requests.post(url, json=payload)

    # Gestion d'erreur simple
    if response.status_code != 200:
        print("Erreur :", response.text)
        return None

    data = response.json()
    return data["choices"][0]["message"]["content"]


# TEST
rep = ask_llm(prompt)
print(rep)