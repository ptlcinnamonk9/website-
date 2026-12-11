"use client";
import { useState } from "react";
import { signOut } from "next-auth/react";

export function ProfileForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const [value, setValue] = useState(phone);
  const [savedValue, setSavedValue] = useState(phone);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function savePhone() {
    setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/phone", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: value }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Something went wrong.");
      setSavedValue(value.trim()); setNotice("Mobile number saved.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  return <section className="panel"><h2>Your details</h2><div className="profile-avatar">{name.trim().charAt(0).toUpperCase()}</div><div className="profile-name">{name}</div><div className="profile-email">{email}</div><div className="profile-field"><label htmlFor="profile-phone">Mobile number</label><input id="profile-phone" type="tel" value={value} onChange={e => setValue(e.target.value)} placeholder="+94 77 123 4567" /></div>{notice && <div className="form-message" style={{ marginTop: 12, background: notice.includes("saved") ? "#eaf2e7" : "#faeae4", color: "#315439" }}>{notice}</div>}<div className="profile-actions"><button className="button" type="button" disabled={busy || !value.trim() || value.trim() === savedValue} onClick={savePhone}>{busy ? "Saving…" : "Save mobile number"}</button></div><p className="form-note">We use your number to coordinate bookings. We won’t share it.</p><button className="text-link" style={{ marginTop: 18, border: 0, background: "none", padding: 0, color: "#73796d" }} onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button></section>;
}
