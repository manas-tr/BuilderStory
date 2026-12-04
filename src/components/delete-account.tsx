"use client";
import { useState } from "react";
export function DeleteAccount() {
  const [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function remove() {
    setBusy(true);
    try {
      const r = await fetch("/api/account", { method: "DELETE" }),
        d = await r.json();
      if (!r.ok) throw new Error(d.error);
      window.location.assign("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete account.");
      setBusy(false);
    }
  }
  return (
    <div className="delete-account">
      {!confirm ? (
        <button className="button button-outline" onClick={() => setConfirm(true)}>
          Delete my Builder Story account
        </button>
      ) : (
        <>
          <p>Your story and account will be permanently deleted. This cannot be undone.</p>
          <div className="hero-actions">
            <button className="button button-danger" disabled={busy} onClick={remove}>
              {busy ? "Deleting…" : "Yes, delete my account"}
            </button>
            <button className="text-button" disabled={busy} onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </div>
        </>
      )}
      <p role="status">{error}</p>
    </div>
  );
}
