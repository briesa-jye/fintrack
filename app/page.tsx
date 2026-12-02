import Header from "@/components/Header";
import Hero from "@/components/Hero";
import { Band, Opportunity, Goals, Doors, Story, Stats } from "@/components/Sections1";
import { Features, Modules, Platform, Sources, Security, Testimonials, Faq, Blog } from "@/components/Sections2";
import { Cta, Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Band />
        <Opportunity />
        <section className="goals-wrap" style={{ background: "#fff", marginTop: -28, borderRadius: "28px 28px 0 0", position: "relative", zIndex: 6, paddingBottom: "var(--section-md)" }}>
          <Goals />
          <Doors />
        </section>
        <Story />
        <Stats />
        <Features />
        <Modules />
        <Platform />
        <Sources />
        <Security />
        <Testimonials />
        <Faq />
        <Blog />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
