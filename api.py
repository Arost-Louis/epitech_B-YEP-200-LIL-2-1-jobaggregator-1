import requests
import time

API_KEY = "3b193884-bac7-4ae4-9b4a-3a202613c14c"


url = "https://epi-api.welovedevs.com/v1"

headers = {
    "X-API-Key": API_KEY
}

contracts = set()

page = 0

while True:
    params = {
        "page": page,
        "size": 100
    }

    response = requests.get(url, headers=headers, params=params)

    # 🔥 DEBUG propre
    print(f"Page {page} - Status:", response.status_code)

    # ❌ gestion erreurs
    if response.status_code != 200:
        print("Erreur API :", response.text)
        break

    try:
        data = response.json()
    except Exception:
        print("Réponse invalide :", response.text)
        break

    jobs = data.get("values", [])

    if not jobs:
        break

    for job in jobs:
        for c in job.get("contractTypes", []):
            contracts.add(c)

    page += 1

    # ⚠️ IMPORTANT: respect API limit
    time.sleep(1)

print("\nContract types trouvés :\n")

for c in sorted(contracts):
    print("-", c)