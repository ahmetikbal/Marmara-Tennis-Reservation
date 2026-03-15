"use client";

import { useTransition } from "react";
import { loginAction } from "@/app/actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const student_id = formData.get("student_id")?.toString();

    if (!student_id || student_id.trim().length === 0) {
      toast.error("Lütfen öğrenci numaranızı giriniz.");
      return;
    }

    startTransition(async () => {
      const res = await loginAction(formData);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success("Giriş başarılı.");
        router.push("/");
        router.refresh();
      }
    });
  };

  return (
    <div className="flex min-h-[calc(100vh-100px)] items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
            🎾
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Marmara Tenis
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Rezervasyon sistemine giriş
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Öğrenci Numarası
            </label>
            <input
              type="text"
              name="student_id"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-800"
              placeholder="Örn: 150120517"
              required
              disabled={isPending}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-all focus:outline-none focus:ring-2 focus:ring-slate-900/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPending ? (
               <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Giriş Yapılıyor...
               </>
            ) : (
                "Sisteme Giriş"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
