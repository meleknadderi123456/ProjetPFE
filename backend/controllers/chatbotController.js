const chatbotModel = require("../models/chatbotModel");

exports.chat = async (req, res) => {
  const { question, mat } = req.body;

  if (!question || !mat) {
    return res.status(400).json({ error: "question et mat sont obligatoires." });
  }

  try {
    const { agent, absences, planning, pointage, conges } = await chatbotModel.getAgentContext(mat);

    const absencesText = absences.length > 0
      ? absences.map(a =>
          `  • ${a.date_debut?.toString().slice(0,10)} : ${a.type} (${a.statut})${a.is_critique === "oui" ? " ⚠ critique" : ""}`
        ).join("\n")
      : "  Aucune absence ce mois.";

    const planningText = planning.length > 0
      ? planning.map(p =>
          `  • ${p.date_service?.toString().slice(0,10)} : ${p.nom_ligne || "?"} | ${p.heure_debut?.slice(0,5)} → ${p.heure_fin?.slice(0,5)} | Bus ${p.matricule_vehicule || "?"}`
        ).join("\n")
      : "  Aucun service planifié cette semaine.";

    const heuresSup = pointage
      ? (parseFloat(pointage.total_25 || 0) +
         parseFloat(pointage.total_50 || 0) +
         parseFloat(pointage.total_100 || 0)).toFixed(2)
      : "0";

    const congesText = conges.length > 0
      ? conges.map(c =>
          `  • ${c.date_debut?.toString().slice(0,10)} → ${c.date_fin?.toString().slice(0,10)} : ${c.raison || "—"} (${c.status})`
        ).join("\n")
      : "  Aucun congé enregistré.";

    const prompt = `Tu es l'assistant RH intelligent de la société SRTB.
Tu réponds uniquement en français, de façon claire et concise.
Tu aides l'agent avec ses absences, planning, heures supplémentaires et congés.
Si la question ne concerne pas ces sujets, réponds poliment que tu ne peux pas répondre.

━━━ DONNÉES DE L'AGENT ━━━

Nom         : ${agent.nom || "—"} ${agent.prenom || "—"}
Matricule   : ${mat}
Affectation : ${agent.code_affectation || "—"}

ABSENCES CE MOIS :
${absencesText}

PLANNING CETTE SEMAINE :
${planningText}

POINTAGE CE MOIS :
  • Jours travaillés   : ${pointage?.nb_jours || 0}
  • Heures normales    : ${parseFloat(pointage?.total_normales || 0).toFixed(1)}h
  • Heures sup totales : ${heuresSup}h

CONGÉS :
${congesText}

━━━ QUESTION DE L'AGENT ━━━
${question}`;

    // ── GROQ API (gratuit) ──────────────────────────────
    const url = "https://api.groq.com/openai/v1/chat/completions";

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model:      "llama-3.3-70b-versatile",
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API error:", data);
      return res.status(500).json({ error: "Erreur Groq API." });
    }

    const reponse = data.choices?.[0]?.message?.content
      || "Je n'ai pas pu générer une réponse.";

    res.json({ reponse });

  } catch (err) {
    console.error("Chatbot error:", err);
    res.status(500).json({ error: "Erreur serveur chatbot." });
  }
};