import AdminShell from '../../components/admin/AdminShell';

export const metadata = { title: 'Admin — Desert Sun Appliance Repair' };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
