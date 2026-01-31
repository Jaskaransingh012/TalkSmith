import { Button } from "@/components/ui/button";
import { Lamphome } from "@/components/ui/lamphome";
import Link from "next/link";
import { ArrowRight, Sparkles, Zap, Globe, Cpu } from "lucide-react";

export default function Hero() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gray-50">
      {/* Clean Background */}
      <div className="absolute inset-0 z-0">
        {/* Subtle grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:20px_20px]" />
        
        {/* Subtle accent */}
        <div className="absolute top-20 left-10 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <Lamphome
          description={
            <div className="text-center">
              <span className="text-gray-600">
                An open-source collection of animated, interactive & fully customizable components
              </span>
              <span className="block mt-2 text-sm text-gray-500">
                For building stunning, memorable user interfaces
              </span>
            </div>
          }
          logoSrc="/favicon.ico"
          logoAlt="Logo"
          navItems={[
            { href: "/", label: "Home", icon: <Cpu className="w-3 h-3" /> },
            { href: "/docs", label: "Docs", icon: <Zap className="w-3 h-3" /> },
            { href: "/templates", label: "Templates", icon: <Globe className="w-3 h-3" /> },
            { href: "/showcase", label: "Showcase", icon: <Sparkles className="w-3 h-3" /> },
          ]}
        >
          {/* Stats */}
          <div className="mt-8 flex flex-wrap gap-4 justify-center">
            <div className="px-6 py-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="text-2xl font-semibold text-gray-900">150+</div>
              <div className="text-sm text-gray-600">Components</div>
            </div>

            <div className="px-6 py-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="text-2xl font-semibold text-gray-900">40k+</div>
              <div className="text-sm text-gray-600">Developers</div>
            </div>

            <div className="px-6 py-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="text-2xl font-semibold text-gray-900">99.9%</div>
              <div className="text-sm text-gray-600">Uptime</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-12 space-y-4">
            <Button
              asChild
              size="lg"
              className="px-8 py-6 bg-gray-900 text-white hover:bg-gray-800 border-0 shadow-md hover:shadow-lg transition-all duration-300"
            >
              <Link 
                href="https://scrollxui.dev/docs/components"
                className="flex items-center gap-2"
              >
                <Zap className="w-5 h-5" />
                Explore Components
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="px-8 py-6 bg-transparent text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-all duration-300"
            >
              <Link href="https://github.com" className="flex items-center gap-2">
                View on GitHub
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </Link>
            </Button>
          </div>

          {/* Scroll Indicator */}
          <div className="mt-16 flex flex-col items-center">
            <div className="text-sm text-gray-500 mb-3">Scroll to explore</div>
            <div className="w-6 h-10 border border-gray-300 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-gray-400 rounded-full mt-2 animate-bounce" />
            </div>
          </div>
        </Lamphome>
      </div>
    </div>
  );
}