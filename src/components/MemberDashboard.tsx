"use client";

import { useState, useTransition, useMemo } from "react";
import { bookSessionAction, cancelReservationAction } from "@/app/actions";
import { toast } from "sonner";
import { Calendar, Trash2, Clock, UserIcon, Info, MapPin } from "lucide-react";

// Day array starting from Monday (1) to Sunday (0) to match logic
const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const ORDERED_DAYS = [1, 2, 3, 4, 5, 6, 0]; 
const LEVELS = [1, 2, 3, 4];

// Helpers for the calendar view
const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // 08:00 to 22:00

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
  const myBookedSessionIds = myReservations.map((res) => res.session_id);

  // Helper calculating next week's date range to dynamic string
  const weekString = useMemo(() => {
     const today = new Date();
     // If today is Saturday (6) or Sunday (0), it shows "Next week". 
     // Else it shows "This week" depending on the logic. 
     // For simplicity and matching user prompt: just a dynamic string for the upcoming Monday to Sunday week
     // Let's find the Next Monday
     const nextMonday = new Date(today);
     nextMonday.setDate(today.getDate() + ((1 + 7 - today.getDay()) % 7 || 7)); 
     // If today is exactly Monday, nextMonday is next week. If the prompt implies week starts Mon-Sun.
     
     // To strictly match "GG/MM/YYYY - GG/MM/YYYY haftası seansları"
     // Let's assume the displayed week represents Next Monday to Next Sunday
     const nextSunday = new Date(nextMonday);
     nextSunday.setDate(nextMonday.getDate() + 6);

     const fmt = (d: Date) => `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
     
     return `${fmt(nextMonday)} - ${fmt(nextSunday)} haftası seansları aşağıdaki gibidir.`;
  }, []);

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

  // Helper to place sessions in the grid
  const getSessionForSlot = (dayNum: number, hourStart: number) => {
     // A session is considered in this slot if its start_time falls within [hourStart, hourStart+1)
     return filteredSessions.find(s => {
        if (s.day_of_week !== dayNum) return false;
        const sHour = parseInt(s.start_time.split(":")[0]);
        return sHour === hourStart;
     });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-[1400px] mx-auto">
      
      {myReservations.length > 0 && (
         <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-slate-900 tracking-tight">
            <Calendar className="w-5 h-5 text-blue-600" />
            Aktif Rezervasyonlarım
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {myReservations.map((res) => (
              <div key={res.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-4">
                     {/* Trainer Photo (Fallback included) */}
                     <img 
                        src={res.sessions?.trainers?.photo_url || "/mutenis.jpg"} 
                        alt="Trainer" 
                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                     />
                     <div>
                       <div className="font-semibold text-slate-900">
                          {DAYS[res.sessions?.day_of_week]} • {res.sessions?.start_time.slice(0, 5)}
                       </div>
                       <div className="text-sm text-slate-500 mt-1 flex flex-col gap-0.5">
                          <span className="flex items-center gap-1.5 font-medium text-slate-700">
                             <UserIcon className="w-4 h-4" />
                             {res.sessions?.trainers?.name}
                          </span>
                       </div>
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
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex bg-blue-50/50 border border-blue-100 rounded-xl p-4 gap-3 text-sm text-blue-800 mb-6">
           <Info className="w-5 h-5 flex-shrink-0 text-blue-500" />
           <p className="font-medium">
              {weekString} Dilediğiniz seans için kaydolabilirsiniz. (Bir sonraki haftanın programı sadece Cumartesi günleri sisteme açılır. Aynı seansa birden fazla rezervasyon yapamazsınız.)
           </p>
        </div>

        {/* EXCEL STYLE CALENDAR GRID */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
           <table className="w-full text-sm text-left table-fixed min-w-[1000px]">
              <thead className="text-xs text-slate-600 bg-slate-50 border-b border-slate-200 uppercase">
                 <tr>
                    <th className="w-20 p-4 border-r border-slate-200 text-center sticky left-0 bg-slate-50 z-10">
                       Saat
                    </th>
                    {ORDERED_DAYS.map((dayNum) => (
                       <th key={dayNum} className="p-4 border-r border-slate-200 text-center font-bold font-mono">
                          {DAYS[dayNum]}
                       </th>
                    ))}
                 </tr>
              </thead>
              <tbody>
                 {HOURS.map((hour) => (
                    <tr key={hour} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/30">
                       <td className="p-3 border-r border-slate-200 text-center font-medium text-slate-500 sticky left-0 bg-white/90 backdrop-blur-sm z-10 text-xs">
                          {hour.toString().padStart(2, '0')}:00
                       </td>
                       {ORDERED_DAYS.map((dayNum) => {
                          const sess = getSessionForSlot(dayNum, hour);
                          
                          if (!sess) {
                             return <td key={dayNum} className="p-2 border-r border-slate-100 last:border-0 bg-slate-50/30"></td>;
                          }

                          const isFull = sess.racket_capacity + sess.no_racket_capacity === 0;
                          const alreadyBooked = myBookedSessionIds.includes(sess.id);
                          
                          // Capacity display format: Selected / Total
                          // For example: 3/4 selected means (Total=4, Remaining(capacity)=1) => Selected = Total - Remaining
                          const selectedRacket = (sess.total_racket_capacity || sess.racket_capacity) - sess.racket_capacity;
                          const totalRacket = sess.total_racket_capacity || sess.racket_capacity;
                          
                          const selectedNoRacket = (sess.total_no_racket_capacity || sess.no_racket_capacity) - sess.no_racket_capacity;
                          const totalNoRacket = sess.total_no_racket_capacity || sess.no_racket_capacity;

                          return (
                             <td key={dayNum} className="p-2 border-r border-slate-100 last:border-0 align-top">
                                <div
                                   className={`h-full p-2.5 rounded-xl border transition-all ${
                                     isFull
                                       ? "bg-red-50 border-red-100 opacity-60 cursor-not-allowed"
                                       : alreadyBooked
                                       ? "bg-green-50 border-green-200 ring-2 ring-green-500/20 cursor-not-allowed shadow-sm"
                                       : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-md cursor-pointer"
                                   }`}
                                   onClick={() => {
                                      if (isFull || alreadyBooked) return;
                                      setSelectedSession(sess);
                                   }}
                                 >
                                    <div className="flex flex-col h-full justify-between gap-2">
                                       <div className="flex flex-col gap-1">
                                          <div className="font-bold text-[11px] text-slate-800 flex items-center justify-between">
                                             {sess.start_time.slice(0, 5)} - {sess.end_time.slice(0, 5)}
                                             {alreadyBooked && <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider">Kayıtlı</span>}
                                          </div>
                                          <div className="text-xs text-slate-600 truncate font-medium flex items-center gap-1">
                                             <UserIcon className="w-3 h-3" /> {sess.trainers?.name}
                                          </div>
                                       </div>
                                       
                                       <div className="flex flex-col gap-1 text-[10px] font-semibold mt-auto pt-2 border-t border-slate-100/50">
                                          <div className="flex justify-between w-full text-slate-500">
                                             <span>Raketli:</span> 
                                             <span className={selectedRacket >= totalRacket ? "text-red-500" : ""}>{selectedRacket}/{totalRacket}</span>
                                          </div>
                                          <div className="flex justify-between w-full text-slate-500">
                                             <span>Raketsiz:</span> 
                                             <span className={selectedNoRacket >= totalNoRacket ? "text-red-500" : ""}>{selectedNoRacket}/{totalNoRacket}</span>
                                          </div>
                                       </div>
                                    </div>
                                </div>
                             </td>
                          );
                       })}
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
      </div>

      {/* BOOKING MODAL */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
             className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
             onClick={() => setSelectedSession(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-0 overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
             
             {/* Modal Header */}
             <div className="bg-slate-50 p-6 border-b border-slate-100 flex items-center gap-4">
                <img 
                   src={selectedSession.trainers?.photo_url || "/mutenis.jpg"} 
                   alt="Trainer" 
                   className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-sm"
                />
                <div>
                   <h3 className="text-lg font-bold tracking-tight text-slate-900">{selectedSession.trainers?.name}</h3>
                   <div className="text-xs font-mono text-slate-500 mt-1">{selectedSession.trainers?.phone || "Telefon belirtilmemiş"}</div>
                </div>
             </div>

             {/* Modal Body */}
             <div className="p-6">
                 <div className="mb-6 bg-blue-50/50 rounded-xl p-3 border border-blue-100 text-sm text-blue-800 font-medium text-center">
                    {DAYS[selectedSession.day_of_week]} • {selectedSession.start_time.slice(0, 5)} - {selectedSession.end_time.slice(0, 5)} (Seviye {selectedSession.level})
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
                       <label className="block text-sm font-medium text-slate-700 mb-2">Raket Durumu <span className="text-xs text-slate-400 font-normal ml-1">(Seçim Zorunludur)</span></label>
                       <div className="grid grid-cols-2 gap-3">
                          <label className={`border rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer transition-all ${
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
                             <span className="text-[10px] mt-1 opacity-70">
                                {selectedSession.racket_capacity === 0 ? "Kontenjan Dolu" : `Kalan: ${selectedSession.racket_capacity}`}
                             </span>
                          </label>
                          <label className={`border rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer transition-all ${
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
                             <span className="text-[10px] mt-1 opacity-70">
                                {selectedSession.no_racket_capacity === 0 ? "Kontenjan Dolu" : `Kalan: ${selectedSession.no_racket_capacity}`}
                             </span>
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
        </div>
      )}
    </div>
  );
}
