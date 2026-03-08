import { useLocation } from "wouter";

export default function Landing() {
  const [, navigate] = useLocation();

  return (
    <div dir="rtl" style={{
      margin: 0,
      fontFamily: '"Segoe UI", Tahoma, Arial, sans-serif',
      color: "#f7fbff",
      background: `
        radial-gradient(circle at 15% 18%, rgba(67,231,255,0.10), transparent 18%),
        radial-gradient(circle at 82% 12%, rgba(84,168,255,0.15), transparent 24%),
        radial-gradient(circle at 70% 72%, rgba(54,214,124,0.08), transparent 18%),
        linear-gradient(135deg, #04111f, #081a30 38%, #0d2747 70%, #10345d)`,
      minHeight: "100vh",
      overflowX: "hidden",
      position: "relative",
    }}>

      {/* Grid overlay */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        background: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
        maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0.05))",
      }} />

      <div style={{ maxWidth: 1220, margin: "auto", padding: "0 16px", position: "relative", zIndex: 2 }}>

        {/* NAV */}
        <div style={{ padding: "20px 0" }}>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            gap: 16, padding: "14px 18px", border: "1px solid rgba(255,255,255,0.10)",
            borderRadius: 22, background: "rgba(255,255,255,0.04)",
            backdropFilter: "blur(14px)", boxShadow: "0 24px 80px rgba(0,0,0,0.38)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 16, display: "grid", placeItems: "center",
                fontSize: 24,
                background: "linear-gradient(135deg, rgba(67,231,255,0.22), rgba(84,168,255,0.18))",
                border: "1px solid rgba(255,255,255,0.14)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), 0 10px 24px rgba(0,0,0,0.22)",
              }}>🧪</div>
              <div>
                <p style={{ margin: 0, fontSize: 20, fontWeight: 900, letterSpacing: "-0.3px" }}>Smart Lab Guard</p>
                <p style={{ margin: "3px 0 0", color: "#b6c7df", fontSize: 13 }}>نظام ذكي للتحقق من أنابيب سحب الدم</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" as const }}>
              {[
                { label: "كيف يعمل", href: "#how" },
                { label: "الأثر", href: "#impact" },
                { label: "ابدأ الفحص", href: "/app" },
              ].map(({ label, href }) => (
                <a key={label} href={href}
                  onClick={href === "/app" ? (e) => { e.preventDefault(); navigate("/app"); } : undefined}
                  style={{
                    color: "#f7fbff", textDecoration: "none", padding: "10px 14px",
                    borderRadius: 14, fontSize: 14, background: "rgba(255,255,255,0.04)",
                    border: "1px solid transparent", transition: "0.25s ease",
                  }}
                  onMouseEnter={e => {
                    (e.target as HTMLElement).style.borderColor = "rgba(67,231,255,0.22)";
                    (e.target as HTMLElement).style.background = "rgba(255,255,255,0.07)";
                  }}
                  onMouseLeave={e => {
                    (e.target as HTMLElement).style.borderColor = "transparent";
                    (e.target as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                  }}
                >{label}</a>
              ))}
            </div>
          </div>
        </div>

        {/* HERO */}
        <section style={{ minHeight: "calc(100vh - 100px)", display: "flex", alignItems: "center", padding: "30px 0 60px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.08fr 0.92fr", gap: 40, alignItems: "center", width: "100%" }}>

            {/* Left */}
            <div>
              {/* Eyebrow */}
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 16px",
                borderRadius: 999, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)",
                color: "#b6c7df", fontSize: 14, backdropFilter: "blur(10px)",
                boxShadow: "0 24px 80px rgba(0,0,0,0.38)", marginBottom: 18,
              }}>
                <span style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: "linear-gradient(135deg, #43e7ff, #36d67c)",
                  boxShadow: "0 0 18px rgba(67,231,255,0.9)",
                  animation: "pulse 1.8s infinite ease-in-out", display: "inline-block",
                }} />
                حل ذكي لتقليل أخطاء العينات قبل وصولها إلى المختبر
              </div>

              {/* Stat card */}
              <div style={{
                position: "relative", overflow: "hidden", borderRadius: 32,
                border: "1px solid rgba(255,255,255,0.10)",
                background: "linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.03))",
                padding: "24px 26px", boxShadow: "0 24px 80px rgba(0,0,0,0.38)", marginBottom: 22,
              }}>
                <div style={{
                  position: "absolute", top: "-30%", left: "-10%", width: 260, height: 260,
                  background: "radial-gradient(circle, rgba(67,231,255,0.16), transparent 65%)",
                  filter: "blur(8px)", pointerEvents: "none",
                }} />
                <p style={{ margin: 0, fontSize: "clamp(64px, 10vw, 120px)", fontWeight: 900, lineHeight: 0.95, letterSpacing: -3 }}>
                  70–<span style={{ color: "#ff5b5b", textShadow: "0 0 28px rgba(255,91,91,0.22)" }}>75%</span>
                </p>
                <p style={{ margin: "12px 0 0", color: "#b6c7df", fontSize: "clamp(17px,1.8vw,22px)", lineHeight: 1.8 }}>
                  من أخطاء عينات الدم تحدث أثناء سحب العينة
                </p>
              </div>

              {/* Headline */}
              <h1 style={{ margin: "0 0 14px", fontSize: "clamp(30px,3.2vw,50px)", lineHeight: 1.28, fontWeight: 900, letterSpacing: "-0.6px" }}>
                خطأ بسيط في أنبوب الدم قد يغيّر <strong style={{ color: "#ffffff" }}>نتيجة المريض</strong>.
              </h1>

              {/* Description */}
              <p style={{ margin: "0 0 26px", color: "#b6c7df", fontSize: "clamp(18px,1.7vw,23px)", lineHeight: 1.95, maxWidth: 700 }}>
                <span style={{ display: "block", color: "#86c8ff", fontWeight: 900, fontSize: "1.05em", marginBottom: 5 }}>
                  Smart Lab Guard
                </span>
                يكتشف الخطأ قبل وصول العينة إلى المختبر، عبر فحص ذكي وسريع يساعد
                على التحقق من الأنبوب ومؤشرات السلامة الأساسية قبل اعتماد العينة.
              </p>

              {/* Buttons */}
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" as const, marginBottom: 16 }}>
                <button onClick={() => navigate("/app")} style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  gap: 10, padding: "16px 26px", borderRadius: 18, fontSize: 17, fontWeight: 900,
                  color: "white", border: "none", cursor: "pointer",
                  background: "linear-gradient(135deg, #159bff, #39d2ff)",
                  boxShadow: "0 16px 34px rgba(21,155,255,0.35), inset 0 1px 0 rgba(255,255,255,0.28)",
                  transition: "0.25s ease",
                }}
                  onMouseEnter={e => { (e.target as HTMLElement).style.transform = "translateY(-2px)"; (e.target as HTMLElement).style.filter = "brightness(1.05)"; }}
                  onMouseLeave={e => { (e.target as HTMLElement).style.transform = "none"; (e.target as HTMLElement).style.filter = "none"; }}
                  data-testid="button-start-app"
                >ابدأ الفحص</button>
                <a href="#how" style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  gap: 10, padding: "16px 26px", borderRadius: 18, fontSize: 17, fontWeight: 900,
                  color: "#f7fbff", textDecoration: "none",
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)",
                  backdropFilter: "blur(10px)", transition: "0.25s ease",
                }}>استكشف كيف يعمل</a>
              </div>

              {/* Mini pills */}
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" as const, color: "#9fb4d0", fontSize: 14 }}>
                {["فحص سريع", "تحقق ذكي", "تقليل إعادة السحب"].map(t => (
                  <span key={t} style={{ padding: "10px 14px", borderRadius: 999, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>{t}</span>
                ))}
              </div>
            </div>

            {/* Right — Scanner visual */}
            <div style={{ position: "relative", minHeight: 690, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Halo */}
              <div style={{
                position: "absolute", width: 560, height: 560, borderRadius: "50%",
                background: "radial-gradient(circle, rgba(67,231,255,0.14), rgba(84,168,255,0.08) 38%, transparent 67%)",
                filter: "blur(10px)", pointerEvents: "none",
              }} />

              {/* Floating chips */}
              {[
                { text: "AI Verification Active", style: { top: 70, right: 8 } },
                { text: "Tube Status: Valid", style: { bottom: 130, left: 0 } },
                { text: "Pre-Lab Safety Check", style: { top: 220, left: -18 } },
              ].map(({ text, style: pos }) => (
                <div key={text} style={{
                  position: "absolute", padding: "11px 15px", borderRadius: 16,
                  background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
                  backdropFilter: "blur(14px)", boxShadow: "0 24px 80px rgba(0,0,0,0.38)",
                  fontSize: 13, color: "#ddf6ff", zIndex: 9,
                  animation: "floatY 4s ease-in-out infinite",
                  ...pos,
                }}>{text}</div>
              ))}

              {/* Scanner box */}
              <div style={{
                position: "relative", width: "min(100%, 500px)", aspectRatio: "0.88/1",
                padding: 24, borderRadius: 38,
                background: "linear-gradient(145deg, rgba(210,230,255,0.22), rgba(255,255,255,0.05))",
                border: "1px solid rgba(255,255,255,0.16)",
                boxShadow: "0 28px 90px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.24)",
                backdropFilter: "blur(8px)", zIndex: 5,
              }}>
                {/* Scanner inner */}
                <div style={{
                  position: "relative", width: "100%", height: "100%", overflow: "hidden",
                  borderRadius: 28,
                  background: "radial-gradient(circle at 50% 0%, rgba(67,231,255,0.12), transparent 30%), linear-gradient(180deg, #0c1728, #09111d)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}>
                  {/* Grid overlay inside scanner */}
                  <div style={{
                    position: "absolute", inset: 0, pointerEvents: "none",
                    background: "linear-gradient(rgba(255,255,255,0.032) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.032) 1px, transparent 1px)",
                    backgroundSize: "24px 24px", opacity: 0.65,
                  }} />
                  {/* Bottom glow */}
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 140, background: "linear-gradient(to top, rgba(84,168,255,0.09), transparent)", pointerEvents: "none" }} />

                  {/* Scan frame corners */}
                  <div style={{ position: "absolute", inset: "13% 18%", zIndex: 4 }}>
                    {[
                      { style: { top: 0, left: 0, borderTop: "4px solid #7ff1ff", borderLeft: "4px solid #7ff1ff", borderTopLeftRadius: 10 } },
                      { style: { top: 0, right: 0, borderTop: "4px solid #7ff1ff", borderRight: "4px solid #7ff1ff", borderTopRightRadius: 10 } },
                      { style: { bottom: 0, left: 0, borderBottom: "4px solid #7ff1ff", borderLeft: "4px solid #7ff1ff", borderBottomLeftRadius: 10 } },
                      { style: { bottom: 0, right: 0, borderBottom: "4px solid #7ff1ff", borderRight: "4px solid #7ff1ff", borderBottomRightRadius: 10 } },
                    ].map((c, i) => (
                      <span key={i} style={{ position: "absolute", width: 48, height: 48, filter: "drop-shadow(0 0 12px rgba(127,241,255,0.95))", ...c.style }} />
                    ))}
                  </div>

                  {/* Scan line */}
                  <div style={{
                    position: "absolute", left: "8%", right: "8%", top: "20%", height: 4,
                    borderRadius: 999,
                    background: "linear-gradient(90deg, transparent, #47dbff, #bbf8ff, #47dbff, transparent)",
                    boxShadow: "0 0 24px rgba(71,219,255,0.95)",
                    animation: "scanMove 2.8s ease-in-out infinite alternate", zIndex: 5,
                  }} />

                  {/* Blood tube */}
                  <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 102, height: 382, zIndex: 7, display: "flex", flexDirection: "column", alignItems: "center" }}>
                    {/* Cap */}
                    <div style={{
                      width: 88, height: 74, borderRadius: "20px 20px 10px 10px",
                      background: "repeating-linear-gradient(90deg, #8f57cb 0 6px, #a66ce5 6px 12px)",
                      boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.15), 0 10px 18px rgba(0,0,0,0.28)",
                      border: "1px solid rgba(255,255,255,0.24)",
                    }} />
                    {/* Glass */}
                    <div style={{
                      position: "relative", width: 74, height: 285, marginTop: -4,
                      borderRadius: "0 0 32px 32px", overflow: "hidden",
                      background: "linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0.13))",
                      border: "2px solid rgba(255,255,255,0.34)",
                      boxShadow: "inset 0 0 18px rgba(255,255,255,0.12)",
                    }}>
                      {/* Glass shine */}
                      <div style={{ position: "absolute", top: 0, left: 10, width: 13, height: "100%", background: "linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0.05))", opacity: 0.7 }} />
                      {/* Blood */}
                      <div style={{
                        position: "absolute", left: 0, right: 0, bottom: 0, height: "76%",
                        background: "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.28), transparent 14%), linear-gradient(180deg, #ff7e7e, #da2525 42%, #8a0f17 100%)",
                        borderRadius: "18px 18px 24px 24px",
                        boxShadow: "inset 0 10px 18px rgba(255,255,255,0.12)",
                      }} />
                    </div>
                  </div>

                  {/* Check mark */}
                  <div style={{
                    position: "absolute", right: 38, bottom: 84, width: 92, height: 92,
                    borderRadius: "50%", background: "linear-gradient(180deg, #63e47c, #1fb44e)",
                    boxShadow: "0 14px 30px rgba(31,180,78,0.38)", border: "4px solid rgba(255,255,255,0.18)",
                    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 8,
                  }}>
                    <span style={{ color: "white", fontSize: 50, fontWeight: 900, transform: "translateY(-2px)", lineHeight: 1 }}>✓</span>
                  </div>

                  {/* Metrics */}
                  <div style={{ position: "absolute", bottom: 16, left: 18, right: 18, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, zIndex: 8 }}>
                    {[
                      { b: "Color Check", s: "Verified" },
                      { b: "Fill Level", s: "Within Range" },
                      { b: "Lab Ready", s: "Approved" },
                    ].map(({ b, s }) => (
                      <div key={b} style={{ padding: "12px 10px", borderRadius: 16, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)", textAlign: "center", backdropFilter: "blur(10px)" }}>
                        <b style={{ display: "block", fontSize: 13, color: "#e9f8ff", marginBottom: 4 }}>{b}</b>
                        <span style={{ fontSize: 12, color: "#a8bfdc" }}>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>
      </div>

      {/* HOW IT WORKS */}
      <section id="how" style={{ padding: "36px 0 90px" }}>
        <div style={{ maxWidth: 1220, margin: "auto", padding: "0 16px", position: "relative", zIndex: 2 }}>
          <h2 style={{ textAlign: "center", margin: "0 0 12px", fontSize: "clamp(30px,3vw,44px)", fontWeight: 900, letterSpacing: "-0.4px" }}>كيف يعمل</h2>
          <p style={{ maxWidth: 780, margin: "0 auto 34px", textAlign: "center", color: "#b6c7df", fontSize: 18, lineHeight: 1.95 }}>
            تجربة بسيطة وواضحة تساعد على التحقق من سلامة الأنبوب قبل انتقال العينة،
            لتقليل الأخطاء ورفع جودة الإجراء منذ البداية.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {[
              { icon: "📷", en: "Scan", ar: "مسح الأنبوب بالكاميرا", desc: "التقاط صورة سريعة للأنبوب كخطوة أولى لبدء الفحص والتحقق." },
              { icon: "🩸", en: "Verify", ar: "التحقق من اللون الصحيح", desc: "مطابقة خصائص الأنبوب مع النوع المتوقع قبل وصول العينة للمختبر." },
              { icon: "📊", en: "Validate", ar: "التحقق من مستوى التعبئة", desc: "التأكد من أن مستوى العينة مناسب لتقليل احتمالية إعادة السحب." },
            ].map(({ icon, en, ar, desc }) => (
              <div key={en} style={{
                position: "relative", overflow: "hidden",
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)",
                borderRadius: 28, padding: "26px 22px", backdropFilter: "blur(14px)",
                boxShadow: "0 24px 80px rgba(0,0,0,0.38)", transition: "0.25s ease",
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-5px)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(67,231,255,0.28)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.10)"; }}
              >
                <div style={{
                  width: 68, height: 68, borderRadius: 20, display: "grid", placeItems: "center",
                  fontSize: 30, margin: "0 auto 16px",
                  background: "linear-gradient(135deg, rgba(84,168,255,0.20), rgba(67,231,255,0.15))",
                  border: "1px solid rgba(255,255,255,0.12)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18)",
                }}>{icon}</div>
                <h3 style={{ margin: "0 0 8px", textAlign: "center", fontSize: 28 }}>{en}</h3>
                <span style={{ display: "block", textAlign: "center", color: "#e5eefb", fontSize: 18, fontWeight: 800, marginBottom: 10 }}>{ar}</span>
                <p style={{ margin: 0, textAlign: "center", color: "#b6c7df", lineHeight: 1.85, fontSize: 15 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section id="impact" style={{ padding: "0 0 90px" }}>
        <div style={{ maxWidth: 1220, margin: "auto", padding: "0 16px", position: "relative", zIndex: 2 }}>
          <h2 style={{ textAlign: "center", margin: "0 0 12px", fontSize: "clamp(30px,3vw,44px)", fontWeight: 900, letterSpacing: "-0.4px" }}>الأثر المتوقع</h2>
          <p style={{ maxWidth: 780, margin: "0 auto 34px", textAlign: "center", color: "#b6c7df", fontSize: 18, lineHeight: 1.95 }}>
            خطوة وقائية بسيطة قبل المختبر، لكن أثرها كبير على جودة العينة وتجربة المريض.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 20 }}>
            {[
              { title: "تقليل الأخطاء", desc: "خفض أخطاء أنابيب العينات قبل اعتمادها أو إرسالها للمختبر" },
              { title: "تقليل إعادة السحب", desc: "تقليل الحاجة لإعادة الإجراء على المريض وتوفير الوقت والجهد" },
            ].map(({ title, desc }) => (
              <div key={title} style={{
                position: "relative", overflow: "hidden", minHeight: 210, borderRadius: 38,
                background: `radial-gradient(circle at 18% 20%, rgba(84,168,255,0.18), transparent 24%),
                  radial-gradient(circle at 82% 18%, rgba(67,231,255,0.16), transparent 26%),
                  rgba(255,255,255,0.05)`,
                border: "1px solid rgba(255,255,255,0.10)", boxShadow: "0 24px 80px rgba(0,0,0,0.38)",
                backdropFilter: "blur(14px)",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                textAlign: "center", padding: 20,
              }}>
                <h4 style={{ margin: "0 0 10px", fontSize: "clamp(34px,4vw,56px)", fontWeight: 900, letterSpacing: "-0.5px" }}>{title}</h4>
                <p style={{ margin: 0, color: "#b6c7df", fontSize: 21, lineHeight: 1.8, maxWidth: "90%" }}>{desc}</p>
              </div>
            ))}
          </div>
          <p style={{ textAlign: "center", color: "#8ea6c5", fontSize: 14, marginTop: 24 }}>
            Smart Lab Guard — وزارة الصحة السعودية
          </p>
        </div>
      </section>

      <style>{`
        @keyframes pulse {
          0%,100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.25); opacity: 0.7; }
        }
        @keyframes scanMove {
          from { top: 22%; }
          to { top: 74%; }
        }
        @keyframes floatY {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @media (max-width: 980px) {
          .hero-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
