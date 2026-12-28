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
    "Do I need to install anything?",
    "Nope. Pick a game and it opens in your browser. No plugins or account required.",
  ],
  [
    "Can I send a game to a friend?",
    "Open the game and copy the address from your browser. The link takes your friend straight to the game. Your save stays with you.",
  ],
  [
    "Where’s my progress?",
    "Your saves and stamps stay in this browser on this device. They won’t sync to another device, and clearing site data erases them.",
  ],
  [
    "Does my game have to be about transit?",
    "No. We started with trains, toll booths and drawbridges. We’d love to see what you come up with, from deep-sea fishing to competitive gardening.",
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
            Think you can fix <em>rush hour?</em>
          </h1>
          <p>
            Run a train station, work the toll booths or raise the drawbridges. <br />
            Play all three games free in your browser.
          </p>
          <div className="actions">
            <a href="#arcade">
              <Gamepad2 />
              Pick a game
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
            We made the first three games. Want to make the next one?
            AI-assisted games are welcome, too.
          </p>
          <div className="cards">
            <article>
              <h3>01 &nbsp; Start small</h3>Fork the{" "}
              <a href="https://github.com/ofcourse-horse/games">games repo</a>{" "}
              and use the starter template. One good idea is plenty.
            </article>
            <article>
              <h3>02 &nbsp; Give it a spin</h3>Play a few rounds in the local
              player. Try the phone layout, check the controls and run the
              tests.
            </article>
            <article>
              <h3>03 &nbsp; Send it in</h3>Follow the{" "}
              <a href="https://github.com/ofcourse-horse/games/blob/main/CONTRIBUTING.md">
                contributor guide
              </a>{" "}
              to open a pull request. We review every game before it goes live.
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
