import express from "express";
import { db } from "../db/connection.js";

const router = express.Router();

// Route de test
router.get("/ping", (_req, res) => res.json({ ok: true, from: "games" }));

// Génération d’un code de partie
const ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeCode = (n = 6) =>
  Array.from({ length: n }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join("");

// Créer une partie (statut = lobby)
router.post("/", async (_req, res) => {
  const code = makeCode(6);
  try {
    await db.query('INSERT INTO partie (code, statut) VALUES (?, "lobby")', [code]);
    res.json({ ok: true, code });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Rejoindre une partie (capacité max 5)
router.post("/join", async (req, res) => {
  const { code, userId } = req.body || {};
  if (!code || !userId) return res.status(400).json({ ok: false, error: "code et userId requis" });

  const [pRows] = await db.query("SELECT id, statut FROM partie WHERE code=?", [code]);
  if (!pRows.length) return res.status(404).json({ ok: false, error: "Partie introuvable" });
  const partie = pRows[0];
  if (partie.statut !== "lobby") return res.status(400).json({ ok: false, error: "Partie déjà lancée" });

  const [[{ n }]] = await db.query("SELECT COUNT(*) AS n FROM joueur_partie WHERE id_partie=?", [partie.id]);
  if (n >= 5) return res.status(403).json({ ok: false, error: "Partie complète" });

  await db.query(
    "INSERT IGNORE INTO joueur_partie (id_partie, id_utilisateur) VALUES (?, ?)",
    [partie.id, userId]
  );

  res.json({ ok: true, code });
});

// Démarrer la partie
router.post("/start", async (req, res) => {
  const { code } = req.body || {};
  if (!code) return res.status(400).json({ ok: false, error: "code requis" });

  const [pRows] = await db.query("SELECT id, statut FROM partie WHERE code=?", [code]);
  if (!pRows.length) return res.status(404).json({ ok: false, error: "Partie introuvable" });
  const p = pRows[0];
  if (p.statut !== "lobby") return res.status(400).json({ ok: false, error: "Déjà démarrée" });

  await db.query('UPDATE partie SET statut="en_cours", date_debut=NOW() WHERE id=?', [p.id]);
  res.json({ ok: true });
});

// État de la partie
router.get("/state/:code", async (req, res) => {
  const code = req.params.code;
  const [pRows] = await db.query(
    "SELECT id, code, statut, date_debut, date_fin FROM partie WHERE code=?",
    [code]
  );
  if (!pRows.length) return res.status(404).json({ ok: false, error: "Partie introuvable" });
  const p = pRows[0];

  const [players] = await db.query(
    `SELECT u.id, u.pseudo
     FROM joueur_partie jp
     JOIN utilisateur u ON u.id = jp.id_utilisateur
     WHERE jp.id_partie = ?`,
    [p.id]
  );
  res.json({ ok: true, partie: p, players });
});

export default router;
