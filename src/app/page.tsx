import { supabase } from "@/lib/supabase";
import { getSession } from "@/lib/auth";
import MemberDashboard from "@/components/MemberDashboard";

export default async function MemberPage() {
  const sessionUser = await getSession();

  if (!sessionUser) {
    return null;
  }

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

  return (
    <MemberDashboard
      sessions={sessions || []}
      myReservations={myReservations || []}
      studentId={sessionUser.student_id}
    />
  );
}
