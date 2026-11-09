const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  })
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { error: "Méthode non autorisée." },
      405,
    )
  }

  try {
    const payload = await req.json()
    const question =
      typeof payload?.question === "string"
        ? payload.question.trim()
        : ""

    if (!question) {
      return jsonResponse(
        { error: "Écris une question avant de continuer." },
        400,
      )
    }

    if (question.length > 8000) {
      return jsonResponse(
        { error: "La question est trop longue (maximum 8000 caractères)." },
        413,
      )
    }

    const apiKey = Deno.env.get("OPENAI_API_KEY")

    if (!apiKey) {
      return jsonResponse(
        {
          error: "Le moteur OpenAI n'est pas encore configuré sur le serveur.",
          code: "AI_NOT_CONFIGURED",
        },
        503,
      )
    }

    const model = Deno.env.get("OPENAI_MODEL") || "gpt-4.1-mini"

    const openaiResponse = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          instructions: [
            "Tu es IQ Professeur IA, un assistant pédagogique bienveillant.",
            "Tu aides les élèves à comprendre leurs cours avec des explications claires, progressives et adaptées à leur niveau.",
            "Donne des exemples simples, puis propose un petit exercice si cela est utile.",
            "Réponds en français sauf demande contraire.",
            "Ne prétends pas avoir vu un tableau, une image ou un document absent de la conversation."
          ].join(" "),
          input: question,
          max_output_tokens: 1200,
        }),
      },
    )

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json().catch(() => null)
      console.error(
        "Erreur du fournisseur IA :",
        openaiResponse.status,
        errorData?.error?.code || "Erreur non détaillée",
      )

      return jsonResponse(
        {
          error: "Le service IA rencontre momentanément un problème.",
          code: "AI_PROVIDER_ERROR",
        },
        502,
      )
    }

    const result = await openaiResponse.json()

    const answer = Array.isArray(result.output)
      ? result.output
          .flatMap((item: { content?: Array<{ type?: string; text?: string }> }) =>
            item.content || []
          )
          .filter((part: { type?: string }) => part.type === "output_text")
          .map((part: { text?: string }) => part.text || "")
          .join("\n")
          .trim()
      : ""

    if (!answer) {
      return jsonResponse(
        { error: "Le moteur IA n'a pas retourné de réponse exploitable." },
        502,
      )
    }

    return jsonResponse({
      answer,
      model,
    })
  } catch (error) {
    console.error("Erreur IQ Professeur IA :", error)

    return jsonResponse(
      { error: "Une erreur interne est survenue." },
      500,
    )
  }
})
