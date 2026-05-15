const planningModel = require("../models/planningModel");

/* ============================================================
   GET PLANNING
   - Agent    → son planning uniquement
   - GRH/Admin → tous avec pagination + recherche
   ============================================================ */
exports.getPlanning = async (req, res) => {
  try {
    const { role, mat } = req.user;

    if (role === "agent") {
  const rows = await planningModel.getByAgent(mat);
  return res.json({        // ← nouveau
    data      : rows,
    total     : rows.length,
    page      : 1,
    totalPages: 1
  });
}

    /* Pagination + recherche pour GRH/Admin */
    const page   = parseInt(req.query.page)   || 1;
    const limit  = parseInt(req.query.limit)  || 50;
    const search = req.query.search?.trim() || "";
    const ligne  = req.query.ligne?.trim()  || "";
    const date   = req.query.date?.trim()   || ""; 

    const { data, total } = await planningModel.getAll({ page, limit, search, date, ligne });

    

    res.json({
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });

  } catch (err) {
    console.error("getPlanning error:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ============================================================
   ADD
   ============================================================ */
exports.addPlanning = async (req, res) => {
  try {
    await planningModel.add(req.body);
    res.json({ message: "Planning ajouté avec succès." });
  } catch (err) {
    console.error("addPlanning error:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ============================================================
   UPDATE
   ============================================================ */
exports.updatePlanning = async (req, res) => {
  try {
    await planningModel.update(req.params.id, req.body);
    res.json({ message: "Planning mis à jour." });
  } catch (err) {
    console.error("updatePlanning error:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ============================================================
   DELETE
   ============================================================ */
exports.deletePlanning = async (req, res) => {
  try {
    await planningModel.remove(req.params.id);
    res.json({ message: "Planning supprimé." });
  } catch (err) {
    console.error("deletePlanning error:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ============================================================
   GET BY AGENT (route directe /api/planning/agent/:mat)
   ============================================================ */
exports.getPlanningByAgent = async (req, res) => {
  try {
    const rows = await planningModel.getByAgent(req.params.mat);
    res.json(rows);
  } catch (err) {
    console.error("getPlanningByAgent error:", err);
    res.status(500).json({ message: err.message });
  }
};