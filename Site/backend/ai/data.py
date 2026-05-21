import os
import json
import urllib.request
import urllib.error
from dotenv import load_dotenv

load_dotenv()

PORT = os.getenv("PORT")
INTERNAL_API_KEY = os.getenv("INTERNAL_API_KEY")
BACKEND_HOST = "backend"

def recover_data(job_id: str) -> str:
    url = f"http://{BACKEND_HOST}:{PORT}/jobs/internal/{job_id}"
    req = urllib.request.Request(
        url=url,
        headers={"x-internal-key": INTERNAL_API_KEY},
        method="GET"
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            job = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Job {job_id} introuvable (HTTP {e.code})")
    except urllib.error.URLError as e:
        raise RuntimeError(f"Backend inaccessible : {e.reason}")

    profession = job.get("profession") or {}
    if isinstance(profession, str):
        try:
            profession = json.loads(profession)
        except Exception:
            profession = {}

    lines = [
        f"Titre : {job.get('title', 'N/A')}",
        f"Lieu : {job.get('formattedPlaces', 'N/A')}",
        f"Contrat: {job.get('contractTypes', 'N/A')}",
        f"Métier      : {profession.get('name', 'N/A')}",
        f"Publication : {job.get('publishDate', 'N/A')}",
        f"Description : {job.get('descriptionPreview', 'N/A')}",
    ]
    return "\n".join(lines)