// import Navbar from "@/components/Navbar"; 
import Hero from "@/components/Hero";
import ExamCategories from "@/components/ExamCategories";
import Features from "@/components/Features";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* <Navbar /> */}
      <main>
        <Hero />
        <ExamCategories />
        <Features />
      </main>
      <Footer />
    </div>
  );
}