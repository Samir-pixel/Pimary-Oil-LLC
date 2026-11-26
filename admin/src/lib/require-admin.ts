import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export async function requireAdminApi() {
  const session = await auth();
  if (!session?.user) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { error: 'Сессия истекла. Пожалуйста, войдите в панель управления заново.' },
        { status: 401 }
      ),
    };
  }
  return { authorized: true as const, session };
}
