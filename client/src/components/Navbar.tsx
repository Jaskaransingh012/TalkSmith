import { Button } from "./Button";

export default function Navbar() {
  return (
    <nav className="w-full border-b border-gray-200 bg-white ">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <div className="flex items-center gap-2 text-2xl font-bold">
          <span className="text-gray-900">Interview</span>
          <span className="relative text-emerald-500">
            AI
            <span className="absolute -right-3 -top-2 h-2 w-2 rounded-full bg-emerald-400" />
            <span className="absolute -right-1 -top-4 h-1.5 w-1.5 rounded-full bg-emerald-300" />
          </span>
        </div>

        {/* Nav Links */}
        <ul className="hidden items-center gap-8 text-gray-600 md:flex">
          <li className="relative font-medium text-emerald-500 after:absolute after:-bottom-4 after:left-0 after:h-0.5 after:w-full after:bg-emerald-500">
            Home
          </li>
          <li className="cursor-pointer hover:text-emerald-500 transition">Career Preparation</li>
          <li className="cursor-pointer hover:text-emerald-500 transition">Learn & Grow</li>
          <li className="cursor-pointer hover:text-emerald-500 transition">Blog</li>
          <li className="cursor-pointer hover:text-emerald-500 transition">Contact Us</li>
        </ul>

        {/* CTA Button */}
        <Button>Get Started</Button>
      </div>
    </nav>
  );
}
