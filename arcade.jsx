import { useCallback, useEffect, useRef, useState } from "react";
import { catalog, mount } from "@ofcourse-horse/sdk";
import { Button } from "@usefragments/ui";
import { Gamepad2, Play, Zap } from "lucide-react";

import { collected, updateBook, challenges } from "./stamps";
const root = import.meta.env.VITE_GAMES_URL || "https://games.ofcourse.horse/";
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
  const [active, open] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    read(new URL("catalog.json", root), controller.signal)
      .then(({ data, url }) => {
        const list = catalog(data, new URL("./", url));
        setGames(list);
        try {
          setEarned(updateBook(list).earned);
        } catch {
          /* Storage may be disabled. */
        }
        const id = new URLSearchParams(location.search).get("game");
        if (id) open(list.find((g) => g.id === id) || null);
      })
      .catch(() => {
        if (!controller.signal.aborted) setGames([]);
      });
    return () => controller.abort();
  }, []);
  function close(destination) {
    setBook(destination === "stamps");
    requestAnimationFrame(() =>
      document.querySelector("#arcade")?.scrollIntoView(),
    );
    if (new URLSearchParams(location.search).has("game"))
      history.replaceState(null, "", location.pathname + "#arcade");
    open(null);
  }
  return { games, active, open, close, book, setBook, earned, progress };
}

export function Arcade({ games, open, book, setBook, earned }) {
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
            Take a shift at the station, the toll plaza and the drawbridges.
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
        <p role="status">Loading games…</p>
      ) : !games.length ? (
        <p role="alert">
          The games couldn’t load. <a href="./">Try again</a>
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
              <button className="card" key={game.id} onClick={() => open(game)}>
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
              </button>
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
    frame = useRef(),
    session = useRef();
  const [error, fail] = useState(""),
    [text, request] = useState(""),
    [ready, setReady] = useState(false);
  useEffect(() => {
    dialog.current.showModal();
    const controller = new AbortController();
    read(game.entry, controller.signal)
      .then(({ data }) => {
        if (controller.signal.aborted) return;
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
          if (type === "ready") setReady(true);
          if (type === "share") request(value);
          if (type === "error") fail(value);
        });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          fail("Game unavailable. Close and try again.");
      });
    return () => {
      controller.abort();
      session.current?.dispose();
    };
  }, [game, progress]);
  async function share() {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set("game", game.id);
    try {
      if (navigator.share) await navigator.share({ text, url: url.href });
      else await navigator.clipboard.writeText(text + " " + url.href);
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
      {(!ready || error) && (
        <Button className="filter" onClick={() => dialog.current.close()}>
          Back to arcade
        </Button>
      )}
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        !ready && <p role="status">Loading…</p>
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
        ref={frame}
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        title={game.title}
      />
    </dialog>
  );
}
