import { useCallback, useEffect, useRef, useState } from "react";
import { catalog, mount } from "@ofcourse-horse/sdk";
import { Button } from "@usefragments/ui";
import { Gamepad2, Play, Zap } from "lucide-react";

import { collected, updateBook, challenges } from "./stamps";
const root = import.meta.env.VITE_GAMES_URL || "https://games.ofcourse.horse/";
const minimumGameLoadMs = 2000;

function gameUrl(game) {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set("game", game.id);
  return url.href;
}

function linkedGame(games) {
  const id = new URLSearchParams(location.search).get("game");
  return games.find((game) => game.id === id) ?? null;
}

function Loader({ label }) {
  return (
    <div className="loader" role="status" aria-label={label}>
      <picture>
        {/* Embedded SVGs don't always inherit the page's motion preference. */}
        <source
          media="(prefers-reduced-motion: reduce)"
          srcSet={`${import.meta.env.BASE_URL}logo.png`}
        />
        <img
          src={`${import.meta.env.BASE_URL}ofcourse-horse-loader.svg`}
          alt=""
          width="1694"
          height="815"
        />
      </picture>
      <span aria-hidden="true">{label}…</span>
    </div>
  );
}

async function read(url, signal) {
  const response = await fetch(url, {
    signal,
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    cache: "no-cache",
  });
  if (!response.ok) throw Error("Game server unavailable");
  const resolved = new URL(response.url);
  if (new URL(root).origin !== resolved.origin)
    throw Error("Unexpected game origin");
  return { data: await response.json(), url: resolved };
}

export function useGames() {
  const [games, setGames] = useState(null);
  const [attempt, setAttempt] = useState(0);
  function retry() {
    setGames(null);
    setAttempt((n) => n + 1);
  }
  const [book, setBook] = useState(false);
  const [earned, setEarned] = useState({});
  const progress = useCallback(
    (id, day) => {
      const result = updateBook(games, id, day);
      setEarned(result.earned);
      return result.awards;
    },
    [games],
  );
  const [active, setActive] = useState(null);
  function open(game) {
    history.pushState({ fromArcade: true }, "", gameUrl(game));
    setActive(game);
  }
  useEffect(() => {
    // An open player handles Back itself so it can flush saves before unmount.
    if (!games || active) return;
    const restore = () => setActive(linkedGame(games));
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [games, active]);
  useEffect(() => {
    const controller = new AbortController();
    read(new URL("catalog.json", root), controller.signal)
      .then(({ data, url }) => {
        if (controller.signal.aborted) return;
        const list = catalog(data, new URL("./", url));
        setGames(list);
        try {
          setEarned(updateBook(list).earned);
        } catch {
          /* Storage may be disabled. */
        }
        setActive(linkedGame(list));
      })
      .catch(() => {
        if (!controller.signal.aborted) setGames([]);
      });
    return () => controller.abort();
  }, [attempt]);
  function close(destination) {
    setBook(destination === "stamps");
    setActive(null);
    if (linkedGame(games) !== active) return;
    const scroll = () => document.querySelector("#arcade")?.scrollIntoView();
    if (history.state?.fromArcade) {
      window.addEventListener("popstate", () => requestAnimationFrame(scroll), {
        once: true,
      });
      history.back();
    } else {
      const url = new URL(location.href);
      url.searchParams.delete("game");
      url.hash = "arcade";
      history.replaceState(null, "", url);
      requestAnimationFrame(scroll);
    }
  }
  return { games, retry, active, open, close, book, setBook, earned, progress };
}

export function Arcade({ games, retry, open, book, setBook, earned }) {
  return (
    <section className="wrap" id="arcade">
      <div className="row">
        <h2>
          <Zap fill="currentColor" />
          Arcade
        </h2>
        <div className="filters">
          {["Games", "Stamp book"].map((label, i) => (
            <Button
              key={label}
              className="filter"
              aria-pressed={book === Boolean(i)}
              onClick={() => setBook(Boolean(i))}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      {book && games?.length > 0 && (
        <section className="challenges">
          <h3>
            Arcade stamps · {Object.keys(earned).length} / {challenges.length}
          </h3>
          <p>
            Earn stamps as you play. To get <strong>Day tripper</strong>, finish
            one day at the train station, one at the toll plaza and one at the
            drawbridges.
          </p>
          <ul>
            {challenges.map(([id, title, hint]) => (
              <li key={id} className={earned[id] ? "won" : ""}>
                <span aria-label={earned[id] ? "Earned" : "Locked"}>
                  {earned[id] ? "★" : "☆"}
                </span>
                <div>
                  <strong>{title}</strong>
                  <br />
                  {hint}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!games ? (
        <Loader label="Loading games" />
      ) : !games.length ? (
        <p role="alert">
          The games couldn’t load.{" "}
          <Button className="random" onClick={retry}>
            Try again
          </Button>
        </p>
      ) : (
        <div className="cards">
          {games.map((game) => {
            const earned = collected(game);
            return book ? (
              <article key={game.id}>
                <h3>{game.title}</h3>
                <p>
                  {earned.length} / {game.stamps.length} stamps
                </p>
                {game.stamps.map((s) => (
                  <div key={s.id}>
                    {earned.includes(s.id) ? "★" : "☆"} {s.title}
                  </div>
                ))}
              </article>
            ) : (
              <a
                className="card"
                key={game.id}
                href={gameUrl(game)}
                onClick={(event) => {
                  if (
                    event.button !== 0 ||
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  event.preventDefault();
                  open(game);
                }}
              >
                <img
                  width="640"
                  height="360"
                  alt=""
                  src={game.thumbnail}
                  referrerPolicy="no-referrer"
                />
                <span className="tag">
                  <Gamepad2 /> Game
                </span>
                <span className="title">
                  {game.title}
                  <Play fill="currentColor" />
                </span>
                <span className="caption">{game.description}</span>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function Player({ game, close, progress }) {
  const [award, setAward] = useState("");
  useEffect(() => {
    if (!award) return;
    const timeout = setTimeout(() => setAward(""), 4000);
    return () => clearTimeout(timeout);
  }, [award]);
  const dialog = useRef(),
    leave = useRef(),
    frame = useRef(),
    session = useRef();
  const [error, fail] = useState(""),
    [text, request] = useState(""),
    [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const player = dialog.current;
    player.showModal();
    const leaveOnBack = () => {
      if (new URLSearchParams(location.search).get("game") !== game.id)
        player.close();
    };
    window.addEventListener("popstate", leaveOnBack);
    return () => window.removeEventListener("popstate", leaveOnBack);
  }, [game]);
  useEffect(() => {
    if (ready) frame.current.focus();
  }, [ready]);
  useEffect(() => {
    const controller = new AbortController();
    const revealAt = performance.now() + minimumGameLoadMs;
    let reveal;
    read(game.entry, controller.signal)
      .then(({ data }) => {
        if (controller.signal.aborted || !dialog.current.open) return;
        session.current = mount(frame.current, game, data, (type, value) => {
          if (type === "exit") dialog.current.close(value);
          if (type === "finishDay" || type === "stamps") {
            try {
              const awards = progress(
                game.id,
                type === "finishDay" ? value : undefined,
              );
              if (awards.length) setAward(awards.join(" · "));
            } catch {
              fail("Could not save arcade stamps.");
            }
          }
          if (type === "ready") {
            const remaining = Math.ceil(revealAt - performance.now());
            if (remaining > 0)
              reveal = setTimeout(() => setReady(true), remaining);
            else setReady(true);
          }
          if (type === "share") request(value);
          if (type === "error") {
            clearTimeout(reveal);
            fail(value);
          }
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) fail("Game unavailable.");
      });
    return () => {
      clearTimeout(reveal);
      controller.abort();
      session.current?.dispose();
      session.current = null;
    };
  }, [game, progress, attempt]);
  async function share() {
    const url = gameUrl(game);
    try {
      if (navigator.share) await navigator.share({ text, url });
      else await navigator.clipboard.writeText(text + " " + url);
      request("");
    } catch (e) {
      if (e.name !== "AbortError") fail("Sharing unavailable in this browser.");
    }
  }
  return (
    <dialog
      className="player"
      ref={dialog}
      onClose={async () => {
        await session.current?.close();
        close(dialog.current.returnValue);
      }}
      aria-label={game.title}
    >
      {award && (
        <div className="award" role="status">
          ★ Arcade stamp · {award}
        </div>
      )}
      {!ready && !error && <Loader label={`Loading ${game.title}`} />}
      {(!ready || error) && (
        <Button
          ref={leave}
          className="filter leave"
          onClick={() => dialog.current.close()}
        >
          Back to arcade
        </Button>
      )}
      {error && (
        <div className="player-error" role="alert">
          {error}
          {!ready && (
            <Button
              className="random"
              onClick={() => {
                fail("");
                setAttempt((n) => n + 1);
                leave.current.focus();
              }}
            >
              Try again
            </Button>
          )}
        </div>
      )}
      {text && (
        <div className="share">
          <p>{text}</p>
          <Button onClick={share}>
            {navigator.share ? "Share" : "Copy with link"}
          </Button>{" "}
          <Button onClick={() => request("")}>Cancel</Button>
        </div>
      )}
      <iframe
        key={attempt}
        inert={!ready}
        ref={frame}
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        title={game.title}
      />
    </dialog>
  );
}
