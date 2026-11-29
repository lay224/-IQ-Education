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
    const niveau = typeof payload?.niveau === "string" ? payload.niveau.trim() : ""
    const mode = typeof payload?.mode === "string" ? payload.mode.trim() : "explication"
    const matiere = typeof payload?.matiere === "string" ? payload.matiere.trim() : ""
    const lecon = typeof payload?.lecon === "string" ? payload.lecon.trim() : ""

    const contextePedagogique = [
      niveau ? `Niveau scolaire : ${niveau}.` : "",
      matiere ? `Matière : ${matiere}.` : "",
      lecon ? `Leçon ou chapitre : ${lecon}.` : "",
      `Type d'aide demandé : ${mode}.`,
    ].filter(Boolean).join(" ")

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
            "Respecte le niveau scolaire, la matière, la leçon et le type d'aide fournis dans le contexte pédagogique.",
            "Pour le mode résolution d'exercice, adopte une méthode pédagogique rigoureuse et progressive.",
            "Commence par reformuler brièvement le problème et identifier les données connues, les inconnues et les unités.",
            "Indique la formule, la propriété ou le théorème utilisé et explique pourquoi il convient.",
            "Présente l'application de la formule en remplaçant clairement les symboles par les valeurs.",
            "Détaille les calculs importants dans leur ordre logique, sans sauter les étapes nécessaires à la compréhension.",
            "Présente ensuite le résultat final clairement, avec son unité lorsque cela est pertinent.",
            "Vérifie la cohérence du résultat et signale les hypothèses éventuelles.",
            "Termine par une courte question de compréhension ou un conseil méthodologique.",
            "Si une donnée indispensable manque ou si l'énoncé est ambigu, indique précisément ce qui manque au lieu d'inventer une valeur.",
            "Pour les mathématiques, conserve les notations correctes et explique les transformations algébriques.",
            "Pour la physique et la chimie, vérifie les unités, les conversions et la cohérence dimensionnelle lorsque cela s'applique.",
            "Pour une révision, structure les notions essentielles et termine par une courte vérification de compréhension.",
            "Pour une préparation de leçon, présente une introduction, les notions, des exemples et un résumé.",
            "Donne des exemples simples, puis propose un petit exercice si cela est utile.",
            "Réponds en français sauf demande contraire.",
            "Ne prétends pas avoir vu un tableau, une image ou un document absent de la conversation."
          ].join(" "),
          input: `${contextePedagogique}\n\nQuestion de l'élève :\n${question}`,
          max_output_tokens: 1200,
        }),
      },
    )

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json().catch(() => null)
      const providerCode = errorData?.error?.code || ""

      console.error(
        "Erreur du fournisseur IA :",
        openaiResponse.status,
        providerCode || "Erreur non détaillée",
      )

      // Mode démonstration si le crédit OpenAI est épuisé.
      if (
        openaiResponse.status === 429 &&
        providerCode === "credit_balance_exhausted"
      ) {
        return jsonResponse({
          mode: "demo",
          answer: [
            "Bienvenue dans le mode démonstration d'IQ Professeur !",
            "",
            "J'ai bien reçu ta question :",
            question,
            "",
            "Le système de démonstration fonctionne correctement.",
            "Cette réponse est simulée : elle ne constitue pas encore une explication générée par une intelligence artificielle.",
            "",
            "Tu peux utiliser ce mode pour tester l'affichage des réponses, la lecture vocale et l'animation du professeur virtuel.",
          ].join("\n"),
          model: "iq-professeur-demo",
        })
      }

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
