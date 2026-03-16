import { supabase } from "@/lib/supabase";
import { getSession } from "@/lib/auth";
import AdminDashboard from "@/components/AdminDashboard";

export default async function AdminPage() {
  const sessionUser = await getSession();

  if (!sessionUser || sessionUser.role !== "admin") {
    return null;
  }

  // Fetch all allowed_users alongside trainers if they exist
  // We can join `allowed_users` with `trainers` based on student_id
  const { data: users } = await supabase
    .from("allowed_users")
    .select(`
      student_id,
      role,
      trainers (
        name,
        phone,
        photo_url
      )
    `)
    .in("role", ["admin", "trainer"])
    .order("created_at", { ascending: false });

  return <AdminDashboard staffMembers={users || []} />;
}
