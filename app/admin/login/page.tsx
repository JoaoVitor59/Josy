"use client";

import { useState } from "react";

export default function Login() {
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="admin login">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const r = await fetch("/api/admin/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password }),
          });
          setBusy(false);
          if (r.ok) window.location.href = "/admin";
          else setErr("Senha incorreta. Tente de novo.");
        }}
      >
        <h1>Painel do corretor</h1>
        <p style={{ margin: 0, color: "#6b6f78", fontSize: 14 }}>Entre para cadastrar e editar os imóveis do site.</p>
        <label className="field">
          Senha
          <input type="password" autoFocus autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {err && <div className="err" role="alert">{err}</div>}
        <button className="btn btn-gold" disabled={busy || !password}>{busy ? "Entrando…" : "Entrar"}</button>
      </form>
    </main>
  );
}
