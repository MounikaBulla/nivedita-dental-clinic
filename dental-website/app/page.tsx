import Link from "next/link";
export default function Home() {
  return <main style={{maxWidth:900,margin:"70px auto",padding:24}}>
    <div style={{background:"white",padding:40,borderRadius:24,boxShadow:"0 12px 35px #134e4a12"}}>
      <p style={{color:"#0f766e",fontWeight:700,letterSpacing:2}}>NIVEDITA MULTISPECIALITY</p>
      <h1 style={{fontSize:"clamp(34px,6vw,58px)",margin:"12px 0"}}>A healthier smile starts here.</h1>
      <p style={{fontSize:18,lineHeight:1.7,color:"#526765"}}>Request your dental appointment online. Our clinic team will review your request and confirm your appointment.</p>
      <Link href="/appointments" style={{display:"inline-block",marginTop:20,background:"#0f766e",color:"white",padding:"14px 22px",borderRadius:10,fontWeight:700}}>Book an appointment</Link>
      <p style={{marginTop:28,color:"#64748b"}}>Please do not submit emergency dental concerns through this form. Contact local emergency services or a dental professional for urgent care.</p>
    </div>
  </main>;
}
