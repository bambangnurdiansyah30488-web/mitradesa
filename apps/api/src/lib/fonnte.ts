const FONNTE_URL = "https://api.fonnte.com/send";
const MAX_RETRY = 3;
const REQUEST_TIMEOUT_MS = 10_000; // 10 seconds per attempt

interface SendOptions {
  phone: string;
  message: string;
}

async function sendOnce(opts: SendOptions): Promise<boolean> {
  // FIX: AbortController prevents hanging requests — without this, fetch to
  // external services can hang indefinitely blocking the worker thread.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(FONNTE_URL, {
      method: "POST",
      headers: {
        Authorization: process.env.FONNTE_TOKEN!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ target: opts.phone, message: opts.message }),
      signal: controller.signal,
    });
    return res.ok;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Kirim WhatsApp via Fonnte dengan exponential backoff retry (3x).
 * Delay: 1s → 2s → 4s. Tiap attempt memiliki timeout 10s.
 */
export async function sendWhatsApp(opts: SendOptions): Promise<void> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRY; attempt++) {
    try {
      const ok = await sendOnce(opts);
      if (ok) return;
      throw new Error("Fonnte returned non-OK status");
    } catch (err) {
      lastError = err as Error;
      if (attempt < MAX_RETRY - 1) {
        const delay = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  throw new Error(
    `Fonnte: gagal setelah ${MAX_RETRY} percobaan. Last error: ${lastError?.message}`
  );
}
