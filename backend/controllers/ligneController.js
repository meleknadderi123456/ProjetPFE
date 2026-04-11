const db = require("../db");

// récupérer toutes les lignes
exports.getAllLignes = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM base_global.ligne");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur récupération lignes" });
  }
};

// ajouter ligne
exports.addLigne = async (req, res) => {
  try {
    const { code_ligne, lib_ligne } = req.body;

    if (!code_ligne || !lib_ligne) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires" });
    }

    await db.query(
  "INSERT INTO base_global.ligne (code_ligne, lib_ligne) VALUES (?,?)",
  [code_ligne, lib_ligne]
);

    res.json({ message: "Ligne ajoutée avec succès" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur ajout ligne" });
  }
};

// supprimer ligne
exports.deleteLigne = async (req, res) => {
  try {

    const code = req.params.code;

    await db.query(
  "DELETE FROM base_global.ligne WHERE code_ligne=?",
  [code]
);

    res.json({ message: "Ligne supprimée" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur suppression ligne" });
  }
};

// modifier ligne
exports.updateLigne = async (req,res)=>{
 try{

  const oldCode = req.params.code;
  const {code_ligne,lib_ligne} = req.body;

 await db.query(
  "UPDATE base_global.ligne SET code_ligne=?, lib_ligne=? WHERE code_ligne=?",
  [code_ligne, lib_ligne, oldCode]
);

  res.json({message:"Ligne modifiée"});

 }catch(err){
  console.error(err);
  res.status(500).json({message:"Erreur modification ligne"});
 }
};