import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const [, navigate] = useLocation();

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100 flex items-center justify-center px-4 py-12"
      dir="rtl"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden">

        <img
          src="https://images.unsplash.com/photo-1581092580491-9457a22ec26f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.0.3&q=80&w=750"
          alt="مختبر طبي"
          className="w-full h-44 object-cover"
        />

        <img
          src="https://cdn-icons-png.flaticon.com/512/3303/3303891.png"
          alt=""
          aria-hidden="true"
          className="absolute top-2 left-2 w-20 h-20 opacity-10 pointer-events-none select-none"
        />

        <div className="px-10 py-8 text-center flex flex-col items-center gap-5">

          <div className="flex flex-col items-center gap-1">
            <h1 className="text-5xl font-extrabold text-[#1e3a5f] tracking-tight">
              TubeCheck
            </h1>
            <h3 className="text-lg font-normal text-[#4a6fa5]">
              نظام ذكي للتحقق من أنابيب سحب الدم
            </h3>
          </div>

          <p className="text-[#333] text-lg leading-relaxed">
            مسح بسيط يمنع أخطاء عينات الدم.
          </p>

          <p className="text-[#444] leading-8 text-base">
            تشير الدراسات إلى أن{" "}
            <span className="font-bold text-[#2e86de]">
              حوالي ٧٠–٧٥٪ من أخطاء عينات الدم
            </span>{" "}
            تحدث أثناء مرحلة سحب العينة، مثل استخدام الأنبوب الخاطئ أو عدم
            تعبئته بالمستوى الصحيح. هذا يؤدي إلى هدر الوقت والموارد، وقد
            يضطر المريض لإعادة سحب العينة.
          </p>

          <p className="text-[#444] leading-8 text-base">
            يقوم{" "}
            <span className="font-bold text-[#2e86de]">TubeCheck</span>{" "}
            بمسح أنبوب سحب الدم والتأكد فورًا من اللون الصحيح ومستوى التعبئة
            المناسب قبل وصول العينة إلى المختبر.
          </p>

          <p className="text-xl font-bold text-[#1e3a5f] mt-1">
            سريع. بسيط. موثوق.
          </p>

          <Button
            onClick={() => navigate("/app")}
            data-testid="button-start-app"
            className="mt-2 px-14 h-14 text-lg font-bold rounded-xl bg-[#2e86de] hover:bg-[#1b4f72] text-white shadow-md transition-all duration-300 hover:scale-105 active:scale-100"
          >
            ابدأ الفحص
          </Button>

          <p className="text-xs text-slate-400 mt-1">
            Smart Lab Guard · وزارة الصحة السعودية
          </p>

        </div>
      </div>
    </div>
  );
}
