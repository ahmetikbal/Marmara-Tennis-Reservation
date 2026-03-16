import { supabase } from "@/lib/supabase";
import { getSession } from "@/lib/auth";
import MemberDashboard from "@/components/MemberDashboard";
import { getActiveWeekStartDate } from "@/app/actions";

export default async function MemberPage() {
  const sessionUser = await getSession();

  if (!sessionUser) {
    return null;
  }

  const activeWeek = await getActiveWeekStartDate();

  // Load user's reservations
  const { data: myReservations } = await supabase
    .from("reservations")
    .select(`
      id,
      session_id,
      name_surname,
      phone_number,
      has_racket,
      created_at,
      sessions (
        start_time,
        end_time,
        day_of_week,
        level,
        court,
        trainers (
          name
        )
      )
    `)
    .eq("student_id", sessionUser.student_id);

  // Load all active sessions
  const { data: sessions } = await supabase
    .from("sessions")
    .select(`
      *,
      trainers (
        name,
        phone,
        photo_url
      )
    `)
    .eq("is_active", true)
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });

  // Load all reservations for this week to properly compute capacity
  const { data: currentWeekReservations } = await supabase
    .from("reservations")
    .select("session_id, has_racket")
    .eq("week_start_date", activeWeek);

  const enrichedSessions = sessions?.map(sess => {
    const resCount = currentWeekReservations?.filter((r: any) => r.session_id === sess.id) || [];
    const racketCount = resCount.filter((r: any) => r.has_racket).length;
    const noRacketCount = resCount.filter((r: any) => !r.has_racket).length;

    const totalRacket = sess.total_racket_capacity || sess.racket_capacity;
    const totalNoRacket = sess.total_no_racket_capacity || sess.no_racket_capacity;

    return {
      ...sess,
      total_racket_capacity: totalRacket,
      total_no_racket_capacity: totalNoRacket,
      racket_capacity: Math.max(0, totalRacket - racketCount),
      no_racket_capacity: Math.max(0, totalNoRacket - noRacketCount),
    };
  }) || [];

  return (
    <MemberDashboard
      sessions={enrichedSessions}
      myReservations={myReservations || []}
      studentId={sessionUser.student_id}
    />
  );
}
