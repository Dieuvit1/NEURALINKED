import express from "express";
import bcrypt from "bcrypt";
import { db } from "../db/connection.js";

const router = express.Router();

router.get("/ping", (_req, res) => res.json({ ok: true, from: "users" }));

router.post("/register", async (req, res) => {
  const { pseudo, email, mot_de_passe } = req.body || {};
  if (!pseudo || !email || !mot_de_passe)
    return res.status(400).json({ ok:false, error:"Champs manquants" });

  try {
    const hash = await bcrypt.hash(mot_de_passe, 10);
    await db.query(
      "INSERT INTO utilisateur (pseudo,email,mot_de_passe) VALUES (?,?,?)",
      [pseudo.trim(), email.trim().toLowerCase(), hash]
    );
    const [rows] = await db.query(
      "SELECT id,pseudo,email FROM utilisateur WHERE email=?",
      [email.trim().toLowerCase()]
    );
    res.json({ ok:true, user: rows[0] });
  } catch (e) {
    return res.status(e.code === "ER_DUP_ENTRY" ? 409 : 500)
      .json({ ok:false, error: e.code === "ER_DUP_ENTRY" ? "Pseudo ou email déjà utilisés" : e.message });
  }
});

router.post("/login", async (req, res) => {
  const { email, mot_de_passe } = req.body || {};
  if (!email || !mot_de_passe)
    return res.status(400).json({ ok:false, error:"Champs manquants" });

  const [rows] = await db.query("SELECT * FROM utilisateur WHERE email=?", [email.trim().toLowerCase()]);
  if (!rows.length) return res.status(404).json({ ok:false, error:"Email inconnu" });

  const ok = await bcrypt.compare(mot_de_passe, rows[0].mot_de_passe);
  if (!ok) return res.status(401).json({ ok:false, error:"Mot de passe incorrect" });

  res.json({ ok:true, user:{ id: rows[0].id, pseudo: rows[0].pseudo, email: rows[0].email } });
});

export default router;
