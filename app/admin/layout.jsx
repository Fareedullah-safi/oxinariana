import AdminShell from "@/app/components/Admin/AdminShell";
import AdminThemeProvider from "@/app/components/Admin/AdminThemeProvider";

export default function AdminLayout({ children }) {
  return (
    <AdminThemeProvider>
      <AdminShell>{children}</AdminShell>
    </AdminThemeProvider>
  );
}
