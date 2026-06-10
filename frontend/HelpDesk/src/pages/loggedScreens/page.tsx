import { Outlet } from "react-router";
import Sidebar from "../../components/ui/sidebar";

export default function LoggedPage() {
  return (
    <div className="flex h-dvh min-w-[320px] flex-col overflow-hidden bg-[#141517] md:flex-row">
      <Sidebar />
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto rounded-t-xl bg-[#f8f9fb] md:rounded-none">
        <Outlet />
      </main>
    </div>
  );
}
