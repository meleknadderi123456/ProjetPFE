const db = require("../db");

/* GET BY AGENT */
exports.getByAgent = async (mat) => {
  const [rows] = await db.query(`
    SELECT p.id_planning, p.date_service, p.heure_debut, p.heure_fin,
      l.nom_ligne, v.matricule_vehicule
    FROM base_absenteisme.planning p
    LEFT JOIN base_global.ligne l ON p.code_ligne = l.id_ligne
    LEFT JOIN base_absenteisme.vehicules v ON p.id_vehicule = v.id_vehicules
    WHERE p.mat_agent = ?
    ORDER BY p.date_service DESC
  `, [mat]);
  return rows;
};

/* GET ALL — pagination + search matricule + filtre ligne */
exports.getAll = async ({ page = 1, limit = 50, search = "", date = "", ligne = "" }) => {
  const offset = (page - 1) * limit;

  const conditions = [];
  const params     = [];

  if (search) {
    conditions.push("(a.nom LIKE ? OR a.prenom LIKE ? OR CAST(p.mat_agent AS CHAR) LIKE ? OR l.nom_ligne LIKE ?)");
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (date)  { conditions.push("DATE(p.date_service) = ?"); params.push(date); }
  if (ligne) { conditions.push("p.code_ligne = ?");         params.push(ligne); }

  const whereClause = conditions.length > 0 ? "AND " + conditions.join(" AND ") : "";

  const [rows] = await db.query(`
    SELECT p.id_planning, p.mat_agent, a.nom, a.prenom,
      p.code_ligne, l.nom_ligne, p.id_vehicule,
      v.matricule_vehicule, p.date_service, p.heure_debut, p.heure_fin
    FROM base_absenteisme.planning p
    LEFT JOIN base_global.agent a  ON p.mat_agent  = a.matricule_agent
    LEFT JOIN base_global.ligne l  ON p.code_ligne = l.id_ligne
    LEFT JOIN base_absenteisme.vehicules v ON p.id_vehicule = v.id_vehicules
    WHERE 1=1 ${whereClause}
    ORDER BY p.date_service DESC
    LIMIT ? OFFSET ?
  `, [...params, limit, offset]);

  const [[{ total }]] = await db.query(`
    SELECT COUNT(*) AS total
    FROM base_absenteisme.planning p
    LEFT JOIN base_global.agent a ON p.mat_agent  = a.matricule_agent
    LEFT JOIN base_global.ligne l ON p.code_ligne = l.id_ligne
    WHERE 1=1 ${whereClause}
  `, params);

  return { data: rows, total };
};

/* ADD */
exports.add = async (data) => {
  const { mat_agent, code_ligne, id_vehicule, date_service, heure_debut, heure_fin } = data;
  await db.query(`
    INSERT INTO base_absenteisme.planning (mat_agent, code_ligne, id_vehicule, date_service, heure_debut, heure_fin)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [mat_agent, code_ligne, id_vehicule, date_service, heure_debut, heure_fin]);
};

/* UPDATE */
exports.update = async (id, data) => {
  const { mat_agent, code_ligne, id_vehicule, date_service, heure_debut, heure_fin } = data;
  await db.query(`
    UPDATE base_absenteisme.planning
    SET mat_agent=?, code_ligne=?, id_vehicule=?, date_service=?, heure_debut=?, heure_fin=?
    WHERE id_planning=?
  `, [mat_agent, code_ligne, id_vehicule, date_service, heure_debut, heure_fin, id]);
};

/* DELETE */
exports.remove = async (id) => {
  await db.query("DELETE FROM base_absenteisme.planning WHERE id_planning=?", [id]);
};
