import DashboardNav from "@/components/DashboardNav";

// Shared tabs for every /dashboard page.
// (No auth check here on purpose: layouts don't re-run on every navigation,
//  so each page checks the session itself with requireUser().)
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex flex-col gap-8">
      <DashboardNav />
      {children}
    </div>
  );
}
