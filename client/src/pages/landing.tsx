import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Scan, ShieldCheck, Zap, FlaskConical } from "lucide-react";

export default function Landing() {
  const [, navigate] = useLocation();

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 flex flex-col items-center justify-center px-6 py-16"
      dir="rtl"
    >
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-10">

        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex items-center justify-center w-20 h-20 rounded-2xl bg-teal-500/20 border-2 border-teal-400/40 shadow-lg shadow-teal-900/40">
            <FlaskConical className="w-10 h-10 text-teal-400" />
          </div>
          <div>
            <h1 className="text-5xl font-extrabold text-white tracking-tight leading-tight">
              Smart Lab Guard
            </h1>
            <p className="text-teal-300 text-lg font-medium mt-2">
              نظام ذكي للتحقق من أنابيب سحب الدم
            </p>
          </div>
        </div>

        <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm flex flex-col gap-6 text-right">
          <p className="text-slate-200 text-lg leading-relaxed">
            مسح بسيط يمنع أخطاء عينات الدم قبل وصولها إلى المختبر.
          </p>
          <p className="text-slate-300 leading-8">
            تشير الدراسات إلى أن{" "}
            <span className="font-bold text-teal-300">
              حوالي ٧٠–٧٥٪ من أخطاء عينات الدم
            </span>{" "}
            تحدث أثناء مرحلة سحب العينة، مثل استخدام الأنبوب الخاطئ أو عدم
            تعبئة الأنبوب بالمستوى الصحيح. وهذا قد يؤدي إلى هدر الوقت
            والموارد، وقد يضطر المريض لإعادة سحب العينة مرة أخرى.
          </p>
          <p className="text-slate-300 leading-8">
            يقوم{" "}
            <span className="font-bold text-white">Smart Lab Guard</span>{" "}
            بمسح أنبوب سحب الدم والتأكد فورًا من اللون الصحيح ومستوى التعبئة
            المناسب قبل وصول العينة إلى المختبر.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 w-full">
          {[
            { icon: Zap, label: "سريع", sub: "نتيجة فورية" },
            { icon: Scan, label: "بسيط", sub: "مسح بالكاميرا" },
            { icon: ShieldCheck, label: "موثوق", sub: "ذكاء اصطناعي" },
          ].map(({ icon: Icon, label, sub }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-4 text-center"
            >
              <Icon className="w-6 h-6 text-teal-400" />
              <p className="text-white font-bold text-sm">{label}</p>
              <p className="text-slate-400 text-xs">{sub}</p>
            </div>
          ))}
        </div>

        <Button
          onClick={() => navigate("/app")}
          size="lg"
          data-testid="button-start-app"
          className="w-full max-w-xs h-14 text-lg font-bold rounded-xl bg-teal-500 hover:bg-teal-400 text-white shadow-lg shadow-teal-900/50 transition-all hover:scale-105 active:scale-100"
        >
          ابدأ الفحص
        </Button>

        <p className="text-slate-500 text-xs">
          Smart Lab Guard — نظام إدارة المختبرات الذكي · وزارة الصحة السعودية
        </p>
      </div>
    </div>
  );
}
