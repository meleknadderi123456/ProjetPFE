const dispatchingModel = require("../models/dispatchingModel");

// Affectations qui nécessitent un véhicule
const CODES_AVEC_VEHICULE = [2, 3, 8, 15];
const necessite_vehicule  = (code) => CODES_AVEC_VEHICULE.includes(Number(code));

const choisirRemplacantIA = async (absent, candidats, vehiculesDisponibles, date) => {
  if (candidats.length === 0) return [];
  const avecVehicule = necessite_vehicule(absent.code_affectation);

  const candidatsText = candidats.map((c, i) =>
    `  Candidat ${i+1} : ${c.nom} ${c.prenom} (mat: ${c.mat})\n     Heures sup ce mois : ${Number(c.heures_sup_mois).toFixed(1)}h`
  ).join("\n");

  const vehiculesText = avecVehicule
    ? vehiculesDisponibles.length > 0
      ? vehiculesDisponibles.map(v => `  ${v.matricule_vehicule} (id: ${v.id_vehicules})`).join("\n")
      : "  Aucun véhicule disponible"
    : "  Sans objet";

  const prompt = `Tu es un système de dispatching pour la société SRTB.
Affectation : ${absent.libelle_affectation || absent.code_affectation}
${avecVehicule ? "Cet agent a besoin d'un véhicule." : "Pas de véhicule nécessaire."}

AGENT ABSENT : ${absent.nom} ${absent.prenom}
Ligne : ${absent.nom_ligne || absent.code_ligne}
Horaire : ${absent.heure_debut?.slice(0,5)} → ${absent.heure_fin?.slice(0,5)}
Date : ${date}

CANDIDATS :
${candidatsText}

VÉHICULES :
${vehiculesText}

RÉPONDS UNIQUEMENT avec ce JSON :
{
  "mat_choisi": "matricule du meilleur candidat",
  "id_vehicule_suggere": ${avecVehicule ? '"id du véhicule ou null"' : 'null'},
  "raison": "explication courte (max 15 mots)"
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 200,
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "";

    // Extraire le JSON même s'il y a du texte autour
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in Groq response");

    const result = JSON.parse(jsonMatch[0]);

    const choisi = candidats.find(c => String(c.mat) === String(result.mat_choisi));
    const autres = candidats.filter(c => String(c.mat) !== String(result.mat_choisi));
    const vehiculeSuggere = avecVehicule
      ? (vehiculesDisponibles.find(v => String(v.id_vehicules) === String(result.id_vehicule_suggere))
         || vehiculesDisponibles[0] || null)
      : null;

    if (choisi) {
      choisi.ia_choix           = true;
      choisi.ia_raison          = result.raison;
      choisi.vehicule_suggere   = vehiculeSuggere;
      choisi.necessite_vehicule = avecVehicule;
      return [choisi, ...autres];
    }
    return candidats;

  } catch (err) {
    console.error("Groq error:", err.message);
    // Fallback : premier candidat par défaut
    if (candidats.length > 0) {
      candidats[0].vehicule_suggere   = avecVehicule ? (vehiculesDisponibles[0] || null) : null;
      candidats[0].ia_raison          = "Sélection automatique (moins d'heures sup)";
      candidats[0].necessite_vehicule = avecVehicule;
    }
    return candidats;
  }
};

// ── GET SUGGESTIONS ──────────────────────────────────────────
exports.getSuggestions = async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: "Paramètre 'date' manquant." });

  try {
    console.log(`[Dispatching] Analyse pour date: ${date}`);

    const absents = await dispatchingModel.getAbsentsAvecService(date);
    console.log(`[Dispatching] Absents trouvés: ${absents.length}`);

    if (absents.length === 0)
      return res.json({ date, absences: [], message: "Aucune absence ce jour." });

    // Charger les véhicules UNE SEULE FOIS (pas dans la boucle)
    let vehiculesDisponibles = [];
    try {
      vehiculesDisponibles = await dispatchingModel.getVehiculesDisponibles(date);
      console.log(`[Dispatching] Véhicules disponibles: ${vehiculesDisponibles.length}`);
    } catch (vErr) {
      console.warn("[Dispatching] Impossible de charger les véhicules:", vErr.message);
    }

    const absencesAvecSuggestions = [];

    for (const absent of absents) {
      let suggestions = [];
      try {
        if (absent.id_planning && absent.code_affectation) {
          const avecVehicule = necessite_vehicule(absent.code_affectation);
          const vDispos      = avecVehicule ? vehiculesDisponibles : [];
          const candidats    = await dispatchingModel.getDisponibles(date, absent.code_affectation);
          console.log(`[Dispatching] Agent ${absent.mat} (${absent.libelle_affectation}) — candidats: ${candidats.length}`);
          suggestions = await choisirRemplacantIA(absent, candidats, vDispos, date);
        }
      } catch (agentErr) {
        console.error(`[Dispatching] Erreur agent ${absent.mat}:`, agentErr.message);
      }

      absencesAvecSuggestions.push({
        ...absent,
        suggestions,
        vehicules_disponibles : vehiculesDisponibles,
        necessite_vehicule    : necessite_vehicule(absent.code_affectation),
        couvert               : suggestions.length > 0
      });

      // Petite pause entre chaque agent pour ne pas surcharger le serveur distant
      await new Promise(r => setTimeout(r, 100));
    }

    return res.json({
      date,
      total_absences : absencesAvecSuggestions.length,
      non_couverts   : absencesAvecSuggestions.filter(a => !a.couvert && a.id_planning).length,
      absences       : absencesAvecSuggestions
    });

  } catch (err) {
    console.error("[Dispatching] ERREUR CRITIQUE:", err.message);
    res.status(500).json({ error: "Erreur serveur : " + err.message });
  }
};

// ── VALIDER AFFECTATION ───────────────────────────────────────
exports.validerDispatching = async (req, res) => {
  const { mat_remplacant, code_ligne, nom_ligne, id_vehicule, date_service, heure_debut, heure_fin } = req.body;

  if (!mat_remplacant || !code_ligne || !date_service)
    return res.status(400).json({ error: "Données incomplètes." });

  try {
    await dispatchingModel.validerDispatching({
      mat_remplacant,
      code_ligne,
      id_vehicule  : id_vehicule || 0,
      date_service,
      heure_debut,
      heure_fin
    });

    // Notification — séparée pour ne pas bloquer si table absente
    try {
      await dispatchingModel.creerNotification(
        mat_remplacant, nom_ligne, date_service, heure_debut, heure_fin
      );
    } catch (notifErr) {
      console.warn("Notification non envoyée :", notifErr.message);
    }

    res.json({ success: true, message: "Affectation enregistrée avec succès." });

  } catch (err) {
    console.error("valider error:", err);
    res.status(500).json({ error: "Erreur : " + err.message });
  }
};

// ── NOTIFICATIONS ─────────────────────────────────────────────
exports.getNotifications = async (req, res) => {
  try { res.json(await dispatchingModel.getNotifications(req.params.mat)); }
  catch (err) { res.status(500).json({ error: "Erreur serveur." }); }
};

exports.marquerLu = async (req, res) => {
  try { await dispatchingModel.marquerLu(req.params.id); res.json({ success: true }); }
  catch (err) { res.status(500).json({ error: "Erreur serveur." }); }
};
