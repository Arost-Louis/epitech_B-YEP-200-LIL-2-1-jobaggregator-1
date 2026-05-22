import os
import json
import time
import urllib.request
import urllib.error
import mysql.connector
from dotenv import load_dotenv

load_dotenv()

RESUM_URL      = os.getenv("RESUM_URL", "http://localhost:5005/resum")
MYSQL_HOST     = os.getenv("MYSQL_HOST", "localhost")
MYSQL_USER     = os.getenv("MYSQL_USER")

MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE")
CACHE_DIR      = "job"
DELAY_SEC      = 0.3


def call_resum(job_id):
    payload = json.dumps({"id": str(job_id)}).encode("utf-8")
    req = urllib.request.Request(
        url=RESUM_URL,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST"

    )
    with urllib.request.urlopen(req, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


def main():
    conn = mysql.connector.connect(
        host=MYSQL_HOST,
        user=MYSQL_USER,
        password=MYSQL_PASSWORD,
        database=MYSQL_DATABASE
    )
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM job_offer ORDER BY id")
    all_ids = [row[0] for row in cursor.fetchall()]
    cursor.close()

    conn.close()

    total = len(all_ids)
    print(f"{total} offres en base.")

    os.makedirs(CACHE_DIR, exist_ok=True)
    to_generate = [
        job_id for job_id in all_ids
        if not os.path.exists(os.path.join(CACHE_DIR, f"{job_id}.txt"))
        or os.path.getsize(os.path.join(CACHE_DIR, f"{job_id}.txt")) == 0
    ]

    deja_ok = total - len(to_generate)
    print(f"OK : {deja_ok} | En cours : {len(to_generate)}\n")

    if not to_generate:
        print("All resum update")
        return

    generated = 0
    errors    = 0
    start_time = time.time()

    for i, job_id in enumerate(to_generate):
        try:
            call_resum(job_id)
            generated += 1
        except Exception as e:
            errors += 1

        done    = i + 1
        pct     = int(done / len(to_generate) * 100)
        elapsed = time.time() - start_time
        rate    = done / elapsed if elapsed > 0 else 0
        eta_sec = int((len(to_generate) - done) / rate) if rate > 0 else 0
        eta_str = f"{eta_sec // 60}m{eta_sec % 60:02d}s"

        print(f"\r[{done}/{len(to_generate)}] {pct}%  ETA: {eta_str}  ERR: {errors}  ", end="", flush=True)
        time.sleep(DELAY_SEC)

    elapsed = int(time.time() - start_time)
    print(f"FINI -> {elapsed // 60}m{elapsed % 60:02d}s — GEN: {generated}  ERR: {errors}")

main()