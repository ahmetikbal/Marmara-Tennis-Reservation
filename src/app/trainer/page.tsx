import { supabase } from "@/lib/supabase";
import { getSession } from "@/lib/auth";
import TrainerDashboard from "@/components/TrainerDashboard";

export default async function TrainerPage() {
  const sessionUser = await getSession();

  if (!sessionUser || (sessionUser.role !== "trainer" && sessionUser.role !== "admin")) {
    return null;
  }

  // Find trainer UUID
  const { data: trainer } = await supabase
    .from("trainers")
    .select("id")
    .eq("student_id", sessionUser.student_id)
    .single();

  if (!trainer) {
    return (
      <div className="p-8 text-center text-red-500 font-medium">
        Eğitmen profiliniz bulunamadı. Lütfen yöneticinizle görüşün.
      </div>
    );
  }

  // Load their sessions
  const { data: sessions } = await supabase
    .from("sessions")
    .select(`
      *,
      reservations (
        id,
        name_surname,
        phone_number,
        has_racket,
        created_at
      )
    `)
    .eq("trainer_id", trainer.id)
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });

  return <TrainerDashboard sessions={sessions || []} trainer={trainer} />;
}
