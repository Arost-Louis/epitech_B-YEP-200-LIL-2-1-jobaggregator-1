import requests
import time
import os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.environ.get("API_KEY")
API_URL = os.environ.get("API_URL")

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

    response = requests.get(API_URL, headers=headers, params=params)

    print(f"Page {page} - Status:", response.status_code)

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

    time.sleep(1)

print("\nContract types trouvés :\n")

for c in sorted(contracts):
    print("-", c)