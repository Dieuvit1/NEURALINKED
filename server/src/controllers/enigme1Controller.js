import { db } from "../config/database.js";

// 🔹 Récupère l'énigme 1 pour une partie donnée
export const getEnigme1 = async (req, res, next) => {
  try {
    const { code } = req.params;

    const [[row]] = await db.query(
      `SELECT p.id AS id_partie, e.*
       FROM Partie p
       JOIN Enigme e ON e.ordre = p.enigme_courante
       WHERE p.code = ? AND e.ordre = 1`,
      [code]
    );

    if (!row) return res.status(404).json({ message: "Énigme 1 introuvable pour cette partie." });

    res.json({
      id: row.id,
      titre: row.titre,
      description: row.description,
      type: row.type,
      ordre: row.ordre,
      points_max: row.points_max,
      temps_limite: row.temps_limite,
      solutions: JSON.parse(row.solution || "[]"),
    });
  } catch (err) {
    next(err);
  }
};

// 🔹 Vérifie la réponse donnée par le joueur
export const submitAnswerEnigme1 = async (req, res, next) => {
  try {
    const { code } = req.params;
    const { reponse } = req.body;
    if (!reponse) return res.status(400).json({ message: "Réponse manquante" });

    const [[row]] = await db.query(
      `SELECT p.id AS id_partie, e.id AS id_enigme, e.solution
       FROM Partie p
       JOIN Enigme e ON e.ordre = p.enigme_courante
       WHERE p.code = ? AND e.ordre = 1`,
      [code]
    );

    if (!row) return res.status(404).json({ message: "Partie ou énigme introuvable" });

    const normalize = (str) =>
      str.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

    const solutions = JSON.parse(row.solution || "[]");
    const isValid = solutions.some(
      (s) => normalize(s) === normalize(reponse)
    );

    res.json({ success: isValid });
  } catch (err) {
    next(err);
  }
};
