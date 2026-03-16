"use client";

import { useState, useTransition } from "react";
import { createSession, deleteSession, trainerCancelReservation, updateTrainerProfile } from "@/app/actions";
import { toast } from "sonner";
import { Plus, Trash2, CalendarClock, Users2, UserPen, Loader2 } from "lucide-react";

const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const LEVELS = [1, 2, 3, 4];

export default function TrainerDashboard({ sessions, trainer }: { sessions: any[], trainer: any }) {
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<"sessions" | "profile">("sessions");

  // Profile Edit
  const [profileForm, setProfileForm] = useState({
     name: trainer?.name || "",
     phone: trainer?.phone || ""
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await createSession(formData);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success("Seans başarıyla oluşturuldu.");
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Bu seansı silmek istediğinize emin misiniz?")) return;
    startTransition(async () => {
      const res = await deleteSession(id);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success("Seans silindi.");
      }
    });
  };

  const handleCancelUser = (resId: string) => {
     if (!confirm("Bu öğrencinin rezervasyonunu iptal etmek istediğinize emin misiniz?")) return;
     startTransition(async () => {
        const res = await trainerCancelReservation(resId);
        if (res?.error) toast.error(res.error);
        else toast.success("Öğrenci rezervasyonu iptal edildi.");
     });
  };

  const handleProfileUpdate = (e: React.FormEvent) => {
     e.preventDefault();
     startTransition(async () => {
        const data = new FormData();
        data.append("name", profileForm.name);
        data.append("phone", profileForm.phone);
        const res = await updateTrainerProfile(data);
        if (res?.error) toast.error(res.error);
        else toast.success("Profiliniz başarıyla güncellendi.");
     });
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex gap-2">
         <button 
           onClick={() => setActiveTab("sessions")} 
           className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${activeTab === 'sessions' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
           Seanslar ve Rezervasyonlar
         </button>
         <button 
           onClick={() => setActiveTab("profile")} 
           className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${activeTab === 'profile' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
           Profilim
         </button>
      </div>

      {activeTab === "sessions" ? (
         <>
             <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
               <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-slate-900 tracking-tight">
                 <CalendarClock className="w-5 h-5 text-blue-600" />
                 Yeni Seans Oluştur
               </h2>

               <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Gün</label>
                   <select
                     name="day_of_week"
                     className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                     required
                   >
                     {DAYS.map((day, idx) => (
                       <option key={idx} value={idx}>
                         {day}
                       </option>
                     ))}
                   </select>
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Başlangıç</label>
                   <input
                     type="time"
                     name="start_time"
                     required
                     className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Bitiş</label>
                   <input
                     type="time"
                     name="end_time"
                     required
                     className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Seviye</label>
                   <select
                     name="level"
                     className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                     required
                   >
                     {LEVELS.map((lev) => (
                       <option key={lev} value={lev}>
                         Seviye {lev}
                       </option>
                     ))}
                   </select>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Raketli (Total)</label>
                    <input
                       type="number"
                       name="racket_capacity"
                       min="0"
                       defaultValue="4"
                       required
                       className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                 </div>
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Raketsiz (Total)</label>
                     <input
                        type="number"
                        name="no_racket_capacity"
                        min="0"
                        defaultValue="2"
                        required
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                     />
                 </div>
                 
                 <button
                   type="submit"
                   disabled={isPending}
                   className="col-span-1 lg:col-span-6 w-full mt-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-all focus:outline-none focus:ring-2 focus:ring-slate-900/20 disabled:opacity-70 flex justify-center items-center gap-2 text-sm"
                 >
                   <Plus className="w-4 h-4" />
                   Seansı Oluştur
                 </button>
               </form>
             </div>

             <div className="space-y-4">
               <h3 className="text-xl font-bold flex items-center gap-2 text-slate-900 tracking-tight">
                 <Users2 className="w-5 h-5 text-blue-600" />
                 Aktif Seanslar
               </h3>
               
               {sessions.length === 0 ? (
                 <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-sm text-sm">
                   Henüz oluşturulmuş seans bulunmuyor.
                 </div>
               ) : (
                 <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                   {sessions.map((sess) => (
                     <div key={sess.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group">
                        <div className="p-5 flex justify-between items-start border-b border-slate-100 bg-slate-50/50">
                           <div>
                               <div className="font-semibold text-slate-900 mb-1">
                                 {DAYS[sess.day_of_week]} • {sess.start_time.slice(0, 5)} - {sess.end_time.slice(0, 5)}
                               </div>
                               <div className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 inline-block rounded-md">
                                  Seviye {sess.level}
                               </div>
                               <div className="text-sm text-slate-500 mt-2 font-medium">
                                   Kapasite (Kalan): Raketli {sess.racket_capacity} | Raketsiz {sess.no_racket_capacity}
                               </div>
                           </div>
                           <button
                               onClick={() => handleDelete(sess.id)}
                               disabled={isPending}
                               className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                               title="Seansı Sil"
                           >
                               <Trash2 className="w-5 h-5" />
                           </button>
                        </div>
                        
                        <div className="p-5 flex-1 bg-white">
                           <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                              Rezervasyonlar ({sess.reservations?.length || 0})
                           </h4>
                           {sess.reservations?.length > 0 ? (
                              <ul className="space-y-2">
                                 {sess.reservations.map((res: any) => (
                                    <li key={res.id} className="text-sm border border-slate-100 p-2.5 rounded-lg flex items-center justify-between text-slate-700 bg-slate-50/30">
                                       <div>
                                         <div className="font-medium text-slate-800">{res.name_surname}</div>
                                         <div className="text-xs text-slate-500">{res.phone_number}</div>
                                       </div>
                                       <div className="flex items-center gap-3">
                                          <span className={`text-xs px-2 py-1 rounded-md font-medium border ${res.has_racket ? 'bg-green-50 text-green-700 border-green-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                                              {res.has_racket ? "Raketi Var" : "Raketi Yok"}
                                          </span>
                                          <button
                                              onClick={() => handleCancelUser(res.id)}
                                              disabled={isPending}
                                              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                              title="Öğrencinin Kaydını İptal Et"
                                          >
                                              <Trash2 className="w-4 h-4" />
                                          </button>
                                       </div>
                                    </li>
                                 ))}
                              </ul>
                           ) : (
                              <p className="text-xs text-slate-400 italic">Kimse kayıt olmadı.</p>
                           )}
                        </div>
                     </div>
                   ))}
                 </div>
               )}
             </div>
         </>
      ) : (
         <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 max-w-lg mx-auto">
             <div className="flex items-center gap-3 mb-6">
               <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                 <UserPen className="w-6 h-6" />
               </div>
               <div>
                 <h1 className="text-xl font-bold text-slate-900 tracking-tight">Profilim</h1>
                 <p className="text-sm text-slate-500">
                   Sistemde görünecek adınızı ve iletişim bilgilerinizi güncelleyin.
                 </p>
               </div>
             </div>

             <form onSubmit={handleProfileUpdate} className="space-y-4">
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Adınız Soyadınız</label>
                     <input
                       type="text"
                       required disabled={isPending}
                       value={profileForm.name}
                       onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                       className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                     />
                 </div>
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Telefon Numarası</label>
                     <input
                       type="text" placeholder="0555..."
                       disabled={isPending}
                       value={profileForm.phone}
                       onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                       className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                     />
                 </div>
                 <button
                    type="submit"
                    disabled={isPending}
                    className="w-full mt-4 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-all focus:outline-none focus:ring-2 focus:ring-slate-900/20 disabled:opacity-70 flex justify-center items-center gap-2 text-sm"
                 >
                    {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Değişiklikleri Kaydet"}
                 </button>
             </form>
         </div>
      )}
    </div>
  );
}
