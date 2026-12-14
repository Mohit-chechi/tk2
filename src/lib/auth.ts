import type { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { verifyPassword } from '@/lib/auth/password';
import { verifyOtp } from '@/lib/auth/sms';

const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase());

// Only include Google provider if credentials are configured
const googleConfigured = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const authOptions: NextAuthOptions = {
  providers: [
    ...(googleConfigured ? [GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })] : []),

    CredentialsProvider({
      id: 'credentials',
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const emailLower = credentials.email.toLowerCase().trim();

        await connectDB();
        // Include password since select: false is set by default
        const user = await User.findOne({ email: emailLower }).select('+password');
        
        if (!user || !user.password || user.status !== 'active') {
          return null;
        }

        const isValid = await verifyPassword(credentials.password, user.password);
        if (!isValid) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        };
      },
    }),

    CredentialsProvider({
      id: 'phone',
      name: 'Phone & OTP',
      credentials: {
        phone: { label: 'Phone', type: 'text' },
        otp: { label: 'OTP', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.otp) return null;

        const isValid = await verifyOtp(credentials.phone, credentials.otp);
        if (!isValid) return null;

        await connectDB();
        let user = await User.findOne({ phone: credentials.phone });

        if (user) {
          if (user.status !== 'active') return null;
          // Set phone verified if not already
          if (!user.phoneVerifiedAt) {
            user.phoneVerifiedAt = new Date();
            await user.save();
          }
        } else {
          // Auto-registration for first-time phone users
          user = await User.create({
            phone: credentials.phone,
            role: 'customer',
            phoneVerifiedAt: new Date(),
            authVersion: 1,
          });
        }

        return {
          id: user._id.toString(),
          name: user.name,
          phone: user.phone,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      // On Google sign-in: upsert the user record in MongoDB
      if (account?.provider === 'google' && user.email) {
        await connectDB();
        const emailLower = user.email.toLowerCase();
        const existingUser = await User.findOne({ email: emailLower });

        if (!existingUser) {
          await User.create({
            name: user.name,
            email: emailLower,
            googleId: user.id,
            image: user.image,
            role: adminEmails.includes(emailLower) ? 'admin' : 'customer',
            authVersion: 1,
          });
        } else {
          // Check if googleId belongs to a DIFFERENT user
          const userWithSameGoogleId = await User.findOne({ googleId: user.id });
          if (userWithSameGoogleId && userWithSameGoogleId._id.toString() !== existingUser._id.toString()) {
            return false; // Prevent linking to another account
          }

          if (!existingUser.googleId) {
            // Do NOT auto-link admin accounts for security
            if (existingUser.role === 'admin') {
              // We could allow manual linking for admins later, but skip auto-link for now
            } else {
              // Link Google to existing customer account
              existingUser.googleId = user.id;
              if (!existingUser.image && user.image) existingUser.image = user.image;
              await existingUser.save();
            }
          }
        }
      }
      return true;
    },

    async jwt({ token, user }) {
      // On initial sign-in, enrich token with role, id, and authVersion
      if (user) {
        await connectDB();
        // user object might not have email if logged in via phone
        const query = user.email ? { email: user.email.toLowerCase() } : { _id: user.id };
        const dbUser = await User.findOne(query);
        
        token.id = dbUser?._id.toString() || user.id;
        token.role = dbUser?.role || (adminEmails.includes(user.email?.toLowerCase() || '') ? 'admin' : 'customer');
        token.authVersion = dbUser?.authVersion || 1;
        token.authTime = Date.now();
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        const role = token.role as string;
        const authTime = (token.authTime as number) || 0;
        const tokenAuthVersion = (token.authVersion as number) || 1;

        // If admin, expire session if older than 8 hours
        if (role === 'admin' && Date.now() - authTime > 8 * 60 * 60 * 1000) {
          session.user = undefined as any;
          return session;
        }

        // Verify authVersion hasn't changed (e.g. after password reset)
        await connectDB();
        const dbUser = await User.findById(token.id);
        
        if (!dbUser || dbUser.status !== 'active' || dbUser.authVersion !== tokenAuthVersion) {
          session.user = undefined as any;
          return session;
        }

        (session.user as any).id = token.id as string;
        (session.user as any).role = role;
      }
      return session;
    },
  },

  pages: {
    signIn: '/auth',
    error: '/auth',
  },

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days for customers
  },

  secret: process.env.NEXTAUTH_SECRET,
};
