import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "@usefragments/ui";
import {
  Gamepad2,
  CodeXml,
  Dices,
  Play,
  X,
  Plus,
  Clapperboard,
  Zap,
} from "lucide-react";
import "@usefragments/ui/styles";
import "@fontsource/barlow-condensed/latin-700-italic.css";
import "./styles.css";
import { Skyline } from "./sky";
import { Scene } from "./scene";

const entries = [
  [
    "Star Sprint",
    "Games",
    "Tap or press Space to switch lanes. Catch the falling stars before you miss three.",
  ],
  [
    "Last Train Home",
    "Animations",
    "A window seat, a warm sunset and a very long ride.",
  ],
  [
    "Slime Hop",
    "Games",
    "Tap or press Space to jump over the spikes. How far can you go?",
  ],
];
const faq = [
  [
    "Which games are coming first?",
    "In Everything is delayed, decide whether to hold a train for a few more riders. In Nobody has exact change, choose which toll booths to open as rush hour hits. In Bridge is up, raise the drawbridge for a sailboat and watch the line of cars grow.",
  ],
  [
    "Will every game be about transit?",
    "No. Transit is just our opening act. We’ll add other kinds of games as the arcade grows.",
  ],
  [
    "Do I need to install anything?",
    "Just open a game in your browser. No Flash, plugins or app store trips.",
  ],
  [
    "Are the demos part of the first three?",
    "The demos are here to try while we bring the train station, toll plaza and drawbridges over to ofcourse.horse.",
  ],
  ["Does a horse count as transit?", "Of course."],
];

function Brand() {
  return (
    <a className="brand" href="#home">
      <img src={`${import.meta.env.BASE_URL}horse-mascot.png`} alt="" />
      ofcourse<span>.horse</span>
    </a>
  );
}

function Arcade({ open }) {
  const [filter, select] = useState("All");
  return (
    <section className="wrap" id="arcade">
      <div className="row">
        <h2>
          <Zap fill="currentColor" /> Browser demos
        </h2>
        <div className="filters">
          {["All", "Games", "Animations"].map((label) => (
            <Button
              key={label}
              className="filter"
              aria-pressed={filter === label}
              onClick={() => select(label)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <div className="cards">
        {entries.map(
          ([title, type], i) =>
            (filter === "All" || type === filter) && (
              <button className="card" key={title} onClick={() => open(i)}>
                <Scene id={i} />
                <span className={i === 1 ? "tag animation" : "tag"}>
                  {i === 1 ? <Clapperboard /> : <Gamepad2 />}
                  {type.slice(0, -1)}
                </span>
                <span className="title">
                  {title}
                  <Play fill="currentColor" />
                </span>
              </button>
            ),
        )}
      </div>
    </section>
  );
}

function Player({ id, close }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
    ref.current.querySelector("canvas[role]")?.focus();
  }, []);
  return (
    <dialog ref={ref} onClose={close} aria-label={entries[id][0]}>
      <div className="row">
        <h2>{entries[id][0]}</h2>
        <Button
          className="filter"
          aria-label="Close"
          onClick={() => ref.current.close()}
        >
          <X />
        </Button>
      </div>
      <p>{entries[id][2]}</p>
      <Scene id={id} live />
    </dialog>
  );
}

function App() {
  const [active, open] = useState(null);
  return (
    <div id="home">
      <header>
        <div className="wrap row">
          <Brand />
          <nav>
            <a href="#arcade">Arcade</a>
            <a href="#creators">For creators</a>
            <a href="#faq">FAQ</a>
          </nav>
          <Button
            className="random"
            onClick={() => open(Math.floor(Math.random() * entries.length))}
          >
            <Dices /> Surprise me
          </Button>
        </div>
      </header>
      <main>
        <section className="hero">
          <Skyline />
          <img
            className="logo"
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="ofcourse.horse"
          />
          <h1>
            The internet is your <em>arcade.</em>
          </h1>
          <p>
            Small games and animations, right in your browser. <br />
            Our first three games put you in charge of rush hour.
          </p>
          <div className="actions">
            <a href="#arcade">
              <Gamepad2 />
              Try the demos
            </a>
            <a href="#creators">
              <CodeXml />
              For creators
            </a>
          </div>
        </section>
        <Arcade open={open} />
        <section className="wrap" id="creators">
          <h2>
            <CodeXml /> For creators
          </h2>
          <p>
            We’re making games for the arcade ourselves. There’s room for
            yours, too.
          </p>
          <div className="cards">
            <article>
              <h3>01 &nbsp; Make a game</h3>Build something people can play in
              a browser. Trains are optional.
            </article>
            <article>
              <h3>02 &nbsp; Open a pull request</h3>When submissions open, send
              us your game in a pull request. Tell us how to play and what to
              try first.
            </article>
            <article>
              <h3>03 &nbsp; Review together</h3>We’ll play your game and discuss
              any changes with you in the pull request before it goes live.
            </article>
          </div>
        </section>
        <section className="wrap" id="faq">
          <h2>FAQ</h2>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
      <footer className="wrap row">
        <Brand />
        <a href="#home">Back to top ↑</a>
      </footer>
      {active !== null && <Player id={active} close={() => open(null)} />}
    </div>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
