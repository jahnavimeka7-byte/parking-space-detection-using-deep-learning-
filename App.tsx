import Header from "./components/Header";
import Hero from "./components/Hero";
import Demo from "./components/Demo";
import ModelZoo from "./components/ModelZoo";
import Training from "./components/Training";
import Pipeline from "./components/Pipeline";
import Datasets from "./components/Datasets";
import Deploy from "./components/Deploy";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="min-h-screen bg-void font-display text-ink">
      <Header />
      <main>
        <Hero />
        <Demo />
        <ModelZoo />
        <Training />
        <Pipeline />
        <Datasets />
        <Deploy />
      </main>
      <Footer />
    </div>
  );
}
