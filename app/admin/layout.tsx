import AdminNav from "@/components/AdminNav";

// Shared tabs for /admin pages. Each page still checks the ADMIN role itself.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-col gap-8">
      <AdminNav />
      {children}
    </div>
  );
}
