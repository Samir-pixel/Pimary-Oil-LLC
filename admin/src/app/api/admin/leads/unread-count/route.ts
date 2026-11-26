import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminApi } from '@/lib/require-admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const count = await prisma.lead.count({
    where: { isViewed: false },
  });

  return NextResponse.json({ count });
}
