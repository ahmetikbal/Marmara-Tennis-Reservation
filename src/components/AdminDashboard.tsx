"use client";

import { useState, useTransition } from "react";
import { bulkInsertUsers, createStaffMember } from "@/app/actions";
import { toast } from "sonner";
import { Users, Upload, Loader2, Info, UserPlus, ShieldAlert } from "lucide-react";

export default function AdminDashboard({ staffMembers }: { staffMembers: any[] }) {
  const [text, setText] = useState("");
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<"bulk" | "staff">("bulk");

  const [staffForm, setStaffForm] = useState({
    student_id: "",
    name: "",
    phone: "",
    photo_url: "",
    role: "trainer",
  });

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

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const formData = new FormData();
      formData.append("student_id", staffForm.student_id);
      formData.append("name", staffForm.name);
      formData.append("phone", staffForm.phone);
      if (staffForm.photo_url) formData.append("photo_url", staffForm.photo_url);
      formData.append("role", staffForm.role);

      const res = await createStaffMember(formData);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Yönetici/Eğitmen başarıyla kaydedildi.");
        setStaffForm({ student_id: "", name: "", phone: "", photo_url: "", role: "trainer" });
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex gap-2">
         <button 
           onClick={() => setActiveTab("bulk")} 
           className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${activeTab === 'bulk' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
           Öğrenci Üyeler (Toplu)
         </button>
         <button 
           onClick={() => setActiveTab("staff")} 
           className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${activeTab === 'staff' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
           Yönetici & Eğitmen Ekibi
         </button>
      </div>

      {activeTab === "bulk" ? (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 animate-in fade-in">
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
      ) : (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 animate-in fade-in space-y-8">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">Yetkili Ekip Yönetimi</h1>
                <p className="text-sm text-slate-500">
                  Yeni yönetici ve antrenör ekleyin veya statüleri güncelleyin.
                </p>
              </div>
            </div>

            <form onSubmit={handleStaffSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Rol</label>
                  <select
                     value={staffForm.role}
                     onChange={(e) => setStaffForm({...staffForm, role: e.target.value})}
                     className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                     <option value="trainer">Antrenör</option>
                     <option value="admin">Yönetici (Admin)</option>
                  </select>
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Öğrenci Numarası</label>
                  <input
                     value={staffForm.student_id}
                     onChange={(e) => setStaffForm({...staffForm, student_id: e.target.value})}
                     type="text" required
                     placeholder="Örn: 15..."
                     className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Ad Soyad</label>
                  <input
                     value={staffForm.name}
                     onChange={(e) => setStaffForm({...staffForm, name: e.target.value})}
                     type="text" required
                     placeholder="Ahmet Yılmaz"
                     className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Telefon Numarası</label>
                  <input
                     value={staffForm.phone}
                     onChange={(e) => setStaffForm({...staffForm, phone: e.target.value})}
                     type="tel"
                     placeholder="05xxxx"
                     className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
               </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Fotoğraf URL (Opsiyonel)</label>
                  <input
                     value={staffForm.photo_url}
                     onChange={(e) => setStaffForm({...staffForm, photo_url: e.target.value})}
                     type="url"
                     placeholder="https://..."
                     className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
               </div>
               
               <div className="md:col-span-2 pt-2">
                  <button
                    disabled={isPending}
                    className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all focus:outline-none flex justify-center items-center gap-2 text-sm disabled:opacity-70"
                  >
                     {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                     Kaydet / Güncelle
                  </button>
               </div>
            </form>
          </div>

          <div>
             <h3 className="font-semibold text-slate-900 mb-4 border-b pb-2 flex justify-between items-center">
                Mevcut Yetkililer
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{staffMembers.length} Personel</span>
             </h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {staffMembers.map((member) => (
                   <div key={member.student_id} className="p-4 border border-slate-200 rounded-xl flex items-start gap-4">
                      {/* Placeholder Image is static according to prompt instruction unless supabase bucket is used. We use mutenis.jpg directly */}
                      <img src="/mutenis.jpg" alt="Profile" className="w-12 h-12 rounded-full object-cover border border-slate-200" />
                      <div className="flex-1">
                         <div className="flex justify-between items-start">
                            <h4 className="font-semibold text-sm text-slate-900">{member.trainers?.[0]?.name || "İsimsiz"}</h4>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase ${member.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                               {member.role}
                            </span>
                         </div>
                         <div className="text-xs text-slate-500 mt-1">{member.student_id}</div>
                         {member.trainers?.[0]?.phone && (
                            <div className="text-xs text-slate-500 mt-0.5 font-mono">{member.trainers[0].phone}</div>
                         )}
                      </div>
                   </div>
                ))}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
