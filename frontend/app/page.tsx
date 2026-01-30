import Image from "next/image";
import Hero from "./(components)/(Home)/Hero";
import FeatureDemo from "@/components/FeatureDemo";

export default function Home() {
  return (
    <div className="bg-gray-500">
    <Hero />
    <FeatureDemo />
    
    </div>
  );
}
