import { useRef, useState } from 'react';
import { Background, TabBar, TopBar } from './components/Navigation.jsx';
import { ConnectSheet, Viewer } from './components/Dialogs.jsx';
import { ToastProvider } from './components/ui.jsx';
import { Reveal, Ribbon } from './components/Live.jsx';
import ScrollHint from './components/ScrollHint.jsx';
import Hero from './sections/Hero.jsx';
import Projects from './sections/Projects.jsx';
import About from './sections/About.jsx';
import Journey from './sections/Journey.jsx';
import Moments from './sections/Moments.jsx';
import Contact from './sections/Contact.jsx';
import { useActiveSection, usePortfolioData } from './lib/usePortfolioData.js';
import { RESUME_URL } from './lib/site.js';

const SECTIONS = ['home', 'work', 'about', 'journey', 'moments', 'contact'];

export default function App() {
  const data = usePortfolioData();
  const active = useActiveSection(SECTIONS);
  const [connectOpen, setConnectOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const mainRef = useRef(null);
  const openConnect = () => setConnectOpen(true);

  return (
    <ToastProvider>
      <a href="#work" className="fixed -top-16 left-4 z-[100] rounded-xl bg-ink px-4 py-2.5 text-white no-underline focus:top-4">Skip to projects</a>
      <Background />
      <TopBar active={active} onConnect={openConnect} />

      <ScrollHint target={mainRef} paused={connectOpen || !!viewing} />
      <main ref={mainRef} className="mx-auto w-[min(1180px,100%-2*clamp(18px,4.5vw,56px))]">
        <Hero onConnect={openConnect} profile={data.profile} />
        <Ribbon tools={data.tools} skills={data.skills} />
        <Reveal><Projects projects={data.projects || []} onOpen={setViewing} /></Reveal>
        <Reveal><About data={data} onOpen={setViewing} /></Reveal>
        <Reveal><Journey data={data} onOpen={setViewing} /></Reveal>
        <Reveal><Moments gallery={data.galleryRaw || []} onOpen={setViewing} /></Reveal>
        <Reveal><Contact contact={data.contact} /></Reveal>
      </main>

      <footer className="mx-auto mt-[clamp(56px,8vw,100px)] flex w-[min(1180px,100%-2*clamp(18px,4.5vw,56px))] flex-wrap justify-between gap-2.5 border-t border-ink/10 pb-[120px] pt-6 text-[14.5px] text-ink-3 md:pb-10">
        <p>© 2026 Aditya Sharma, Bengaluru</p>
        <p className="flex gap-4">
          <a href="#home" className="text-ink-2">Back to top</a>
          <a href={RESUME_URL} className="text-ink-2">Resume</a>
          <a href="../portfolio_v7_1/Aditya%20Sharma%20-%20Portfolio.dc.html" className="text-ink-2">Previous version</a>
        </p>
      </footer>

      <TabBar active={active} onConnect={openConnect} />
      <ConnectSheet open={connectOpen} onOpenChange={setConnectOpen} contact={data.contact} />
      <Viewer item={viewing} onClose={() => setViewing(null)} />
    </ToastProvider>
  );
}
