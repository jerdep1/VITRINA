export const config = {
  schedule: "0 13 * * *",
};

export default async function handler() {
  const baseUrl = process.env.URL || "https://vitrina-bcv-app.netlify.app";
  const cronSecret = process.env.CRON_SECRET;

  const headers: Record<string, string> = {};
  if (cronSecret) {
    headers.authorization = `Bearer ${cronSecret}`;
  }

  const res = await fetch(`${baseUrl}/api/cron/bcv`, {
    method: "POST",
    headers,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Fallo al sincronizar tasa BCV (${res.status}): ${body}`);
  }
}
