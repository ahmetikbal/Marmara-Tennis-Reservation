"use client";

import { useState, useTransition, useMemo } from "react";
import { bookSessionAction, cancelReservationAction } from "@/app/actions";
import { toast } from "sonner";
import { Calendar, Trash2, UserIcon, Info } from "lucide-react";

// Day array starting from Monday (1) to Sunday (0) to match logic
const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const ORDERED_DAYS = [1, 2, 3, 4, 5, 6, 0]; 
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

  // Pick the most recent reservation details to auto-fill
  const lastReservation = myReservations.sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

  // Reservation Modal Form State
  const [formData, setFormData] = useState({
    name_surname: lastReservation?.name_surname || "",
    phone_number: lastReservation?.phone_number || "",
    has_racket: "false", // Default to 'Raketim Yok'
  });

  const filteredSessions = sessions.filter((s) => s.level === activeLevel);
  const myBookedSessionIds = myReservations.map((res) => res.session_id);

  // Helper calculating next week's date range to dynamic string
  const weekString = useMemo(() => {
     const today = new Date();
     const day = today.getDay();
     const monday = new Date(today);
     
     if (day === 6) {
       monday.setDate(today.getDate() + 2);
     } else if (day === 0) {
       monday.setDate(today.getDate() + 1);
     } else {
       monday.setDate(today.getDate() - (day - 1));
     }

     const sunday = new Date(monday);
     sunday.setDate(monday.getDate() + 6);

     const fmt = (d: Date) => `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
     
     return `${fmt(monday)} - ${fmt(sunday)} haftası seansları aşağıdaki gibidir.`;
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

  // Group by unique time slot strings (e.g. 16:15 - 17:15)
  const uniqueTimeSlots = useMemo(() => {
     const slots = new Set<string>();
     filteredSessions.forEach(s => slots.add(`${s.start_time.slice(0,5)} - ${s.end_time.slice(0,5)}`));
     return Array.from(slots).sort((a, b) => a.localeCompare(b));
  }, [filteredSessions]);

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
                     <img 
                        src={res.sessions?.trainers?.photo_url || "/mutenis.jpg"} 
                        alt="Trainer" 
                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                     />
                     <div>
                       <div className="font-semibold text-slate-900">
                          {DAYS[res.sessions?.day_of_week]} • {res.sessions?.start_time.slice(0, 5)} - {res.sessions?.end_time.slice(0, 5)}
                       </div>
                       <div className="text-xs bg-blue-100 text-blue-700 font-mono font-bold px-2 py-0.5 rounded uppercase mt-1 inline-block">
                          Kort {res.sessions?.court || "A"}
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
      <div className="bg-white rounded-2xl p-2 grid grid-cols-2 sm:flex gap-2 overflow-x-auto shadow-sm border border-slate-200 hide-scrollbar">
        {LEVELS.map((level) => (
          <button
            key={level}
            onClick={() => setActiveLevel(level)}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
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
              Geçerli Tarih Aralığı: <strong>{weekString}</strong><br />
              Dilediğiniz seans için kaydolabilirsiniz. (Her hafta Cumartesi günleri yeni hafta takvimi kullanıcılara açılmaktadır. Aynı seansa birden fazla rezervasyon yapamazsınız.)
           </p>
        </div>

        {/* EXCEL STYLE CALENDAR GRID */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
           <table className="w-full text-sm text-left table-fixed min-w-[1000px]">
              <thead className="text-xs text-slate-600 bg-slate-50 border-b border-slate-200 uppercase">
                 <tr>
                    <th className="w-24 p-4 border-r border-slate-200 text-center sticky left-0 bg-slate-50 z-10 whitespace-nowrap">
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
                 {uniqueTimeSlots.map((timeSlot) => (
                    <tr key={timeSlot} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/30">
                       <td className="p-3 border-r border-slate-200 text-center font-bold text-slate-600 sticky left-0 bg-white/90 backdrop-blur-sm z-10 text-xs whitespace-nowrap">
                          {timeSlot}
                       </td>
                       {ORDERED_DAYS.map((dayNum) => {
                          const sessionsInCell = filteredSessions.filter(s => 
                             s.day_of_week === dayNum && 
                             `${s.start_time.slice(0,5)} - ${s.end_time.slice(0,5)}` === timeSlot
                          );
                          
                          if (sessionsInCell.length === 0) {
                             return <td key={dayNum} className="p-2 border-r border-slate-100 last:border-0 bg-slate-50/30"></td>;
                          }

                          return (
                             <td key={dayNum} className="p-2 border-r border-slate-100 last:border-0 align-top">
                                <div className="flex flex-col gap-2 h-full">
                                  {sessionsInCell.map(sess => {
                                     const isFull = sess.racket_capacity + sess.no_racket_capacity === 0;
                                     const alreadyBooked = myBookedSessionIds.includes(sess.id);
                                     
                                     // Capacity display format: Selected / Total
                                     const selectedRacket = (sess.total_racket_capacity || sess.racket_capacity) - sess.racket_capacity;
                                     const totalRacket = sess.total_racket_capacity || sess.racket_capacity;
                                     
                                     const selectedNoRacket = (sess.total_no_racket_capacity || sess.no_racket_capacity) - sess.no_racket_capacity;
                                     const totalNoRacket = sess.total_no_racket_capacity || sess.no_racket_capacity;

                                     return (
                                       <div
                                          key={sess.id}
                                          className={`p-2.5 rounded-xl border transition-all ${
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
                                                 <div className="font-bold text-[10px] text-slate-800 flex items-center justify-between uppercase">
                                                    Kort {sess.court || "A"}
                                                    {alreadyBooked && <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider">Kayıtlı</span>}
                                                 </div>
                                                 <div className="text-xs text-slate-600 truncate font-medium flex items-center gap-1">
                                                    <UserIcon className="w-3 h-3" /> {sess.trainers?.name}
                                                 </div>
                                              </div>
                                              
                                              <div className="flex flex-col gap-1 text-[10px] font-semibold mt-1 pt-2 border-t border-slate-100/50">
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
                                     );
                                  })}
                                </div>
                             </td>
                          );
                       })}
                    </tr>
                 ))}
                 
                 {uniqueTimeSlots.length === 0 && (
                    <tr>
                       <td colSpan={8} className="p-8 text-center text-slate-500 bg-slate-50/50 italic">Bu seviye için şu anda aktif seans bulunmuyor.</td>
                    </tr>
                 )}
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
                 <div className="mb-6 bg-blue-50/50 rounded-xl p-3 border border-blue-100 flex flex-col items-center justify-center gap-1 text-blue-800 text-center">
                    <span className="text-sm font-medium">
                        {DAYS[selectedSession.day_of_week]} • {selectedSession.start_time.slice(0, 5)} - {selectedSession.end_time.slice(0, 5)}
                    </span>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md font-mono font-bold uppercase mt-1">
                        Kort {selectedSession.court || "A"} (Seviye {selectedSession.level})
                    </span>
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
