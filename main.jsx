import React from "react";
import { createRoot } from "react-dom/client";
import { Button } from "@usefragments/ui";
import { Gamepad2, CodeXml, Dices, Plus } from "lucide-react";
import "@usefragments/ui/styles";
import "@fontsource/barlow-condensed/latin-700-italic.css";
import "./styles.css";
import { Skyline } from "./sky";
import { Arcade, Player, useGames } from "./arcade";
const faq = [
  [
    "What can I play?",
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
    "Where are my saves?",
    "Saves and stamps live in this browser on this device. Clearing site data will erase them.",
  ],
  ["Does a horse count as transit?", "Of course."],
];

function Brand({ mascot = "horse-mascot.png" }) {
  return (
    <a className="brand" href="#home">
      <img
        src={`${import.meta.env.BASE_URL}${mascot}`}
        alt=""
        width="49"
        height="49"
      />
      ofcourse<span>.horse</span>
    </a>
  );
}

function App() {
  const { games, retry, active, open, close, book, setBook, earned, progress } =
    useGames();
  return (
    <div id="home">
      <header>
        <div className="wrap row">
          <Brand mascot="horse-header.png" />
          <nav>
            <a href="#arcade">Arcade</a>
            <a href="#creators">For creators</a>
            <a href="#faq">FAQ</a>
          </nav>
          <Button
            className="random"
            disabled={!games?.length}
            onClick={() =>
              open(games[Math.floor(Math.random() * games.length)])
            }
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
            width="2172"
            height="724"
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
              Play a game
            </a>
            <a href="#creators">
              <CodeXml />
              For creators
            </a>
          </div>
        </section>
        <Arcade
          games={games}
          retry={retry}
          open={open}
          book={book}
          setBook={setBook}
          earned={earned}
        />
        <section className="wrap" id="creators">
          <h2>
            <CodeXml /> For creators
          </h2>
          <p>
            Making a game just for fun? AI-assisted games are welcome here. Give
            yours a few rounds, then send it our way.
          </p>
          <div className="cards">
            <article>
              <h3>01 &nbsp; Make a game</h3>Build something people can play in a
              browser. Trains are optional.
            </article>
            <article>
              <h3>02 &nbsp; Open a pull request</h3>Follow the{" "}
              <a href="https://github.com/ofcourse-horse/games/blob/main/CONTRIBUTING.md">
                contributor guide
              </a>
              . Tell us how to play and what to try first.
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
      {active !== null && (
        <Player progress={progress} game={active} close={close} />
      )}
    </div>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
