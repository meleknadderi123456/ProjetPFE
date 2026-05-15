const db = require("../db");

// ════════════════════════════════════════════════════════════════
// 1. Agents absents un jour donné + leur service planifié
// ════════════════════════════════════════════════════════════════
exports.getAbsentsAvecService = async (date) => {
  const [rows] = await db.queryWithRetry(`
    SELECT
      a.mat,
      ag.nom,
      ag.prenom,
      ag.code_affectation,
      af.libelle_affectation,
      p.id_planning,
      p.code_ligne,
      l.nom_ligne,
      p.id_vehicule,
      v.matricule_vehicule,
      p.heure_debut,
      p.heure_fin
    FROM base_absenteisme.absence a
    JOIN base_global.agent ag
      ON a.mat = ag.matricule_agent AND ag.statut = 'actif'
    LEFT JOIN base_global.affectation af
      ON ag.code_affectation = af.code_affectation
    LEFT JOIN base_absenteisme.planning p
      ON a.mat = p.mat_agent
      AND DATE(p.date_service) = ?
    LEFT JOIN base_global.ligne l
      ON p.code_ligne = l.id_ligne
    LEFT JOIN base_absenteisme.vehicules v
      ON p.id_vehicule = v.id_vehicules
    WHERE ? BETWEEN a.date_debut AND a.date_fin
  `, [date, date]);
  return rows;
};

// ════════════════════════════════════════════════════════════════
// 2. Agents disponibles — non absents, non planifiés
//    Heures sup : JOIN direct (pas de CAST — même type int)
//    Période    : 3 derniers mois pour avoir toujours des données
// ════════════════════════════════════════════════════════════════
exports.getDisponibles = async (date, code_affectation) => {

  /* Période : 3 derniers mois → garantit des données */
  const moisFin   = date;
  const d         = new Date(date);
  d.setMonth(d.getMonth() - 3);
  const moisDebut = d.toISOString().slice(0, 10);

  const [rows] = await db.queryWithRetry(`
    SELECT
      ag.matricule_agent AS mat,
      ag.nom,
      ag.prenom,
      ag.code_affectation,
      CAST(COALESCE(SUM(
        COALESCE(pt.heures_25,  0) +
        COALESCE(pt.heures_50,  0) +
        COALESCE(pt.heures_100, 0)
      ), 0) AS DECIMAL(10,2)) AS heures_sup_mois
    FROM base_global.agent ag
    /* Vérifier qu'il n'est pas absent ce jour */
    LEFT JOIN base_absenteisme.absence abs
      ON ag.matricule_agent = abs.mat
      AND ? BETWEEN abs.date_debut AND abs.date_fin
    /* Vérifier qu'il n'est pas déjà planifié ce jour */
    LEFT JOIN base_absenteisme.planning pl
      ON ag.matricule_agent = pl.mat_agent
      AND DATE(pl.date_service) = ?
    /* Heures sup — JOIN direct int = int */
    LEFT JOIN base_absenteisme.pointage pt
      ON ag.matricule_agent = pt.mat
      AND pt.date_pointage BETWEEN ? AND ?
    WHERE abs.mat IS NULL
      AND pl.mat_agent IS NULL
      AND ag.code_affectation = ?
    GROUP BY ag.matricule_agent, ag.nom, ag.prenom, ag.code_affectation
    ORDER BY heures_sup_mois ASC
    LIMIT 5
  `, [date, date, moisDebut, moisFin, code_affectation]);

  return rows;
};

// ════════════════════════════════════════════════════════════════
// 3. Véhicules disponibles (uniquement pour conducteurs)
// ════════════════════════════════════════════════════════════════
exports.getVehiculesDisponibles = async (date) => {
  const [rows] = await db.queryWithRetry(`
    SELECT v.id_vehicules, v.matricule_vehicule, v.status
    FROM base_absenteisme.vehicules v
    LEFT JOIN base_absenteisme.planning pl
      ON v.id_vehicules = pl.id_vehicule
      AND DATE(pl.date_service) = ?
    WHERE pl.id_vehicule IS NULL
      AND v.status IN ('Disponible', 'actif', 'disponible')
    ORDER BY v.matricule_vehicule
    LIMIT 10
  `, [date]);
  return rows;
};

// ════════════════════════════════════════════════════════════════
// 4. Valider dispatching → créer planning du remplaçant
// ════════════════════════════════════════════════════════════════
exports.validerDispatching = async (data) => {
  const { mat_remplacant, code_ligne, id_vehicule, date_service, heure_debut, heure_fin } = data;

  // Toujours inclure id_vehicule (NULL pour contrôleurs) — évite l'erreur NOT NULL
  await db.queryWithRetry(`
    INSERT INTO base_absenteisme.planning
      (mat_agent, code_ligne, id_vehicule, date_service, heure_debut, heure_fin)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [mat_remplacant, code_ligne, id_vehicule || null, date_service, heure_debut, heure_fin]);
};

// ════════════════════════════════════════════════════════════════
// 5. Créer notification pour l'agent remplaçant
// ════════════════════════════════════════════════════════════════
exports.creerNotification = async (mat_agent, nom_ligne, date_service, heure_debut, heure_fin) => {
  const hd = heure_debut ? heure_debut.slice(0, 5) : "--";
  const hf = heure_fin   ? heure_fin.slice(0, 5)   : "--";
  await db.queryWithRetry(`
    INSERT INTO base_absenteisme.notification (mat_agent, titre, message, type, lu)
    VALUES (?, ?, ?, 'dispatching', 0)
  `, [
    mat_agent,
    "Nouvelle affectation",
    `Vous avez été affecté(e) sur la ligne ${nom_ligne || "—"} le ${date_service} de ${hd} à ${hf}.`
  ]);
};

// ════════════════════════════════════════════════════════════════
// 6. Récupérer les notifications d'un agent
// ════════════════════════════════════════════════════════════════
exports.getNotifications = async (mat_agent) => {
  const [rows] = await db.query(
    `SELECT * FROM base_absenteisme.notification
     WHERE mat_agent = ?
     ORDER BY created_at DESC`,
    [mat_agent]
  );
  return rows;
};

// ════════════════════════════════════════════════════════════════
// 7. Marquer une notification comme lue
// ════════════════════════════════════════════════════════════════
exports.marquerLu = async (id_notification) => {
  await db.query(
    `UPDATE base_absenteisme.notification SET lu = 1 WHERE id_notification = ?`,
    [id_notification]
  );
};