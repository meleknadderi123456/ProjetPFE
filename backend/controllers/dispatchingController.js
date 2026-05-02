const dispatchingModel = require("../models/dispatchingModel");

// ════════════════════════════════════════════════════════════════
// CODE AFFECTATION : 3 = Conducteur, 5 = Contrôleur
// Seuls les conducteurs ont besoin d'un véhicule
// ════════════════════════════════════════════════════════════════
const CODE_CONDUCTEUR = "3";

// ════════════════════════════════════════════════════════════════
// IA Groq — choisit le meilleur remplaçant + véhicule si conducteur
// ════════════════════════════════════════════════════════════════
const choisirRemplacantIA = async (absent, candidats, vehiculesDisponibles, date) => {
  if (candidats.length === 0) return [];

  const estConducteur = String(absent.code_affectation) === CODE_CONDUCTEUR;

  const candidatsText = candidats.map((c, i) =>
    `  Candidat ${i+1} : ${c.nom} ${c.prenom} (mat: ${c.mat})
     → Heures sup ce mois : ${Number(c.heures_sup_mois).toFixed(1)}h
     → Affectation : ${c.code_affectation}`
  ).join("\n");

  const vehiculesText = estConducteur
    ? vehiculesDisponibles.length > 0
      ? vehiculesDisponibles.map(v => `  • ${v.matricule_vehicule} (id: ${v.id_vehicules})`).join("\n")
      : "  Aucun véhicule disponible"
    : "  Sans objet (contrôleur — pas de véhicule nécessaire)";

  const prompt = `Tu es un système de dispatching intelligent pour la société SRTB (transport bus).

Un agent est absent. Tu dois choisir le meilleur remplaçant.
${estConducteur ? "Cet agent est un CONDUCTEUR : tu dois aussi suggérer un véhicule disponible." : "Cet agent est un CONTRÔLEUR : pas besoin de véhicule."}

AGENT ABSENT :
  Nom          : ${absent.nom} ${absent.prenom}
  Type         : ${estConducteur ? "Conducteur" : "Contrôleur"}
  Ligne        : ${absent.nom_ligne || absent.code_ligne}
  Horaire      : ${absent.heure_debut?.slice(0,5)} → ${absent.heure_fin?.slice(0,5)}
  Date         : ${date}
  Type absence : ${absent.type_absence}
  ${estConducteur ? `Véhicule libéré : ${absent.matricule_vehicule || absent.id_vehicule}` : ""}

CANDIDATS DISPONIBLES :
${candidatsText}

VÉHICULES DISPONIBLES :
${vehiculesText}

CRITÈRES DE SÉLECTION :
  1. Disponible ce jour (déjà vérifié)
  2. Même affectation (déjà vérifié)
  3. Moins d'heures supplémentaires ce mois (équité)
  4. Pour conducteur : privilégier le véhicule libéré par l'absent si disponible

RÉPONDS UNIQUEMENT avec ce format JSON exact, sans explication :
{
  "mat_choisi": "matricule du meilleur candidat",
  "id_vehicule_suggere": ${estConducteur ? '"id du véhicule ou null"' : 'null'},
  "raison": "explication courte en français (max 20 mots)"
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model:      "llama-3.3-70b-versatile",
        max_tokens: 200,
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data   = await response.json();
    const text   = data.choices?.[0]?.message?.content || "";
    const clean  = text.replace(/```json|```/g, "").trim();
    const result = JSON.parse(clean);

    const choisi = candidats.find(c => String(c.mat) === String(result.mat_choisi));
    const autres = candidats.filter(c => String(c.mat) !== String(result.mat_choisi));

    // Trouver le véhicule suggéré (conducteur seulement)
    const vehiculeSuggere = estConducteur
      ? (vehiculesDisponibles.find(v => String(v.id_vehicules) === String(result.id_vehicule_suggere))
         || vehiculesDisponibles[0]
         || null)
      : null;

    if (choisi) {
      choisi.ia_choix         = true;
      choisi.ia_raison        = result.raison;
      choisi.vehicule_suggere = vehiculeSuggere;
      choisi.est_conducteur   = estConducteur;
      return [choisi, ...autres];
    }

    return candidats;

  } catch (err) {
    console.error("Groq dispatching error:", err);
    // Fallback : premier candidat + premier véhicule si conducteur
    if (candidats.length > 0) {
      const estCond = String(absent.code_affectation) === CODE_CONDUCTEUR;
      candidats[0].vehicule_suggere = estCond ? (vehiculesDisponibles[0] || null) : null;
      candidats[0].ia_raison        = "Sélection automatique (moins d'heures sup)";
      candidats[0].est_conducteur   = estCond;
    }
    return candidats;
  }
};

// ════════════════════════════════════════════════════════════════
// GET /api/dispatching/suggest?date=...
// ════════════════════════════════════════════════════════════════
exports.getSuggestions = async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: "Paramètre 'date' manquant." });

  try {
    const absents = await dispatchingModel.getAbsentsAvecService(date);

    if (absents.length === 0)
      return res.json({ date, absences: [], message: "Aucune absence ce jour." });

    const absencesAvecSuggestions = await Promise.all(
      absents.map(async (absent) => {
        let suggestions          = [];
        let vehiculesDisponibles = [];

        if (absent.id_planning && absent.code_affectation) {
          const estConducteur = String(absent.code_affectation) === CODE_CONDUCTEUR;

          // Véhicules disponibles SEULEMENT pour conducteurs
          if (estConducteur) {
            vehiculesDisponibles = await dispatchingModel.getVehiculesDisponibles(date);
          }

          // Agents disponibles
          const candidats = await dispatchingModel.getDisponibles(date, absent.code_affectation);

          // Groq choisit
          suggestions = await choisirRemplacantIA(absent, candidats, vehiculesDisponibles, date);
        }

        return {
          ...absent,
          suggestions,
          vehicules_disponibles : vehiculesDisponibles,
          est_conducteur        : String(absent.code_affectation) === CODE_CONDUCTEUR,
          couvert               : suggestions.length > 0
        };
      })
    );

    return res.json({
      date,
      total_absences : absencesAvecSuggestions.length,
      non_couverts   : absencesAvecSuggestions.filter(a => !a.couvert && a.id_planning).length,
      absences       : absencesAvecSuggestions
    });

  } catch (err) {
    console.error("Dispatching getSuggestions error:", err);
    res.status(500).json({ error: "Erreur serveur dispatching." });
  }
};

// ════════════════════════════════════════════════════════════════
// POST /api/dispatching/valider
// ════════════════════════════════════════════════════════════════
exports.validerDispatching = async (req, res) => {
  const { mat_remplacant, code_ligne, nom_ligne, id_vehicule, date_service, heure_debut, heure_fin } = req.body;

  if (!mat_remplacant || !code_ligne || !date_service)
    return res.status(400).json({ error: "Données incomplètes." });

  try {
    await dispatchingModel.validerDispatching({
      mat_remplacant, code_ligne,
      id_vehicule : id_vehicule || null,
      date_service, heure_debut, heure_fin
    });

    await dispatchingModel.creerNotification(
      mat_remplacant, nom_ligne, date_service, heure_debut, heure_fin
    );

    res.json({ success: true, message: "Affectation IA enregistrée et notification envoyée." });

  } catch (err) {
    console.error("Valider error:", err);
    res.status(500).json({ error: "Erreur lors de l'enregistrement." });
  }
};

// ════════════════════════════════════════════════════════════════
// GET /api/dispatching/notifications/:mat
// ════════════════════════════════════════════════════════════════
exports.getNotifications = async (req, res) => {
  const { mat } = req.params;
  try {
    const notifications = await dispatchingModel.getNotifications(mat);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur." });
  }
};

// ════════════════════════════════════════════════════════════════
// PUT /api/dispatching/notifications/:id/lu
// ════════════════════════════════════════════════════════════════
exports.marquerLu = async (req, res) => {
  const { id } = req.params;
  try {
    await dispatchingModel.marquerLu(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur." });
  }
};