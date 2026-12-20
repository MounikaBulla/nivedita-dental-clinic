"use client";
import { useEffect, useState, FormEvent } from "react";
const treatments = ["General Checkup", "Teeth Cleaning", "Toothache Consultation", "Root Canal Consultation", "Tooth Extraction", "Braces Consultation", "Teeth Whitening", "Other"];
export default function AppointmentsPage() {
  const [today, setToday] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { const d = new Date(); const local = new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); setToday(local); }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const formElement = e.currentTarget; setBusy(true); setMessage(""); setError("");
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/appointments", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to book appointment.");
      setMessage("Your appointment request has been submitted. The clinic will contact you to confirm it.");
      formElement.reset();
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  const field: React.CSSProperties = { width:"100%",padding:12,border:"1px solid #cbd5e1",borderRadius:9,marginTop:6,background:"white" };
  const label: React.CSSProperties = { display:"block",fontWeight:600,marginBottom:14 };
  return <main style={{maxWidth:760,margin:"36px auto",padding:20}}><a href="/" style={{color:"#0f766e",fontWeight:700}}>← Home</a><section style={{background:"white",padding:28,borderRadius:18,marginTop:18,boxShadow:"0 8px 30px #134e4a10"}}>
    <h1 style={{marginTop:0}}>Book an Appointment</h1><p style={{color:"#64748b"}}>Enter your details and preferred appointment time.</p>
    {message && <p role="status" style={{background:"#dcfce7",color:"#166534",padding:12,borderRadius:8}}>{message}</p>}{error && <p role="alert" style={{background:"#fee2e2",color:"#991b1b",padding:12,borderRadius:8}}>{error}</p>}
    <form onSubmit={submit}>
      <label style={label}>Patient name<input style={field} name="patientName" required maxLength={100} autoComplete="name" /></label>
      <label style={label}>Email<input style={field} name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label style={label}>Phone number<input style={field} name="phone" type="tel" required maxLength={25} autoComplete="tel" /></label>
      <label style={label}>Treatment<select style={field} name="treatment" required defaultValue=""><option value="" disabled>Select treatment</option>{treatments.map(t=><option key={t}>{t}</option>)}</select></label>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:14}}>
        <label style={label}>Preferred date<input style={field} name="appointmentDate" type="date" required min={today || undefined} /></label>
        <label style={label}>Preferred time<select style={field} name="appointmentTime" required defaultValue=""><option value="" disabled>Select time</option>{["09:00 AM","10:00 AM","11:00 AM","12:00 PM","02:00 PM","03:00 PM","04:00 PM","05:00 PM","06:00 PM"].map(t=><option key={t}>{t}</option>)}</select></label>
      </div>
      <label style={label}>Notes (optional)<textarea style={{...field,minHeight:90}} name="notes" maxLength={1000} placeholder="Briefly describe your concern" /></label>
      <button disabled={busy} style={{background:busy?"#94a3b8":"#0f766e",color:"white",padding:"14px 20px",border:0,borderRadius:10,fontWeight:700,cursor:busy?"wait":"pointer",width:"100%"}}>{busy?"Submitting…":"Request appointment"}</button>
    </form>
  </section></main>;
}
