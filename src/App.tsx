import { useEffect } from "react";
import Nav from "./components/layout/Nav";
import Footer from "./components/layout/Footer";
import ScrollProgress from "./components/layout/ScrollProgress";
import Cursor from "./components/ui/Cursor";
import Hero from "./components/sections/Hero";
import LiveDemo from "./components/sections/LiveDemo";
import Capabilities from "./components/sections/Capabilities";
import Work from "./components/sections/Work";
import Process from "./components/sections/Process";
import Stack from "./components/sections/Stack";
import Contact from "./components/sections/Contact";
import HeroScene from "./scenes/HeroScene";

export default function App() {
  useEffect(() => {
    document.documentElement.classList.add("cursor-active");
    return () => document.documentElement.classList.remove("cursor-active");
  }, []);

  return (
    <>
      <Cursor />
      <ScrollProgress />
      <Nav />
      <HeroScene />
      <main>
        <Hero />
        <LiveDemo />
        <Capabilities />
        <Work />
        <Process />
        <Stack />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
