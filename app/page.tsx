"use client";
import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  Menu,
  X,
  ArrowDownRight,
} from "lucide-react";
import { Stack } from "./Stack";
import { Localis } from "./Localis";
import GitHubProjects from "./GitHubProjects";
import { profile } from "./profile";

const sections = ["Home", "Work", "About", "Contact"];
function Header() {
  const [open, toggle] = useState(false);
  const [active, activate] = useState("Home");
  useEffect(() => {
    function onScroll() {
      const bottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 3;
      const visible = sections.filter(
        (s) =>
          (document.getElementById(s.toLowerCase())?.getBoundingClientRect()
            .top ?? 9999) <
          window.innerHeight * 0.35,
      );
      activate(bottom ? "Contact" : visible[visible.length - 1] || "Home");
    }
    onScroll();
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        toggle(false);
        document.getElementById("toggle")?.focus();
      }
    }
    window.addEventListener("keydown", close);
    window.addEventListener("scroll", onScroll);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="#home" onClick={() => toggle(false)}>
          <img src="/mark.svg" alt="" width="36" height="32" />
          <Letters text="Huzaifa."/>
        </a>
        <nav id="nav" className={open ? "open" : ""}>
          {sections.map((s) => (
            <a
              key={s}
              aria-current={s === active ? "location" : undefined}
              onClick={() => toggle(false)}
              href={"#" + s.toLowerCase()}
            >
              {s}
            </a>
          ))}
        </nav>
        <a
          className="btn resume"
          href="/Muhammad-Huzaifa.pdf"
          download
          onClick={() => toggle(false)}
        >
          Resume <Download size={17} />
        </a>
        <button
          id="toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-controls="nav"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Contact() {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setMessage("Copied");
    } catch {
      setMessage("Select the address to copy it");
    }
    window.setTimeout(() => setMessage(""), 3000);
  }
  return (
    <footer id="contact">
      <div className="wrap">
        <h2>
          <Letters text="Get in touch."/>
        </h2>
        <p>
          I’m looking for internship opportunities and people to build with.
          Email me about a project or an open-source issue you’re working on.
        </p>
        <div className="contactLinks">
          <a href={"mailto:" + profile.email}>
            <Mail size={21} />
            {profile.email}
          </a>
          <button onClick={copy} aria-label="Copy email address">
            {message === "Copied" ? <Check size={18} /> : <Copy size={18} />}
          </button>
          <span role="status">{message}</span>
        </div>
        <div className="end">
          <span>© 2026 {profile.name}</span>
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href="#home">Back to top</a>
        </div>
      </div>
    </footer>
  );
}

function Letters({text}:{text:string}){
  return <>{text.split(" ").map((word,i)=>
    <span className="pearlWord" key={i}>{i>0?" ":""}{Array.from(word,(letter,j)=>
      <span className="pearlKey" key={j}><span>{letter}</span></span>
    )}</span>)}</>;
}

// Native highlights leave dynamic GitHub content and text selection intact.
function PearlLight(){
  useEffect(()=>{
    const lamp=document.getElementById("pearlLight")!;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    let x=0,y=0,frame=0,active=false;
    let card:HTMLElement|null=null,control:HTMLElement|null=null;
    const supports=typeof Highlight!=="undefined" && !!CSS.highlights;
    function illuminate(){
      frame=0;
      const hit=document.elementFromPoint(x,y);
      lamp.style.transform="translate3d("+x+"px,"+y+"px,0)";
      lamp.style.opacity="1";
      const panel=hit?.closest<HTMLElement>(".project,.bg-white,.lab,dl>div")??null;
      const button=hit?.closest<HTMLElement>("a,button:not(:disabled)")??null;
      if(card!==panel)card?.classList.remove("litPanel");
      if(control!==button)control?.classList.remove("litControl");
      card=panel;control=button;
      for(const node of [panel,button]){
        if(!node)continue;
        const r=node.getBoundingClientRect();
        node.style.setProperty("--px",x-r.left+"px");
        node.style.setProperty("--py",y-r.top+"px");
        node.classList.add(node===button?"litControl":"litPanel");
      }
      if(!supports)return;
      CSS.highlights.delete("pearl");
      CSS.highlights.delete("halo");
      if(!hit || hit.closest(".pearlWord,.symbol,.dark,.switch,.theatre"))return;
      const pos=document.caretPositionFromPoint?.(x,y);
      const fallback=pos?null:document.caretRangeFromPoint?.(x,y);
      const node=pos?.offsetNode??fallback?.startContainer;
      const index=pos?.offset??fallback?.startOffset??0;
      if(!(node instanceof Text)||!hit.contains(node))return;
      for(const start of [index,index-1]){
        if(start<0||start>=node.length)continue;
        const range=new Range();
        range.setStart(node,start);range.setEnd(node,start+1);
        const rect=range.getBoundingClientRect();
        if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)continue;
        const halo=new Range();
        halo.setStart(node,Math.max(0,start-3));halo.setEnd(node,Math.min(node.length,start+4));
        CSS.highlights.set("halo",new Highlight(halo));
        CSS.highlights.set("pearl",new Highlight(range));
        break;
      }
    }
    function clear(){
      cancelAnimationFrame(frame);frame=0;active=false;
      lamp.style.opacity="0";
      card?.classList.remove("litPanel");
      control?.classList.remove("litControl");
      if(supports){CSS.highlights.delete("halo");CSS.highlights.delete("pearl")}
    }
    function schedule(){if(active&&!frame)frame=requestAnimationFrame(illuminate)}
    function move(e:PointerEvent){
      if(e.pointerType==="touch"||reduce.matches)return;
      x=e.clientX;y=e.clientY;active=true;schedule();
    }
    window.addEventListener("pointermove",move);
    window.addEventListener("scroll",schedule);
    window.addEventListener("blur",clear);
    document.documentElement.addEventListener("pointerleave",clear);
    reduce.addEventListener("change",clear);
    return ()=>{
      clear();
      window.removeEventListener("pointermove",move);
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("blur",clear);
      document.documentElement.removeEventListener("pointerleave",clear);
      reduce.removeEventListener("change",clear);
    };
  },[]);
  return <div aria-hidden="true" id="pearlLight"/>;
}

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <PearlLight />
      <Header />
      <main id="main">
        <section id="home">
          <div className="wrap hero">
            <div className="intro">
              <div className="available">Open to internships</div>
              <div className="snippet">// AI &amp; machine learning</div><h1>
                <Letters text="Muhammad"/>
                <br />
                <Letters text="Huzaifa."/>
              </h1>
              <p>
                I’m a computer science student in Bengaluru, specialising in{" "}
                <b>AI &amp; machine learning</b> and building software that
                works offline.
              </p>
              <div className="actions flex flex-wrap items-center gap-4">
                <a className="btn dark" href="#work">
                  <ArrowDownRight size={19} />
                  View my work
                </a>
                <a
                  className="btn social" aria-label="GitHub"
                  target="_blank"
                  rel="noreferrer"
                  href={profile.github}
                >
                  <Github size={20} />
                  <span>GitHub</span>
                </a>
                <a
                  className="btn social"
                  aria-label="LinkedIn"
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Linkedin size={20} />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>
            <Stack />
          </div>
        </section>
        <section className="wrap blockSection" id="work">
          <h2>
            <Letters text="Selected work."/>
          </h2>
          <Localis />
          <GitHubProjects />
        </section>
        <section id="about">
          <div className="wrap about">
            <div>
              <h2>
                <Letters text="About me."/>
              </h2>
              <p>
                I study Computer Science Engineering at Jain University in
                Bengaluru, with a focus on AI and machine learning.
              </p>
              <p>
                I like problems that start with a simple question. For LOCALIS,
                it was how two counters could keep taking bookings without
                selling the same seat twice.
              </p>
            </div>
            <dl>
              <div>
                <dt>Education</dt>
                <dd>
                  B.Tech in Computer Science Engineering
                  <br />
                  AI &amp; ML · Jain University
                </dd>
              </div>
              <div>
                <dt>Working with</dt>
                <dd>Python, Java, TypeScript and Next.js</dd>
              </div>
              <div>
                <dt>Currently exploring</dt>
                <dd>
                  Data structures, machine learning and distributed systems
                </dd>
              </div>
              <div>
                <dt>Hackathons</dt>
                <dd>
                  Smart India Hackathon 2026
                  <br />
                  Selected internally and nominated for the national round
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
      <Contact />
    </>
  );
}

