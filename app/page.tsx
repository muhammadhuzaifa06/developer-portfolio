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
  Blocks,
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
          Huzaifa<span>.</span>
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
          Get in touch<span>.</span>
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

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <section id="home">
          <div className="wrap hero">
            <div className="intro">
              <div className="available">Open to internships</div>
              <h1>
                Muhammad
                <br />
                Huzaifa<span>.</span>
              </h1>
              <p>
                I’m a computer science student in Bengaluru, specialising in{" "}
                <b>AI &amp; machine learning</b> and building software that
                works offline.
              </p>
              <div className="actions flex flex-wrap items-center gap-4">
                <a className="btn dark" href="#work">
                  <Blocks size={19} />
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
            Selected work<span>.</span>
          </h2>
          <Localis />
          <GitHubProjects />
        </section>
        <section id="about">
          <div className="wrap about">
            <div>
              <h2>
                About me<span>.</span>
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
