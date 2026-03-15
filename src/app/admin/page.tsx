"use client";

import { useState, useTransition } from "react";
import { bulkInsertUsers } from "@/app/actions";
import { toast } from "sonner";
import { Users, Upload, Loader2, Info } from "lucide-react";

export default function AdminPage() {
  const [text, setText] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleUpload = () => {
    if (!text.trim()) {
      toast.error("Lütfen öğrenci numaralarını giriniz.");
      return;
    }

    startTransition(async () => {
      const res = await bulkInsertUsers(text);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Öğrenciler başarıyla sisteme eklendi.");
        setText("");
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Üye Yönetimi</h1>
            <p className="text-sm text-slate-500">
              Sisteme giriş yapabilecek öğrenci numaralarını ekleyin.
            </p>
          </div>
        </div>

        <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 mb-6 flex gap-3 text-sm text-blue-800">
          <Info className="w-5 h-5 flex-shrink-0 text-blue-500" />
          <p>
            Listeye eklenen her öğrenci numarasını yeni satırda ya da virgülle ayırarak yazabilirsiniz. Mevcut üyeler güncellenir, mükerrer olanlar atlanır. 
          </p>
        </div>

        <div className="space-y-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isPending}
            className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono text-sm resize-y"
            placeholder="Örn: 
150123000
150123001, 150123002
"
          />

          <div className="flex justify-end">
            <button
              onClick={handleUpload}
              disabled={isPending || !text.trim()}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-all focus:outline-none focus:ring-2 focus:ring-slate-900/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sisteme Ekleniyor...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Listeyi Yükle
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
