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
} from "lucide-react";

declare global {
  interface Window {
    tmimage: {
      load: (modelURL: string, metadataURL: string) => Promise<{
        getTotalClasses: () => number;
        predict: (canvas: HTMLCanvasElement) => Promise<Array<{ className: string; probability: number }>>;
      }>;
      Webcam: new (width: number, height: number, flip: boolean) => {
        setup: () => Promise<void>;
        play: () => Promise<void>;
        stop: () => void;
        update: () => void;
        canvas: HTMLCanvasElement;
      };
    };
  }
}

const MODEL_URL = "https://teachablemachine.withgoogle.com/models/n8x0rUYnE/";

const patients: Record<string, { name: string; tube: string; tubeColor: string; test: string; priority: string }> = {
  "101": {
    name: "أحمد السالم",
    tube: "Blue (PT/PTT)",
    tubeColor: "#3b82f6",
    test: "تحليل تخثر الدم",
    priority: "عاجل",
  },
  "102": {
    name: "سارة محمد",
    tube: "Red (Chemistry)",
    tubeColor: "#ef4444",
    test: "تحليل كيمياء الدم",
    priority: "روتيني",
  },
  "103": {
    name: "فهد العتيبي",
    tube: "Purple (CBC)",
    tubeColor: "#8b5cf6",
    test: "صورة الدم الكاملة",
    priority: "عاجل",
  },
  "104": {
    name: "نورة الزهراني",
    tube: "Green (Heparin)",
    tubeColor: "#22c55e",
    test: "تحليل الهرمونات",
    priority: "روتيني",
  },
};

type ScanResult = "success" | "error" | null;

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
  const [totalSamples, setTotalSamples] = useState(1847);
  const [errorsCount, setErrorsCount] = useState(12);

  const webcamRef = useRef<InstanceType<typeof window.tmimage.Webcam> | null>(null);
  const modelRef = useRef<Awaited<ReturnType<typeof window.tmimage.load>> | null>(null);
  const webcamContainerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);

  const stopCamera = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (webcamRef.current) {
      try { webcamRef.current.stop(); } catch (_) {}
      webcamRef.current = null;
    }
    if (webcamContainerRef.current) {
      const canvas = webcamContainerRef.current.querySelector("canvas");
      if (canvas) canvas.remove();
    }
    setCameraReady(false);
  }, []);

  const initCamera = useCallback(async () => {
    if (!window.tmimage) {
      setError("جاري تحميل نظام الذكاء الاصطناعي...");
      return;
    }
    setModelLoading(true);
    setError(null);
    setScanResult(null);
    try {
      stopCamera();
      const modelURL = MODEL_URL + "model.json";
      const metadataURL = MODEL_URL + "metadata.json";
      modelRef.current = await window.tmimage.load(modelURL, metadataURL);

      const webcam = new window.tmimage.Webcam(300, 300, true);
      await webcam.setup();
      await webcam.play();
      webcamRef.current = webcam;

      if (webcamContainerRef.current) {
        webcam.canvas.style.width = "100%";
        webcam.canvas.style.height = "100%";
        webcam.canvas.style.objectFit = "cover";
        webcamContainerRef.current.appendChild(webcam.canvas);
      }

      const loop = () => {
        webcam.update();
        animFrameRef.current = requestAnimationFrame(loop);
      };
      animFrameRef.current = requestAnimationFrame(loop);
      setCameraReady(true);
    } catch (err) {
      setError("تعذّر تشغيل الكاميرا. تأكد من منح الإذن للوصول إليها.");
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
      if (!cameraReady) initCamera();
    } else {
      setError("رقم الملف غير موجود. جرّب: 101، 102، 103، أو 104");
    }
  };

  const startScan = async () => {
    if (!modelRef.current || !webcamRef.current) return;
    setScanning(true);
    setScanResult(null);
    await new Promise((r) => setTimeout(r, 800));
    try {
      const prediction = await modelRef.current.predict(webcamRef.current.canvas);
      let top = prediction[0];
      prediction.forEach((p) => { if (p.probability > top.probability) top = p; });
      const prob = Math.round(top.probability * 100);
      setConfidence(prob);
      const isError = !(top.className.toLowerCase().includes("correct") || top.probability > 0.8);
      updateStats(isError);
      if (!isError) {
        setScanResult("success");
        setScanMessage("العينة مطابقة ومكتملة. جاري الإرسال للمختبر.");
      } else {
        playAlert();
        setScanResult("error");
        setScanMessage("العينة غير مطابقة أو الكمية غير كافية (QNS).");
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

  const playAlert = () => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (_) {}
  };

  const resetScan = () => {
    setScanResult(null);
    setScanMessage("");
    setConfidence(null);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!activePatient) return;
      if (e.key === "1") {
        updateStats(false);
        setConfidence(97);
        setScanResult("success");
        setScanMessage("العينة مطابقة ومكتملة. جاري الإرسال للمختبر.");
      } else if (e.key === "2") {
        updateStats(true);
        playAlert();
        setConfidence(18);
        setScanResult("error");
        setScanMessage("خطأ: لون الأنبوب غير مطابق للطلب!");
      } else if (e.key === "3") {
        updateStats(true);
        playAlert();
        setConfidence(31);
        setScanResult("error");
        setScanMessage("خطأ: نقص في كمية الدم (عينة QNS)");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activePatient]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  return (
    <div className="min-h-screen bg-background flex flex-col" dir="rtl">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground leading-tight">Smart Lab Guard</h1>
              <p className="text-xs text-muted-foreground leading-tight">نظام التحقق الذكي من العينات</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <Badge variant="outline" className="gap-1.5 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              نظام الذكاء الاصطناعي فعّال
            </Badge>
            <Badge variant="secondary" className="text-xs gap-1">
              <Activity className="w-3 h-3" />
              {totalSamples.toLocaleString("ar-EG")} فحص
            </Badge>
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
                  <span className="font-semibold text-sm">استدعاء المريض</span>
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
                    استدعاء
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
                    { key: "1", desc: "العينة مطابقة (نجاح)" },
                    { key: "2", desc: "لون الأنبوب خاطئ + تنبيه" },
                    { key: "3", desc: "نقص في الكمية QNS + تنبيه" },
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
                  <div ref={webcamContainerRef} className="w-full h-full" />
                  {!cameraReady && !modelLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-muted-foreground/10 flex items-center justify-center">
                        <Microscope className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground text-center px-4">
                        {activePatient ? "جاري تشغيل الكاميرا..." : "ادخل رقم ملف المريض لتشغيل الكاميرا"}
                      </p>
                    </div>
                  )}
                  {modelLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-sm">
                      <RefreshCw className="w-8 h-8 text-primary animate-spin" />
                      <p className="text-sm text-foreground font-medium">جاري تحميل نموذج الذكاء الاصطناعي...</p>
                    </div>
                  )}
                  {cameraReady && (
                    <div className="scan-line absolute w-full h-[3px] bg-primary/50 top-0 left-0 pointer-events-none z-10" />
                  )}
                </div>

                <div className="flex gap-2 w-full max-w-sm">
                  {!activePatient ? (
                    <Button disabled className="flex-1 gap-2" data-testid="button-scan-disabled">
                      <Scan className="w-4 h-4" />
                      ادخل رقم مريض أولاً
                    </Button>
                  ) : !cameraReady ? (
                    <Button
                      onClick={initCamera}
                      disabled={modelLoading}
                      className="flex-1 gap-2"
                      data-testid="button-init-camera"
                    >
                      <Camera className="w-4 h-4" />
                      {modelLoading ? "جاري التحميل..." : "تشغيل الكاميرا"}
                    </Button>
                  ) : (
                    <>
                      <Button
                        onClick={startScan}
                        disabled={scanning}
                        className="flex-1 gap-2"
                        data-testid="button-start-scan"
                      >
                        {scanning ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            جاري الفحص...
                          </>
                        ) : (
                          <>
                            <Scan className="w-4 h-4" />
                            إجراء الفحص البصري
                          </>
                        )}
                      </Button>
                      {scanResult && (
                        <Button
                          onClick={resetScan}
                          variant="outline"
                          size="icon"
                          data-testid="button-reset-scan"
                        >
                          <RefreshCw className="w-4 h-4" />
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

            <div className="grid grid-cols-3 gap-4">
              {[
                {
                  icon: Activity,
                  label: "عينات فُحصت",
                  value: totalSamples.toLocaleString("ar-EG"),
                  sub: "إجمالي",
                  color: "",
                },
                {
                  icon: AlertTriangle,
                  label: "أخطاء مكتشفة",
                  value: errorsCount.toLocaleString("ar-EG"),
                  sub: "تراكمي",
                  color: "text-destructive",
                },
                {
                  icon: TestTube,
                  label: "مؤشرات الأداء",
                  value: `${((totalSamples - errorsCount) / totalSamples * 100).toFixed(1)}%`,
                  sub: "نسبة النجاح",
                  color: "text-primary",
                },
              ].map((stat) => (
                <Card key={stat.label} data-testid={`card-stat-${stat.label}`}>
                  <CardContent className="pt-4 pb-4 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <stat.icon className="w-3.5 h-3.5" />
                      <span className="text-xs">{stat.label}</span>
                    </div>
                    <p className={`text-xl font-bold ${stat.color || "text-foreground"}`} dir="ltr">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border mt-auto bg-card">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-around gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Activity className="w-4 h-4 text-primary" />
            <span>مؤشرات الأداء:</span>
            <span className="text-primary">{((totalSamples - errorsCount) / totalSamples * 100).toFixed(1)}%</span>
          </div>
          <div className="w-px h-4 bg-border hidden sm:block" />
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Microscope className="w-4 h-4 text-primary" />
            <span>إجمالي الفحوصات:</span>
            <span className="text-primary">{totalSamples.toLocaleString("ar-EG")}</span>
          </div>
          <div className="w-px h-4 bg-border hidden sm:block" />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4" />
            <span>فريق مدير المختبرات</span>
          </div>
        </div>
      </footer>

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
      `}</style>
    </div>
  );
}
