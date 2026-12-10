export const isChatbotAiEnabled =
  import.meta.env?.VITE_CHATBOT_AI_ENABLED === "true";

export async function getAiFaqId(question, context, signal) {
  const controller = new AbortController();
  const abort = () => controller.abort();

  if (signal?.aborted) abort();
  else
    signal?.addEventListener("abort", abort, {
      once: true,
    });

  const timeout = setTimeout(abort, 18000);

  try {
    const response = await fetch("/api/chatbot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question,
        context,
      }),
      signal: controller.signal,
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
    });

    if (!response.ok) throw new Error("AI unavailable");

    const result = await response.json();

    if (!result || (result.faqId !== null && typeof result.faqId !== "string"))
      throw new Error("Invalid AI response");

    return result.faqId;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}
