const API_KEY = "b6710906-8433-486b-a153-07fc6600084d";

const url = "https://epi-api.welovedevs.com/v1";

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let page = 0;

(async () => {
  while (true) {
    const params = new URLSearchParams({
      page: page,
      size: 1000
    });

    const response = await fetch(`${url}?${params}`, {
      headers: {
        "X-API-Key": API_KEY
      }
    });

    console.log(`Page ${page} - Status:`, response.status);

    // stop si erreur
    if (response.status !== 200) break;

    const data = await response.json();
    const jobs = data.values || [];

    // stop si plus de données
    if (jobs.length === 0) break;

    page++;

    // respect limite API (1 req/sec)
    await sleep(1000);
  }
})();