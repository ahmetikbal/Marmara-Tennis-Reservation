"use client";

import { logoutAction } from "@/app/actions";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        await logoutAction();
        toast.info("Çıkış yapıldı.");
        router.push("/login");
        router.refresh(); // ensure server state is refreshed
      }}
      className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 rounded-md hover:bg-red-50 transition-colors"
    >
      <LogOut className="w-4 h-4" />
      Çıkış Yap
    </button>
  );
}
