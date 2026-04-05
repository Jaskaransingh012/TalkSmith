'use client'

import * as Clerk from '@clerk/elements/common'
import * as SignUp from '@clerk/elements/sign-up'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Shield, 
  Sword, 
  Zap, 
  Lock, 
  Mail, 
  ChevronRight,
  Sparkles,
  Target,
  User,
  KeyRound,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react'

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 relative overflow-hidden font-mono">
      {/* Animated Battlefield Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-900/20 blur-[120px] animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] rounded-full bg-purple-900/10 blur-[150px]" />
      </div>

      {/* Tactical Grid Overlay */}
      <div className="fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none" />

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <SignUp.Root>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            {/* Recruitment Badge */}
            <div className="flex justify-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono uppercase tracking-wider">
                <Target className="w-4 h-4" />
                New Recruit Registration
                <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              </div>
            </div>

            {/* STEP 1: Initial Enlistment */}
            <SignUp.Step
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
                  <Shield className="w-8 h-8 text-indigo-400" />
                  <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full" />
                </motion.div>
                
                <h1 className="text-3xl font-bold tracking-tight text-white uppercase font-mono">
                  Join The <span className="text-indigo-400">Ranks</span>
                </h1>
                <p className="mt-2 text-zinc-400 text-sm">
                  Enlist to begin your combat training protocol
                </p>
              </header>

              <Clerk.GlobalError className="block text-sm text-rose-400 mb-4 text-center bg-rose-500/10 border border-rose-500/20 rounded-lg py-2" />

              {/* Credentials Form */}
              <div className="space-y-4">
                <Clerk.Field name="emailAddress" className="space-y-2">
                  <Clerk.Label className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-wider ml-1">
                    <Mail className="w-3 h-3 text-indigo-400" />
                    Communications ID
                  </Clerk.Label>
                  <div className="relative group">
                    <Clerk.Input
                      type="email"
                      required
                      placeholder="recruit@codesikho.com"
                      className="w-full px-4 py-3 bg-zinc-800/50 border border-white/10 rounded-xl outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 text-zinc-100 placeholder:text-zinc-600 transition-all"
                    />
                    <div className="absolute inset-0 rounded-xl bg-indigo-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                  </div>
                  <Clerk.FieldError className="text-xs text-rose-400 flex items-center gap-1" />
                </Clerk.Field>

                <Clerk.Field name="password" className="space-y-2">
                  <Clerk.Label className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-wider ml-1">
                    <Lock className="w-3 h-3 text-indigo-400" />
                    Access Cipher
                  </Clerk.Label>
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
              <SignUp.Action
                submit
                className="group relative w-full mt-6 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500/50 rounded-xl text-white font-bold uppercase tracking-wider transition-all duration-300 overflow-hidden shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:scale-[1.02] active:scale-[0.98]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative flex items-center justify-center gap-2">
                  <Sword className="w-4 h-4" />
                  Initiate Enlistment
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </SignUp.Action>

              <p className="mt-6 text-center text-xs text-zinc-500">
                <span className="text-zinc-600">Already enlisted?</span>{' '}
                <Clerk.Link
                  navigate="sign-in"
                  className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors inline-flex items-center gap-1 group"
                >
                  Access Portal
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </Clerk.Link>
              </p>
            </SignUp.Step>

            {/* STEP 2: Security Verification */}
            <SignUp.Step
              name="verifications"
              className="bg-zinc-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_0_60px_rgba(99,102,241,0.2)] relative overflow-hidden"
            >
              {/* Decorative Corner Accents - Amber for verification */}
              <div className="absolute top-0 left-0 w-20 h-20 border-l-2 border-t-2 border-amber-500/30 rounded-tl-2xl" />
              <div className="absolute top-0 right-0 w-20 h-20 border-r-2 border-t-2 border-amber-500/30 rounded-tr-2xl" />
              <div className="absolute bottom-0 left-0 w-20 h-20 border-l-2 border-b-2 border-amber-500/30 rounded-bl-2xl" />
              <div className="absolute bottom-0 right-0 w-20 h-20 border-r-2 border-b-2 border-amber-500/30 rounded-br-2xl" />

              <header className="text-center mb-8">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 mb-4"
                >
                  <KeyRound className="w-8 h-8 text-amber-400" />
                </motion.div>
                
                <h1 className="text-2xl font-bold tracking-tight text-white uppercase font-mono">
                  Security <span className="text-amber-400">Clearance</span>
                </h1>
                <p className="mt-2 text-zinc-400 text-sm">
                  Enter verification code from your communications channel
                </p>
              </header>

              <Clerk.GlobalError className="block text-sm text-rose-400 mb-4 text-center bg-rose-500/10 border border-rose-500/20 rounded-lg py-2" />

              <SignUp.Strategy name="email_code">
                <div className="space-y-4">
                  <Clerk.Field name="code" className="space-y-2">
                    <Clerk.Label className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-wider ml-1">
                      <Zap className="w-3 h-3 text-amber-400" />
                      Verification Code
                    </Clerk.Label>
                    <div className="relative group">
                      <Clerk.Input 
                        type="otp" 
                        required 
                        placeholder="000000"
                        className="w-full px-4 py-3 bg-zinc-800/50 border border-white/10 rounded-xl outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 text-zinc-100 placeholder:text-zinc-600 transition-all text-center tracking-[0.5em] font-bold"
                      />
                      <div className="absolute inset-0 rounded-xl bg-amber-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                    </div>
                    <Clerk.FieldError className="text-xs text-rose-400 flex items-center gap-1" />
                  </Clerk.Field>

                  <SignUp.Action 
                    submit 
                    className="group relative w-full px-4 py-3 bg-amber-600 hover:bg-amber-500 border border-amber-500/50 rounded-xl text-white font-bold uppercase tracking-wider transition-all duration-300 overflow-hidden shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="relative flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Confirm Identity
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </SignUp.Action>
                </div>
              </SignUp.Strategy>

              <p className="mt-6 text-center text-xs text-zinc-500">
                <Clerk.Link
                  navigate="sign-in"
                  className="font-bold text-zinc-400 hover:text-zinc-300 transition-colors"
                >
                  Return to Access Portal
                </Clerk.Link>
              </p>
            </SignUp.Step>

            {/* STEP 3: Complete Profile */}
            <SignUp.Step
              name="continue"
              className="bg-zinc-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_0_60px_rgba(99,102,241,0.2)] relative overflow-hidden"
            >
              {/* Decorative Corner Accents - Emerald for completion */}
              <div className="absolute top-0 left-0 w-20 h-20 border-l-2 border-t-2 border-emerald-500/30 rounded-tl-2xl" />
              <div className="absolute top-0 right-0 w-20 h-20 border-r-2 border-t-2 border-emerald-500/30 rounded-tr-2xl" />
              <div className="absolute bottom-0 left-0 w-20 h-20 border-l-2 border-b-2 border-emerald-500/30 rounded-bl-2xl" />
              <div className="absolute bottom-0 right-0 w-20 h-20 border-r-2 border-b-2 border-emerald-500/30 rounded-br-2xl" />

              <header className="text-center mb-8">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 mb-4"
                >
                  <User className="w-8 h-8 text-emerald-400" />
                </motion.div>
                
                <h1 className="text-2xl font-bold tracking-tight text-white uppercase font-mono">
                  Finalize <span className="text-emerald-400">Profile</span>
                </h1>
                <p className="mt-2 text-zinc-400 text-sm">
                  Choose your combat callsign for the arena
                </p>
              </header>

              <Clerk.GlobalError className="block text-sm text-rose-400 mb-4 text-center bg-rose-500/10 border border-rose-500/20 rounded-lg py-2" />

              <div className="space-y-4">
                <Clerk.Field name="username" className="space-y-2">
                  <Clerk.Label className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-wider ml-1">
                    <Target className="w-3 h-3 text-emerald-400" />
                    Combat Callsign
                  </Clerk.Label>
                  <div className="relative group">
                    <Clerk.Input 
                      type="text" 
                      required 
                      placeholder="WarriorOne"
                      className="w-full px-4 py-3 bg-zinc-800/50 border border-white/10 rounded-xl outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 text-zinc-100 placeholder:text-zinc-600 transition-all"
                    />
                    <div className="absolute inset-0 rounded-xl bg-emerald-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                  </div>
                  <Clerk.FieldError className="text-xs text-rose-400 flex items-center gap-1" />
                </Clerk.Field>

                <SignUp.Action 
                  submit 
                  className="group relative w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-500 border border-emerald-500/50 rounded-xl text-white font-bold uppercase tracking-wider transition-all duration-300 overflow-hidden shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] hover:scale-[1.02] active:scale-[0.98]"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="relative flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Complete Enlistment
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </SignUp.Action>
              </div>

              <p className="mt-6 text-center text-xs text-zinc-500">
                <Clerk.Link
                  navigate="sign-in"
                  className="font-bold text-zinc-400 hover:text-zinc-300 transition-colors"
                >
                  Cancel Registration
                </Clerk.Link>
              </p>
            </SignUp.Step>

            {/* Progress Indicators - Show on all steps */}
            <div className="mt-6 flex justify-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/50 border border-white/5">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider">Secured Channel</span>
              </div>
            </div>
          </motion.div>
        </SignUp.Root>
      </div>
    </div>
  )
}