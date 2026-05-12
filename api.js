const API_KEY = process.env.API_KEY;
const url = process.env.API_URL;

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

    if (response.status !== 200) break;

    const data = await response.json();
    const jobs = data.values || [];

    if (jobs.length === 0) break;

    page++;

    await sleep(1000);
  }
})();