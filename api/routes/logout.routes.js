import express from "express";
const router = express.Router();

router.post("/logout", (req, res) => {
  res.clearCookie("token", { httpOnly: true, sameSite: "lax", secure: false, path: "/" });
  return res.json({ ok: true });
});

export default router;
