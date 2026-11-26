import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import AdminShell from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const unviewedLeads = await prisma.lead.count({
    where: { isViewed: false },
  });

  return (
    <AdminShell
      userName={session.user.name || 'Администратор'}
      initialUnviewedLeads={unviewedLeads}
    >
      {children}
    </AdminShell>
  );
}
