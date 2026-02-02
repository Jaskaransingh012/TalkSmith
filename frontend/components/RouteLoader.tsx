"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import PencilAILoader from "./PencilLoader";

export default function RouteLoader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const timeout = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timeout);
  }, [pathname]);

  return loading ? <PencilAILoader /> : null;
}
