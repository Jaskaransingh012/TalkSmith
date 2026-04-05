'use client'

import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import { motion } from 'framer-motion'
import { 
  Shield, 
  Sword, 
  Zap, 
  Lock, 
  Mail, 
  ChevronRight,
  Sparkles,
  Target
} from 'lucide-react'

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 relative overflow-hidden font-mono">
      {/* Animated Battlefield Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-900/20 blur-[120px] animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] rounded-full bg-purple-900/10 blur-[150px]" />
      </div>

      {/* Grid Overlay for tactical feel */}
      <div className="fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none" />

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <SignIn.Root>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            {/* Security Badge */}
            <div className="flex justify-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono uppercase tracking-wider">
                <Shield className="w-4 h-4" />
                Secure Access Portal
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
            </div>

            <SignIn.Step
              name="start"
              className="bg-zinc-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_0_60px_rgba(99,102,241,0.2)] relative overflow-hidden"
            >
              {/* Decorative Corner Accents */}
              <div className="absolute top-0 left-0 w-20 h-20 border-l-2 border-t-2 border-indigo-500/30 rounded-tl-2xl" />
              <div className="absolute top-0 right-0 w-20 h-20 border-r-2 border-t-2 border-indigo-500/30 rounded-tr-2xl" />
              <div className="absolute bottom-0 left-0 w-20 h-20 border-l-2 border-b-2 border-indigo-500/30 rounded-bl-2xl" />
              <div className="absolute bottom-0 right-0 w-20 h-20 border-r-2 border-b-2 border-indigo-500/30 rounded-br-2xl" />

              <header className="text-center mb-8 relative">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 mb-4 relative"
                >
                  <Sword className="w-8 h-8 text-indigo-400" />
                  <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full" />
                </motion.div>
                
                <h1 className="text-3xl font-bold tracking-tight text-white uppercase font-mono">
                  Enter The <span className="text-indigo-400">Arena</span>
                </h1>
                <p className="mt-2 text-zinc-400 text-sm">
                  Authenticate to access combat training modules
                </p>
              </header>

              <Clerk.GlobalError className="block text-sm text-rose-400 mb-4 text-center bg-rose-500/10 border border-rose-500/20 rounded-lg py-2" />

              {/* Google OAuth - Tactical Entry */}
              <Clerk.Connection
                name="google"
                className="group relative w-full flex items-center justify-center gap-3 px-4 py-3 bg-zinc-800/50 border border-white/10 rounded-xl hover:border-indigo-500/50 hover:bg-zinc-800/80 transition-all duration-300 mb-6 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/10 to-indigo-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="text-zinc-300 font-bold group-hover:text-white transition-colors">Initiate with Google</span>
                <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
              </Clerk.Connection>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-zinc-900/40 px-2 text-zinc-500 font-mono">Or use Combatant ID</span>
                </div>
              </div>

              {/* Credentials Form */}
              <div className="space-y-4">
                <Clerk.Field name="identifier" className="space-y-2">
                  <Clerk.Label className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-wider ml-1">
                    <Mail className="w-3 h-3 text-indigo-400" />
                    Combatant Email
                  </Clerk.Label>
                  <div className="relative group">
                    <Clerk.Input
                      type="email"
                      required
                      placeholder="warrior@codesikho.com"
                      className="w-full px-4 py-3 bg-zinc-800/50 border border-white/10 rounded-xl outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 text-zinc-100 placeholder:text-zinc-600 transition-all"
                    />
                    <div className="absolute inset-0 rounded-xl bg-indigo-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                  </div>
                  <Clerk.FieldError className="text-xs text-rose-400 flex items-center gap-1" />
                </Clerk.Field>

                <Clerk.Field name="password" className="space-y-2">
                  <div className="flex items-center justify-between ml-1">
                    <Clerk.Label className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      <Lock className="w-3 h-3 text-indigo-400" />
                      Access Code
                    </Clerk.Label>
                  </div>
                  <div className="relative group">
                    <Clerk.Input
                      type="password"
                      required
                      placeholder="••••••••"
                      className="w-full px-4 py-3 bg-zinc-800/50 border border-white/10 rounded-xl outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 text-zinc-100 placeholder:text-zinc-600 transition-all"
                    />
                    <div className="absolute inset-0 rounded-xl bg-indigo-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                  </div>
                  <Clerk.FieldError className="text-xs text-rose-400 flex items-center gap-1" />
                </Clerk.Field>
              </div>

              {/* Submit Action */}
              <SignIn.Action
                submit
                className="group relative w-full mt-6 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500/50 rounded-xl text-white font-bold uppercase tracking-wider transition-all duration-300 overflow-hidden shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:scale-[1.02] active:scale-[0.98]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Enter Battlefield
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </SignIn.Action>

              {/* Footer Recruitment */}
              <p className="mt-6 text-center text-xs text-zinc-500">
                <span className="text-zinc-600">New recruit?</span>{' '}
                <Clerk.Link
                  navigate="sign-up"
                  className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors inline-flex items-center gap-1 group"
                >
                  Enlist Now
                  <Target className="w-3 h-3 group-hover:rotate-12 transition-transform" />
                </Clerk.Link>
              </p>

              {/* Power indicators */}
              <div className="mt-6 pt-6 border-t border-white/5 flex justify-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div 
                    key={i} 
                    className="w-8 h-1 rounded-full bg-indigo-500/20 overflow-hidden"
                  >
                    <motion.div 
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ delay: 0.5 + (i * 0.1), duration: 0.5 }}
                      className="h-full bg-indigo-400"
                    />
                  </div>
                ))}
              </div>
            </SignIn.Step>
          </motion.div>
        </SignIn.Root>
      </div>
    </div>
  )
}