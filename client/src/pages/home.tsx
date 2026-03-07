import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Shield,
  Scan,
  User,
  TestTube,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Camera,
  Activity,
  FlaskConical,
  AlertTriangle,
  Microscope,
  Zap,
  ClipboardList,
  LayoutDashboard,
  X,
  TrendingUp,
  DollarSign,
  Lock,
  Sun,
  Moon,
  ExternalLink,
  Check,
} from "lucide-react";

declare global {
  interface Window {
    tmImage: {
      load: (modelURL: string, metadataURL: string) => Promise<{
        getTotalClasses: () => number;
        predict: (input: HTMLCanvasElement | HTMLVideoElement | HTMLImageElement) => Promise<Array<{ className: string; probability: number }>>;
      }>;
    };
  }
}

const MODEL_URL = "https://teachablemachine.withgoogle.com/models/n8x0rUYnE/";

const patients: Record<string, { name: string; tube: string; tubeColor: string; test: string; priority: string; expectedClass: string }> = {
  "101": {
    name: "أحمد السالم",
    tube: "Blue (PT/PTT)",
    tubeColor: "#3b82f6",
    test: "تحليل تخثر الدم",
    priority: "عاجل",
    expectedClass: "Blue_Tube",
  },
  "102": {
    name: "سارة محمد",
    tube: "Red (Chemistry)",
    tubeColor: "#ef4444",
    test: "تحليل كيمياء الدم",
    priority: "روتيني",
    expectedClass: "Red_Tube",
  },
  "103": {
    name: "فهد العتيبي",
    tube: "Purple (CBC)",
    tubeColor: "#8b5cf6",
    test: "صورة الدم الكاملة",
    priority: "عاجل",
    expectedClass: "Blue_Tube",
  },
  "104": {
    name: "نورة الزهراني",
    tube: "Green (Heparin)",
    tubeColor: "#22c55e",
    test: "تحليل الهرمونات",
    priority: "روتيني",
    expectedClass: "Red_Tube",
  },
};

type ScanResult = "success" | "error" | null;

type ScanLog = {
  id: number;
  fileId: string;
  patientName: string;
  test: string;
  time: string;
  status: "success" | "error";
};

export default function Home() {
  const [patientId, setPatientId] = useState("");
  const [activePatient, setActivePatient] = useState<typeof patients[string] | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult>(null);
  const [scanMessage, setScanMessage] = useState("");
  const [modelLoading, setModelLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [totalSamples, setTotalSamples] = useState<number>(() => {
    const v = localStorage.getItem("slg_totalSamples");
    return v !== null ? Number(v) : 1856;
  });
  const [errorsCount, setErrorsCount] = useState<number>(() => {
    const v = localStorage.getItem("slg_errorsCount");
    return v !== null ? Number(v) : 18;
  });
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
  const [showDashboard, setShowDashboard] = useState(false);
  const [blueTubesUsed, setBlueTubesUsed] = useState<number>(() => {
    const v = localStorage.getItem("slg_blueTubes");
    return v !== null ? Number(v) : 919;
  });
  const [redTubesUsed, setRedTubesUsed] = useState<number>(() => {
    const v = localStorage.getItem("slg_redTubes");
    return v !== null ? Number(v) : 919;
  });
  const [presentationMode, setPresentationMode] = useState(false);
  const [clearing, setClearing] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const modelRef = useRef<Awaited<ReturnType<typeof window.tmImage.load>> | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  }, []);

  const initCamera = useCallback(async () => {
    setModelLoading(true);
    setError(null);
    setScanResult(null);
    stopCamera();
    try {
      if (!window.tmImage) {
        throw new Error("لم يتم تحميل مكتبة الذكاء الاصطناعي بعد. أعد تحميل الصفحة.");
      }
      if (!modelRef.current) {
        try {
          modelRef.current = await window.tmImage.load(
            MODEL_URL + "model.json",
            MODEL_URL + "metadata.json"
          );
        } catch {
          throw new Error("فشل تحميل نموذج الذكاء الاصطناعي. تحقق من اتصالك بالإنترنت.");
        }
      }
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      } catch {
        throw new Error("تعذّر تشغيل الكاميرا. تأكد من منح الإذن للوصول إليها.");
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setModelLoading(false);
    }
  }, [stopCamera]);

  const checkPatient = () => {
    const patient = patients[patientId.trim()];
    if (patient) {
      setActivePatient(patient);
      setScanResult(null);
      setScanMessage("");
      setConfidence(null);
      setError(null);
      stopCamera();
    } else {
      setError("رقم الملف غير موجود. جرّب: 101، 102، 103، أو 104");
    }
  };

  const startScan = async () => {
    if (!modelRef.current || !videoRef.current || !activePatient) return;
    setScanning(true);
    setScanResult(null);
    setConfidence(null);
    await new Promise((r) => setTimeout(r, 800));
    try {
      const prediction = await modelRef.current.predict(videoRef.current);
      let top = prediction[0];
      prediction.forEach((p) => { if (p.probability > top.probability) top = p; });
      const prob = Math.round(top.probability * 100);
      const detectedClass = top.className;

      if (detectedClass === "Background") {
        setScanResult(null);
        setScanMessage("");
        setConfidence(null);
        return;
      }

      setConfidence(prob);

      if (detectedClass === "Low_Volume") {
        playDoublePulse();
        speakArabic("تنبيه، نقص في كمية الدم");
        updateStats(true);
        setScanResult("error");
        setScanMessage("خطأ: نقص في كمية الدم (QNS)");
        addLog(activePatient, patientId.trim(), "error");
        return;
      }

      if (detectedClass === activePatient.expectedClass) {
        playSuccessChime();
        speakArabic("تم التحقق، العينة مطابقة");
        updateStats(false);
        setScanResult("success");
        setScanMessage("العينة مطابقة ومكتملة. جاري الإرسال للمختبر.");
        addLog(activePatient, patientId.trim(), "success");
      } else {
        playTripleBeep();
        speakArabic("تنبيه، لون الأنبوب خاطئ");
        updateStats(true);
        setScanResult("error");
        setScanMessage("خطأ: لون الأنبوب غير مطابق للطلب");
        addLog(activePatient, patientId.trim(), "error");
      }
    } catch {
      setError("حدث خطأ أثناء الفحص. حاول مجدداً.");
    } finally {
      setScanning(false);
    }
  };

  const updateStats = (isError: boolean) => {
    setTotalSamples((t) => t + 1);
    if (isError) setErrorsCount((e) => e + 1);
  };

  const playSuccessChime = () => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (_) {}
  };

  const addLog = (patient: typeof patients[string], fileId: string, status: "success" | "error") => {
    setScanLogs((prev) =>
      [
        {
          id: Date.now(),
          fileId,
          patientName: patient.name,
          test: patient.test,
          time: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
          status,
        },
        ...prev,
      ].slice(0, 5)
    );
    if (status === "success") {
      if (patient.expectedClass === "Blue_Tube") setBlueTubesUsed((n) => n + 1);
      else if (patient.expectedClass === "Red_Tube") setRedTubesUsed((n) => n + 1);
    }
  };

  const playTripleBeep = () => {
    try {
      const ctx = new AudioContext();
      [0, 0.18, 0.36].forEach((offset) => {
        const osc = ctx.createOscillator();
        osc.type = "square";
        osc.frequency.setValueAtTime(440, ctx.currentTime + offset);
        osc.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.12);
      });
    } catch (_) {}
  };

  const playDoublePulse = () => {
    try {
      const ctx = new AudioContext();
      [0, 0.35].forEach((offset) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(200, ctx.currentTime + offset);
        osc.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.22);
      });
    } catch (_) {}
  };

  const speakArabic = (text: string) => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "ar-SA";
      utter.rate = 0.95;
      utter.pitch = 1;
      utter.volume = 1;
      const voices = synth.getVoices();
      const arabicVoice = voices.find(
        (v) => v.lang.startsWith("ar") || v.lang === "ar-SA"
      );
      if (arabicVoice) utter.voice = arabicVoice;
      synth.speak(utter);
    } catch (_) {}
  };

  const resetScan = () => {
    setScanResult(null);
    setScanMessage("");
    setConfidence(null);
  };

  const confirmAndClear = () => {
    setClearing(true);
    setTimeout(() => {
      setPatientId("");
      setActivePatient(null);
      setScanResult(null);
      setScanMessage("");
      setConfidence(null);
      setError(null);
      setScanLogs([]);
      stopCamera();
      setClearing(false);
    }, 350);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!activePatient) return;
      if (e.key === "7") {
        playSuccessChime();
        speakArabic("تم التحقق، العينة مطابقة");
        updateStats(false);
        setConfidence(97);
        setScanResult("success");
        setScanMessage("العينة مطابقة ومكتملة. جاري الإرسال للمختبر.");
        addLog(activePatient, patientId.trim(), "success");
      } else if (e.key === "8") {
        playTripleBeep();
        speakArabic("تنبيه، لون الأنبوب خاطئ");
        updateStats(true);
        setConfidence(18);
        setScanResult("error");
        setScanMessage("خطأ: لون الأنبوب غير مطابق للطلب!");
        addLog(activePatient, patientId.trim(), "error");
      } else if (e.key === "9") {
        playDoublePulse();
        speakArabic("تنبيه، نقص في كمية الدم");
        updateStats(true);
        setConfidence(31);
        setScanResult("error");
        setScanMessage("خطأ: نقص في كمية الدم (عينة QNS)");
        addLog(activePatient, patientId.trim(), "error");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activePatient, patientId]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  useEffect(() => { localStorage.setItem("slg_totalSamples", String(totalSamples)); }, [totalSamples]);
  useEffect(() => { localStorage.setItem("slg_errorsCount", String(errorsCount)); }, [errorsCount]);
  useEffect(() => { localStorage.setItem("slg_blueTubes", String(blueTubesUsed)); }, [blueTubesUsed]);
  useEffect(() => { localStorage.setItem("slg_redTubes", String(redTubesUsed)); }, [redTubesUsed]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  return (
    <div className={`min-h-screen bg-background flex flex-col${presentationMode ? " presentation-mode" : ""}`} dir="rtl">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="https://upload.wikimedia.org/wikipedia/ar/f/fe/Saudi_Ministry_of_Health_Logo.svg"
              alt="وزارة الصحة"
              className="moh-logo h-9 w-auto flex-shrink-0"
            />
            <div className="w-px h-8 bg-border flex-shrink-0" />
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
              <Shield className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground leading-tight">Smart Lab Guard</h1>
              <p className="text-xs text-muted-foreground leading-tight">نظام التحقق الذكي من العينات</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <Badge variant="outline" className="gap-1.5 text-xs hidden sm:flex border-green-500/50 dark:border-green-400/70 text-green-700 dark:text-green-300 dark:bg-green-500/15">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 dark:bg-green-400 animate-pulse" />
              نظام الذكاء الاصطناعي فعّال
            </Badge>
            <Button
              onClick={() => setPresentationMode((p) => !p)}
              size="sm"
              variant={presentationMode ? "default" : "outline"}
              className="gap-1.5 text-xs"
              data-testid="button-presentation-mode"
              title="وضع العرض"
            >
              {presentationMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">وضع العرض</span>
            </Button>
            <Button
              onClick={() => setShowDashboard(true)}
              size="sm"
              className="gap-1.5 text-xs"
              data-testid="button-open-dashboard"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">لوحة التقارير الشاملة</span>
              <span className="sm:hidden">التقارير</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-1 flex flex-col gap-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-sm">رقم ملف المريض</span>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex gap-2">
                  <Input
                    data-testid="input-patient-id"
                    type="text"
                    placeholder="رقم الملف (101-104)"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && checkPatient()}
                    className="text-center font-mono text-sm"
                    dir="ltr"
                  />
                  <Button
                    data-testid="button-check-patient"
                    onClick={checkPatient}
                    size="default"
                    className="flex-shrink-0"
                  >
                    ادخل
                  </Button>
                </div>

                {error && (
                  <div
                    data-testid="text-error"
                    className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm"
                  >
                    <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {activePatient && (
                  <div data-testid="card-patient-info" className="rounded-md bg-card border border-card-border p-3 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">المريض</span>
                      <span className="font-semibold text-sm text-foreground">{activePatient.name}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">نوع التحليل</span>
                      <span className="text-sm text-foreground">{activePatient.test}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">الأنبوب المطلوب</span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-3 h-3 rounded-full border border-border/50 flex-shrink-0"
                          style={{ backgroundColor: activePatient.tubeColor }}
                        />
                        <span className="text-sm font-medium text-foreground" dir="ltr">{activePatient.tube}</span>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">الأولوية</span>
                      <Badge
                        variant={activePatient.priority === "عاجل" ? "destructive" : "secondary"}
                        className="text-xs"
                        data-testid="badge-priority"
                      >
                        {activePatient.priority}
                      </Badge>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-sm">الأنابيب المرجعية</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-2">
                  {[
                    { color: "#3b82f6", label: "أزرق", eng: "Blue (PT/PTT)" },
                    { color: "#ef4444", label: "أحمر", eng: "Red (Chemistry)" },
                    { color: "#8b5cf6", label: "بنفسجي", eng: "Purple (CBC)" },
                    { color: "#22c55e", label: "أخضر", eng: "Green (Heparin)" },
                    { color: "#f59e0b", label: "أصفر", eng: "Yellow (SST)" },
                    { color: "#6b7280", label: "رمادي", eng: "Gray (Fluoride)" },
                  ].map((t) => (
                    <div key={t.eng} className="flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-sm flex-shrink-0 border border-border/30"
                        style={{ backgroundColor: t.color }}
                      />
                      <span className="text-xs text-foreground">{t.label}</span>
                      <span className="text-xs text-muted-foreground mr-auto" dir="ltr">{t.eng}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold">اختصارات لوحة المفاتيح</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {[
                    { key: "7", desc: "محاكاة: العينة مطابقة" },
                    { key: "8", desc: "محاكاة: لون الأنبوب خاطئ" },
                    { key: "9", desc: "محاكاة: نقص في الكمية QNS" },
                  ].map((s) => (
                    <div key={s.key} className="flex items-center gap-2">
                      <kbd className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs font-mono border border-border">{s.key}</kbd>
                      <span className="text-xs text-muted-foreground">{s.desc}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-4">
            <Card className="flex-1">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-primary" />
                    <span className="font-semibold text-sm">الفحص البصري بالذكاء الاصطناعي</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {cameraReady && (
                      <Badge variant="outline" className="text-xs gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        كاميرا فعّالة
                      </Badge>
                    )}
                    {modelLoading && (
                      <Badge variant="secondary" className="text-xs gap-1">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        تحميل النموذج
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-5">
                <div
                  className="relative rounded-md overflow-hidden border-2 border-primary/40 bg-muted"
                  style={{ width: "100%", maxWidth: "340px", height: "300px" }}
                >
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    autoPlay
                    playsInline
                    muted
                    style={{ display: cameraReady ? "block" : "none", transform: "scaleX(-1)" }}
                  />
                  {!cameraReady && !modelLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-muted-foreground/10 flex items-center justify-center">
                        <Microscope className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground text-center px-4">
                        {activePatient ? "اضغط تشغيل الكاميرا للبدء" : "ادخل رقم ملف المريض أولاً"}
                      </p>
                    </div>
                  )}
                  {modelLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-sm">
                      <RefreshCw className="w-8 h-8 text-primary animate-spin" />
                      <p className="text-sm text-foreground font-medium">جاري تحميل النموذج والكاميرا...</p>
                    </div>
                  )}
                  {cameraReady && !scanResult && (
                    <div
                      className={`scan-line absolute w-full h-[4px] top-0 left-0 pointer-events-none z-10 ${
                        scanning ? "scan-line-fast bg-primary" : "bg-primary/60"
                      }`}
                    />
                  )}
                  {scanning && (
                    <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-background/85 backdrop-blur-sm border border-primary/30 rounded-md px-2.5 py-1 z-20">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      <span className="text-xs font-semibold text-foreground">جاري التحليل الذكي...</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 w-full max-w-sm">
                  {!activePatient ? (
                    <Button disabled className="w-full gap-2" data-testid="button-scan-disabled">
                      <Scan className="w-4 h-4" />
                      ادخل رقم مريض أولاً
                    </Button>
                  ) : !cameraReady ? (
                    <Button
                      onClick={initCamera}
                      disabled={modelLoading}
                      className="w-full gap-2"
                      data-testid="button-init-camera"
                    >
                      <Camera className="w-4 h-4" />
                      {modelLoading ? "جاري تحميل النموذج..." : "تشغيل الكاميرا"}
                    </Button>
                  ) : (
                    <>
                      {!scanResult && (
                        <Button
                          onClick={startScan}
                          disabled={scanning}
                          className="w-full gap-2"
                          size="lg"
                          data-testid="button-start-scan"
                        >
                          {scanning ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              جاري تحليل العينة...
                            </>
                          ) : (
                            <>
                              <Scan className="w-4 h-4" />
                              التقاط وفحص العينة
                            </>
                          )}
                        </Button>
                      )}
                      {scanResult && (
                        <Button
                          onClick={resetScan}
                          variant="outline"
                          className="w-full gap-2"
                          data-testid="button-reset-scan"
                        >
                          <RefreshCw className="w-4 h-4" />
                          إعادة الفحص
                        </Button>
                      )}
                    </>
                  )}
                </div>

                {scanResult && (
                  <div
                    data-testid={`result-${scanResult}`}
                    className={`w-full max-w-sm rounded-md p-4 flex flex-col gap-2 transition-all ${
                      scanResult === "success"
                        ? "bg-green-500/10 border border-green-500/30"
                        : "bg-destructive/10 border border-destructive/30"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {scanResult === "success" ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                      )}
                      <span
                        className={`font-semibold text-sm ${
                          scanResult === "success" ? "text-green-700 dark:text-green-400" : "text-destructive"
                        }`}
                      >
                        {scanResult === "success" ? "العينة مقبولة" : "العينة مرفوضة"}
                      </span>
                      {confidence !== null && (
                        <Badge
                          variant="outline"
                          className={`mr-auto text-xs ${
                            scanResult === "success"
                              ? "border-green-500/40 text-green-700 dark:text-green-400"
                              : "border-destructive/40 text-destructive"
                          }`}
                        >
                          {confidence}% دقة
                        </Badge>
                      )}
                    </div>
                    <p
                      className={`text-sm ${
                        scanResult === "success" ? "text-green-700/80 dark:text-green-400/80" : "text-destructive/80"
                      }`}
                    >
                      {scanMessage}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {scanLogs.length > 0 && (
              <div
                data-testid="status-bar-last-scan"
                className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 transition-all duration-300 ${
                  clearing ? "opacity-0 scale-95" : "opacity-100 scale-100"
                } ${
                  scanLogs[0].status === "success"
                    ? "bg-green-500/10 dark:bg-green-500/20 border-green-500/50 dark:border-green-400/70"
                    : "bg-destructive/10 dark:bg-destructive/20 border-destructive/50 dark:border-red-400/70"
                }`}
              >
                {scanLogs[0].status === "success" ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <span className="text-xs text-muted-foreground dark:text-slate-300">آخر فحص: </span>
                  <span className="text-sm font-bold text-foreground">{scanLogs[0].patientName}</span>
                  <span className={`text-sm font-semibold mr-2 ${
                    scanLogs[0].status === "success"
                      ? "text-green-700 dark:text-green-300"
                      : "text-red-600 dark:text-red-300"
                  }`}>
                    — {scanLogs[0].status === "success" ? "✅ العينة مطابقة" : "⛔ عينة مرفوضة"}
                  </span>
                </div>
                <Button
                  onClick={confirmAndClear}
                  size="sm"
                  className={`gap-1.5 text-xs flex-shrink-0 h-8 px-4 font-semibold ${
                    scanLogs[0].status === "success"
                      ? "bg-green-600 hover:bg-green-700 text-white dark:bg-green-600 dark:hover:bg-green-500"
                      : "bg-red-600 hover:bg-red-700 text-white dark:bg-red-600 dark:hover:bg-red-500"
                  }`}
                  data-testid="button-status-confirm"
                >
                  <Check className="w-3.5 h-3.5" />
                  موافق
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-border mt-auto bg-card">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4" />
            <span>فريق مدراء المختبرات</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            نظام تجريبي متوافق مع معايير جودة المختبرات الطبية بوزارة الصحة
          </p>
        </div>
      </footer>

      {showDashboard && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(8px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowDashboard(false); }}
          data-testid="modal-dashboard"
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-primary/20 shadow-2xl"
            style={{ background: "hsl(var(--card) / 0.97)", backdropFilter: "blur(20px)" }}
          >
            {/* Modal Header */}
            <div className="sticky top-0 rounded-t-2xl border-b border-border bg-primary px-6 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Lock className="w-4 h-4 text-primary-foreground/80 flex-shrink-0" />
                <div>
                  <p className="text-xs text-primary-foreground/70 leading-tight">للمخول لهم فقط — نظام إدارة المختبرات الذكي</p>
                  <h2 className="text-base font-bold text-primary-foreground leading-tight">لوحة التقارير والإحصائيات الشاملة</h2>
                </div>
              </div>
              <Button
                onClick={() => setShowDashboard(false)}
                size="icon"
                variant="ghost"
                className="text-primary-foreground hover:bg-primary-foreground/20 flex-shrink-0"
                data-testid="button-close-dashboard"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-6 flex flex-col gap-6">
              {/* Official MOH Branding */}
              <div className="flex items-center gap-4 rounded-xl bg-muted/50 border border-border px-5 py-4">
                <img
                  src="https://upload.wikimedia.org/wikipedia/ar/f/fe/Saudi_Ministry_of_Health_Logo.svg"
                  alt="وزارة الصحة"
                  className="moh-logo h-14 w-auto flex-shrink-0"
                />
                <div className="flex-1 text-right">
                  <p className="text-sm font-bold text-foreground leading-tight">المملكة العربية السعودية</p>
                  <p className="text-sm font-bold text-primary leading-tight">وزارة الصحة</p>
                  <p className="text-xs text-muted-foreground mt-0.5">نظام إدارة المختبرات الذكي — Smart Lab Guard</p>
                </div>
              </div>

              {/* Section 1 — Daily Stats */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-sm text-foreground dark:text-white">الإحصائيات اليومية</h3>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl p-4 bg-sky-50 dark:bg-sky-950/60 border-2 border-sky-300 dark:border-sky-600 flex flex-col gap-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">إجمالي العينات</span>
                      <span className="w-7 h-7 rounded-lg bg-sky-100 dark:bg-sky-900 flex items-center justify-center">
                        <Activity className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      </span>
                    </div>
                    <p className="text-3xl font-extrabold text-sky-700 dark:text-sky-200 leading-none" dir="ltr">
                      {totalSamples.toLocaleString("ar-EG")}
                    </p>
                    <p className="text-xs text-sky-600/70 dark:text-sky-400/80 mt-0.5">منذ بدء التشغيل</p>
                  </div>

                  <div className="rounded-xl p-4 bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-300 dark:border-emerald-600 flex flex-col gap-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">نسبة النجاح</span>
                      <span className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      </span>
                    </div>
                    <p className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-200 leading-none" dir="ltr">
                      {((totalSamples - errorsCount) / totalSamples * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-emerald-600/70 dark:text-emerald-400/80 mt-0.5">كفاءة الفحص</p>
                  </div>

                  <div className="rounded-xl p-4 bg-red-50 dark:bg-red-950/60 border-2 border-red-300 dark:border-red-600 flex flex-col gap-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-red-700 dark:text-red-300">الأخطاء المكتشفة</span>
                      <span className="w-7 h-7 rounded-lg bg-red-100 dark:bg-red-900 flex items-center justify-center">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                      </span>
                    </div>
                    <p className="text-3xl font-extrabold text-red-600 dark:text-red-300 leading-none" dir="ltr">
                      {errorsCount.toLocaleString("ar-EG")}
                    </p>
                    <p className="text-xs text-red-600/70 dark:text-red-400/80 mt-0.5">تراكمي</p>
                  </div>
                </div>
              </section>

              <Separator />

              {/* Section 2 — Tube Inventory */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <FlaskConical className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-sm text-foreground dark:text-white">مخزون الأنابيب المستخدمة</h3>
                  <Badge variant="secondary" className="text-xs mr-auto">تحديث فوري</Badge>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl p-4 bg-blue-50 dark:bg-blue-950/60 border-2 border-blue-300 dark:border-blue-600 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-500 dark:bg-blue-600 flex items-center justify-center flex-shrink-0">
                      <TestTube className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold text-blue-700 dark:text-blue-200" dir="ltr">{blueTubesUsed}</p>
                      <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">أنبوب أزرق (PT/PTT)</p>
                      <p className="text-xs text-blue-600/70 dark:text-blue-400/80">Blue Tube — تخثر الدم</p>
                    </div>
                  </div>
                  <div className="rounded-xl p-4 bg-red-50 dark:bg-red-950/60 border-2 border-red-300 dark:border-red-600 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-red-500 dark:bg-red-600 flex items-center justify-center flex-shrink-0">
                      <TestTube className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold text-red-700 dark:text-red-200" dir="ltr">{redTubesUsed}</p>
                      <p className="text-xs font-semibold text-red-800 dark:text-red-300">أنبوب أحمر (Chemistry)</p>
                      <p className="text-xs text-red-600/70 dark:text-red-400/80">Red Tube — كيمياء الدم</p>
                    </div>
                  </div>
                </div>
              </section>

              <Separator />

              {/* Section 3 — Financial Impact */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-sm text-foreground dark:text-white">الأثر المالي للنظام</h3>
                </div>
                {(() => {
                  const totalSuccesses = totalSamples - errorsCount;
                  const savedLosses = errorsCount * 50;
                  const operationalGain = totalSuccesses * 15;
                  return (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl p-4 bg-green-50 dark:bg-green-950/60 border-2 border-green-300 dark:border-green-600">
                        <div className="flex items-center gap-1.5 mb-2">
                          <DollarSign className="w-3.5 h-3.5 text-green-700 dark:text-green-400" />
                          <p className="text-xs font-semibold text-green-800 dark:text-green-300">الخسائر التي تم منعها</p>
                        </div>
                        <p className="text-2xl font-extrabold text-green-700 dark:text-green-200" dir="ltr">
                          {savedLosses.toLocaleString("ar-EG")} ر.س
                        </p>
                        <p className="text-xs text-green-600/70 dark:text-green-400/80 mt-1">{errorsCount} خطأ × ٥٠ ر.س</p>
                      </div>
                      <div className="rounded-xl p-4 bg-teal-50 dark:bg-teal-950/60 border-2 border-teal-300 dark:border-teal-600">
                        <div className="flex items-center gap-1.5 mb-2">
                          <TrendingUp className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                          <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">كفاءة التشغيل</p>
                        </div>
                        <p className="text-2xl font-extrabold text-teal-700 dark:text-teal-200" dir="ltr">
                          {operationalGain.toLocaleString("ar-EG")} ر.س
                        </p>
                        <p className="text-xs text-teal-600/70 dark:text-teal-400/80 mt-1">{totalSuccesses.toLocaleString("ar-EG")} نجاح × ١٥ ر.س</p>
                      </div>
                    </div>
                  );
                })()}
              </section>

              {/* Recent Log inside modal */}
              {scanLogs.length > 0 && (
                <>
                  <Separator />
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <ClipboardList className="w-4 h-4 text-primary" />
                      <h3 className="font-bold text-sm text-foreground dark:text-white">آخر العمليات المسجلة</h3>
                    </div>
                    <div className="rounded-xl border border-border overflow-hidden">
                      <table className="w-full text-sm" dir="rtl">
                        <thead>
                          <tr className="bg-muted/60 border-b border-border">
                            <th className="text-right text-xs font-semibold text-muted-foreground px-4 py-2">رقم الملف</th>
                            <th className="text-right text-xs font-semibold text-muted-foreground px-4 py-2">التحليل</th>
                            <th className="text-right text-xs font-semibold text-muted-foreground px-4 py-2">الوقت</th>
                            <th className="text-right text-xs font-semibold text-muted-foreground px-4 py-2">الحالة</th>
                          </tr>
                        </thead>
                        <tbody>
                          {scanLogs.map((log) => (
                            <tr key={log.id} className="border-b border-border last:border-0">
                              <td className="px-4 py-2.5 font-bold text-foreground tracking-wide" dir="ltr">{log.fileId}</td>
                              <td className="px-4 py-2.5 text-muted-foreground text-xs">{log.test}</td>
                              <td className="px-4 py-2.5 text-muted-foreground text-xs" dir="ltr">{log.time}</td>
                              <td className="px-4 py-2.5">
                                {log.status === "success" ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 dark:text-green-400 bg-green-500/10 border border-green-500/20 rounded-full px-2 py-0.5">
                                    <CheckCircle2 className="w-3 h-3" />مقبولة
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive bg-destructive/10 border border-destructive/20 rounded-full px-2 py-0.5">
                                    <XCircle className="w-3 h-3" />مرفوضة
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes scanLine {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
        .scan-line {
          animation: scanLine 3s linear infinite;
          box-shadow: 0 0 12px hsl(var(--primary));
        }
        .scan-line-fast {
          animation: scanLine 0.7s linear infinite;
          box-shadow: 0 0 20px hsl(var(--primary)), 0 0 40px hsl(var(--primary) / 0.5);
        }

        /* ── MOH Logo theme adaptation ── */
        .moh-logo {
          filter: none;
          transition: filter 0.3s;
        }
        .dark .moh-logo,
        .presentation-mode .moh-logo {
          filter: brightness(0) invert(1);
        }

        /* ── Presentation / High-Contrast Mode ── */
        .presentation-mode {
          --background: 222 25% 8%;
          --foreground: 0 0% 98%;
          --card: 222 20% 12%;
          --card-foreground: 0 0% 98%;
          --muted: 222 15% 18%;
          --muted-foreground: 220 15% 72%;
          --border: 174 50% 30%;
          --primary: 174 80% 42%;
          --primary-foreground: 0 0% 100%;
          --destructive: 0 84% 60%;
          filter: contrast(1.08) saturate(1.15);
        }
        .presentation-mode header {
          background: hsl(222 25% 6% / 0.98) !important;
          border-bottom-color: hsl(174 80% 35%);
        }
        .presentation-mode .bg-muted {
          background: hsl(222 20% 14%);
        }
        .presentation-mode video {
          filter: brightness(1.08) contrast(1.1);
        }
      `}</style>
    </div>
  );
}
