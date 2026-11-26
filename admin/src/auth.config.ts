import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 24 * 14, // 14 дней
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;

      if (pathname.startsWith('/api/admin')) {
        if (!isLoggedIn) {
          return Response.json(
            { error: 'Требуется вход в панель управления' },
            { status: 401 }
          );
        }
        return true;
      }

      if (pathname.startsWith('/admin')) {
        if (!isLoggedIn) {
          return false; // редирект на /login
        }
        return true;
      }

      if (pathname === '/login' && isLoggedIn) {
        return Response.redirect(new URL('/admin', nextUrl));
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.login = (user as { login?: string }).login;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string;
        (session.user as { login?: string }).login = token.login as string;
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
