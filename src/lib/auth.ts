import type { NextAuthOptions } from 'next-auth';
import { getServerSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';

import { prisma } from '@/lib/prisma';

const DEFAULT_AUTH_SECRET = 'redloodle-dev-auth-secret-change-me';

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/admin/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
        });
        if (!user) return null;

        const ok = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? user.email,
          role: user.role,
        } as { id: string; email: string; name?: string; role: 'ADMIN' | 'EDITOR' };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const role = (user as { role?: unknown }).role;
        token.role = role === 'ADMIN' || role === 'EDITOR' ? role : 'EDITOR';
        token.userId = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.userId as string) ?? '';
        session.user.role = (token.role as 'ADMIN' | 'EDITOR') ?? 'EDITOR';
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || DEFAULT_AUTH_SECRET,
};

export function getServerAuthSession() {
  return getServerSession(authOptions);
}

export async function requireAdminSession() {
  const session = await getServerAuthSession();
  if (!session?.user || session.user.role !== 'ADMIN') {
    throw new Error('Unauthorized');
  }
  return session;
}

