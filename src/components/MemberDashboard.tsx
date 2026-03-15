"use client";

import { useState, useTransition } from "react";
import { bookSessionAction, cancelReservationAction } from "@/app/actions";
import { toast } from "sonner";
import { Calendar, Trash2, Clock, UserIcon, Info } from "lucide-react";

const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const LEVELS = [1, 2, 3, 4];

export default function MemberDashboard({
  sessions,
  myReservations,
  studentId,
}: {
  sessions: any[];
  myReservations: any[];
  studentId: string;
}) {
  const [activeLevel, setActiveLevel] = useState<number>(1);
  const [selectedSession, setSelectedSession] = useState<any | null>(null);
  const [isPending, startTransition] = useTransition();

  // Reservation Modal Form State
  const [formData, setFormData] = useState({
    name_surname: "",
    phone_number: "",
    has_racket: "true",
  });

  const filteredSessions = sessions.filter((s) => s.level === activeLevel);
  // Group by day for nicer UI
  const groupedSessions = [1, 2, 3, 4, 5, 6, 0].reduce((acc, day) => {
     // Week starts from Monday in our UI (1), ends Sunday (0)
     acc[day] = filteredSessions.filter(s => s.day_of_week === day);
     return acc;
  }, {} as Record<number, any[]>);

  const myBookedSessionIds = myReservations.map((res) => res.session_id);

  const handleCancel = (reservationId: string) => {
    if (!confirm("Rezervasyonunuzu iptal etmek istediğinize emin misiniz?")) return;
    startTransition(async () => {
      const res = await cancelReservationAction(reservationId);
      if (res?.error) toast.error(res.error);
      else toast.success("Rezervasyon iptal edildi.");
    });
  };

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession) return;
    
    startTransition(async () => {
      const data = new FormData();
      data.append("session_id", selectedSession.id);
      data.append("name_surname", formData.name_surname);
      data.append("phone_number", formData.phone_number);
      data.append("has_racket", formData.has_racket);

      const res = await bookSessionAction(data);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success("Rezervasyon başarıyla tamamlandı!");
        setSelectedSession(null);
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {myReservations.length > 0 && (
         <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-slate-900 tracking-tight">
            <Calendar className="w-5 h-5 text-blue-600" />
            Aktif Rezervasyonlarım
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myReservations.map((res) => (
              <div key={res.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="font-semibold text-slate-900">
                       {DAYS[res.sessions?.day_of_week]} • {res.sessions?.start_time.slice(0, 5)}
                    </div>
                    <div className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                       <UserIcon className="w-4 h-4" />
                       {res.sessions?.trainers?.name}
                    </div>
                  </div>
                  <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-md font-medium">
                    Seviye {res.sessions?.level}
                  </span>
                </div>
                <div className="mt-auto pt-4 border-t border-slate-200 flex items-center justify-between">
                   <div className="text-sm font-medium text-slate-700">
                      {res.has_racket ? "Raketim var" : "Raketim Yok"}
                   </div>
                   <button
                    onClick={() => handleCancel(res.id)}
                    disabled={isPending}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    İptal Et
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TABS */}
      <div className="bg-white rounded-2xl p-2 flex gap-2 overflow-x-auto shadow-sm border border-slate-200 hide-scrollbar">
        {LEVELS.map((level) => (
          <button
            key={level}
            onClick={() => setActiveLevel(level)}
            className={`flex-1 min-w-[100px] py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
              activeLevel === level
                ? "bg-slate-900 text-white shadow-md shadow-slate-900/20"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            Seviye {level}
          </button>
        ))}
      </div>

      {/* SCHEDULE */}
      <div className="space-y-6">
        <div className="flex bg-blue-50/50 border border-blue-100 rounded-xl p-4 gap-3 text-sm text-blue-800">
           <Info className="w-5 h-5 flex-shrink-0 text-blue-500" />
           <p>
              Bir sonraki haftanın programı sadece Cumartesi günleri sisteme açılır. Aynı seansa birden fazla rezervasyon yapamazsınız.
           </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
          {[1, 2, 3, 4, 5, 6, 0].map((day) => {
             const daySessions = groupedSessions[day] || [];
             return (
               <div key={day} className="flex flex-col gap-3">
                 <div className="font-semibold text-slate-700 border-b border-slate-200 pb-2 flex items-center justify-between">
                    {DAYS[day]}
                    <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{daySessions.length} seans</span>
                 </div>
                 {daySessions.length === 0 ? (
                    <div className="text-xs text-slate-400 italic bg-white p-4 rounded-xl border border-dashed border-slate-200 text-center">Boş</div>
                 ) : (
                    daySessions.map((sess) => {
                       const isFull = sess.racket_capacity + sess.no_racket_capacity === 0;
                       const alreadyBooked = myBookedSessionIds.includes(sess.id);

                       return (
                          <div
                            key={sess.id}
                            className={`p-3 rounded-xl border transition-all ${
                              isFull
                                ? "bg-red-50 border-red-100 opacity-60 cursor-not-allowed"
                                : alreadyBooked
                                ? "bg-green-50 border-green-200 ring-2 ring-green-500/20"
                                : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-md cursor-pointer"
                            }`}
                            onClick={() => {
                               if (isFull || alreadyBooked) return;
                               setSelectedSession(sess);
                            }}
                          >
                             <div className="flex items-center gap-1.5 text-sm font-bold mb-2">
                                <Clock className="w-4 h-4 text-slate-400" />
                                {sess.start_time.slice(0, 5)}
                             </div>
                             <div className="text-xs text-slate-600 mb-2 truncate">
                                Antrenör: {sess.trainers?.name}
                             </div>
                             <div className="flex flex-col gap-1 text-[10px] font-medium tracking-wide">
                                <span className={`px-2 py-1 rounded w-full flex justify-between ${sess.racket_capacity > 0 ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}>
                                   Raketli: <span>{sess.racket_capacity}</span>
                                </span>
                                <span className={`px-2 py-1 rounded w-full flex justify-between ${sess.no_racket_capacity > 0 ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}>
                                   Raketsiz: <span>{sess.no_racket_capacity}</span>
                                </span>
                             </div>
                             
                             {alreadyBooked && (
                                <div className="mt-3 text-xs text-center font-semibold text-green-700 bg-green-100/50 py-1 rounded border border-green-200/50">
                                   Kayıtlısınız
                                </div>
                             )}
                          </div>
                       );
                    })
                 )}
               </div>
             )
          })}
        </div>
      </div>

      {/* BOOKING MODAL */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
             className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
             onClick={() => setSelectedSession(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-slate-100 animate-in zoom-in-95 duration-200">
             <div className="mb-6">
                <h3 className="text-xl font-bold tracking-tight text-slate-900">Seansa Kayıt Ol</h3>
                <p className="text-sm text-slate-500 mt-1 border-b border-slate-100 pb-4">
                   {DAYS[selectedSession.day_of_week]} günü {selectedSession.start_time.slice(0, 5)} seansına kayıt yapıyorsunuz.
                </p>
             </div>
             <form onSubmit={handleBook} className="space-y-4">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Ad Soyad</label>
                   <input
                      type="text"
                      required
                      disabled={isPending}
                      value={formData.name_surname}
                      onChange={(e) => setFormData({...formData, name_surname: e.target.value})}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                      placeholder="Adınız Soyadınız"
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Telefon Numarası</label>
                   <input
                      type="tel"
                      required
                      disabled={isPending}
                      value={formData.phone_number}
                      onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                      placeholder="05xxxxxxxxx"
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-2">Raket Durumu</label>
                   <div className="grid grid-cols-2 gap-3">
                      <label className={`border rounded-xl p-3 flex items-center justify-center cursor-pointer transition-all ${
                         formData.has_racket === "true" 
                         ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20" 
                         : "border-slate-200 hover:bg-slate-50 text-slate-600"
                      } ${selectedSession.racket_capacity === 0 ? "opacity-30 pointer-events-none" : ""}`}>
                         <input
                            type="radio"
                            name="racket"
                            value="true"
                            className="hidden"
                            disabled={selectedSession.racket_capacity === 0}
                            checked={formData.has_racket === "true"}
                            onChange={() => setFormData({...formData, has_racket: "true"})}
                         />
                         <span className="text-sm font-medium">Raketim Var</span>
                      </label>
                      <label className={`border rounded-xl p-3 flex items-center justify-center cursor-pointer transition-all ${
                         formData.has_racket === "false" 
                         ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20" 
                         : "border-slate-200 hover:bg-slate-50 text-slate-600"
                      } ${selectedSession.no_racket_capacity === 0 ? "opacity-30 pointer-events-none" : ""}`}>
                         <input
                            type="radio"
                            name="racket"
                            value="false"
                            className="hidden"
                            disabled={selectedSession.no_racket_capacity === 0}
                            checked={formData.has_racket === "false"}
                            onChange={() => setFormData({...formData, has_racket: "false"})}
                         />
                         <span className="text-sm font-medium">Raketim Yok</span>
                      </label>
                   </div>
                </div>

                <div className="pt-4 flex gap-3">
                   <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setSelectedSession(null)}
                      className="flex-1 py-3 px-4 rounded-xl border border-slate-200 font-medium hover:bg-slate-50 text-slate-600 transition-colors"
                   >
                      İptal
                   </button>
                   <button
                      type="submit"
                      disabled={isPending}
                      className="flex-[2] py-3 px-4 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-800 transition-colors flex items-center justify-center"
                   >
                      {isPending ? "İşleniyor..." : "Rezervasyonu Onayla"}
                   </button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
}
