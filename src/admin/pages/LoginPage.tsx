"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, LogIn, User } from "lucide-react";
import { toast } from "sonner";
import { useAdminAuth } from "../store";
import { navigate } from "@/hooks/useHashRoute";
import { Logo } from "@/components/common/Logo";
import { Ornament } from "@/components/common/Ornament";

const demoUsers = [
  { username: "owner", label: "مالك المتجر — كل الصلاحيات" },
  { username: "manager", label: "مدير — كل شيء عدا الإعدادات" },
  { username: "orders", label: "مسؤول الطلبات — الطلبات والعملاء" },
  { username: "stock", label: "مسؤول المخزون — المنتجات والمخزون" },
];

export function LoginPage() {
  const login = useAdminAuth((s) => s.login);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      await login(username.trim(), password);
      toast.success("أهلاً بك في لوحة تحكم بن السرايا");
      navigate({ page: "admin-dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-midnight px-4 py-10">
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] pattern-arabesque-dark" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-32 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-brand-gold/10 blur-[130px]" aria-hidden="true" />

      <div className="relative grid w-full max-w-4xl gap-8 lg:grid-cols-[1fr_400px]">
        {/* التعريف */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="hidden flex-col justify-center lg:flex"
        >
          <Logo size={72} priority />
          <h1 className="mt-8 font-display text-4xl font-bold leading-snug text-brand-softwhite">
            لوحة تحكم
            <br />
            <span className="text-gold-shimmer">إدارة الأعمال</span>
          </h1>
          <Ornament className="mt-5 !justify-start" width={190} />
          <p className="mt-5 max-w-md text-sm leading-loose text-brand-ivory/65">
            إدارة المنتجات والطلبات والمخزون والعملاء والعروض والتقارير — كل
            حاجة عن قهوتك في مكان واحد، وبصلاحيات محكمة لكل عضو في الفريق.
          </p>
          <div className="mt-8 space-y-2.5">
            {[
              "مزامنة فورية مع موقع المتجر",
              "صلاحيات مُنفَّذة على الخادم",
              "تقارير وتحليلات من بيانات حقيقية",
            ].map((point) => (
              <p key={point} className="flex items-center gap-2.5 text-sm font-semibold text-brand-ivory/75">
                <span className="inline-block size-1.5 rotate-45 bg-brand-gold" />
                {point}
              </p>
            ))}
          </div>
        </motion.div>

        {/* نموذج الدخول */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="rounded-3xl border border-brand-gold/25 bg-brand-softwhite p-8 shadow-luxe"
        >
          <div className="mb-6 flex flex-col items-center gap-3 text-center lg:hidden">
            <Logo size={56} withWordmark={false} priority />
          </div>
          <h2 className="text-center font-display text-2xl font-bold text-brand-midnight">
            تسجيل الدخول
          </h2>
          <p className="mt-1.5 text-center text-xs font-semibold text-brand-midnight/50">
            أدخل بياناتك للوصول إلى لوحة التحكم
          </p>

          <form onSubmit={submit} className="mt-7 flex flex-col gap-4" noValidate>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-extrabold text-brand-midnight">اسم المستخدم</span>
              <span className="relative">
                <User className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-brand-midnight/35" />
                <input
                  type="text"
                  dir="ltr"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="owner"
                  autoComplete="username"
                  required
                  className="input-luxe w-full rounded-xl border border-brand-royal/20 bg-white py-3 pl-4 pr-11 text-start text-sm font-bold text-brand-midnight placeholder:font-normal placeholder:text-brand-midnight/30 focus-visible:outline-none"
                />
              </span>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-extrabold text-brand-midnight">كلمة المرور</span>
              <span className="relative">
                <Lock className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-brand-midnight/35" />
                <input
                  type={showPass ? "text" : "password"}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="input-luxe w-full rounded-xl border border-brand-royal/20 bg-white py-3 pl-11 pr-11 text-start text-sm font-bold text-brand-midnight placeholder:font-normal placeholder:text-brand-midnight/30 focus-visible:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-midnight/35 transition-colors hover:text-brand-royal"
                >
                  {showPass ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
                </button>
              </span>
            </label>

            {error && (
              <p role="alert" className="rounded-xl bg-[#b3413b]/8 px-4 py-2.5 text-center text-sm font-bold text-[#b3413b]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold py-3.5 text-base font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110 disabled:opacity-60"
            >
              <LogIn className="size-5" />
              {loading ? "جاري التحقق..." : "دخول"}
            </button>
          </form>

          {/* بيانات تجريبية */}
          <div className="mt-7 rounded-2xl border border-dashed border-brand-royal/25 bg-brand-ivory/60 p-4">
            <p className="text-center text-[11px] font-extrabold text-brand-royal">
              حسابات تجريبية — كلمة المرور للجميع: <span dir="ltr">سرايا2026</span>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {demoUsers.map((u) => (
                <button
                  key={u.username}
                  onClick={() => {
                    setUsername(u.username);
                    setPassword("سرايا2026");
                  }}
                  title={u.label}
                  className="num rounded-lg border border-brand-royal/15 bg-white px-2 py-1.5 text-xs font-extrabold text-brand-royal transition-colors hover:border-brand-gold hover:bg-brand-gold/10"
                  dir="ltr"
                >
                  {u.username}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
