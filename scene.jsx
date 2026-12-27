import React, { useRef, useEffect } from "react";

const ink = "#150f35",
  gold = "#ffce29",
  cream = "#fff2cf";
const sprites = [
  [
    "     ww",
    "    wccw",
    "    wccw",
    "   wbbbbw",
    "   wbccbw",
    "  pwwbbwwp",
    " ppwwwwwwpp",
    "pp wwwwww pp",
    "p  oo  oo  p",
    "   yy  yy",
    "   w    w",
  ],
  [
    "k         k",
    "kk       kk",
    "kpk     kpk",
    "kkkkkkkkkkk",
    "kkkkkkkkkkk",
    "kyykkkkkyyk",
    "kyykkpkkkyy",
    " kkkkkkkkk",
    "  kkkkkkk",
    " kkkkkkkkk",
    " kkkkkkkkk  kk",
    " kkkkkkkkk  kk",
    "kkkkkkkkkkkkk",
  ],
  [
    "    kkkkk",
    "  kkaaaagkk",
    " kgaawwaaggk",
    " kgawaaaaggk",
    "kgaaaaaaagggk",
    "kgakaaaakaggk",
    "kgakaaaakaggk",
    "kgaakkkkagggk",
    " kgggggggggk",
    "  kkkkkkkkk",
  ],
  ["  y", " ywy", "yywyy", " yyy", "  y"],
];
function paint(ctx, id, t, live, x, y, lane) {
  function box(a, b, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(a), Math.round(b), w, h);
  }
  function disc(a, b, r, c) {
    for (let j = -r; j <= r; j++) {
      const l = Math.round(Math.sqrt(r * r - j * j));
      box(a - l, b + j, 2 * l + 1, 1, c);
    }
  }
  function sprite(i, a, b, s) {
    const palette = {
      k: ink,
      p: "#ff397c",
      w: cream,
      b: "#2644bd",
      c: "#46f7ff",
      g: "#15b86d",
      a: "#acff55",
      o: "#ff622e",
      y: gold,
    };
    sprites[i].forEach((line, row) =>
      [...line].forEach((v, col) => {
        if (v !== " ") box(a + col * s, b + row * s, s, s, palette[v]);
      }),
    );
  }
  const grad = ctx.createLinearGradient(0, 0, 0, 90);
  const colors = [
    ["#260c68", "#6232ce", "#ff499e"],
    ["#d34988", "#ff9654", "#ffef95"],
    ["#09a8e4", "#6afff8", "#fffd9a"],
  ][id];
  colors.forEach((c, i) => grad.addColorStop(i / 2, c));
  box(0, 0, 160, 90, grad);
  if (id === 0) {
    for (let n = 0; n < 100; n++)
      box(
        (n * 47) % 160,
        (n * n * 23 + t * 24) % 90,
        1,
        n % 5 ? 1 : 4,
        n % 3 ? "#b9a1ff" : cream,
      );
    disc(134, 22, 17, "#ec5ab4");
    disc(131, 19, 14, "#ff915b");
    for (let n = 0; n < 4; n++) box(117, 14 + n * 6, 29, 2, "#ffbf68");
    for (let j = -27; j < 28; j++)
      if (j < 0 || j > 15) box(134 + j, 22 - j * 0.28, 2, 3, "#ffd3ac");
    for (let n = 0; n < 85; n++) {
      const h = 14 + 8 * Math.sin(n * 0.55) + 7 * Math.cos(n * 0.23);
      box(n * 2, 90 - h, 2, 32, "#2f1366");
    }
    if (live) {
      sprite(3, x - 5, y, 2);
      sprite(0, lane - 12, 60, 2);
    } else {
      sprite(3, 29, 25, 2);
      sprite(0, 56, 21, 4);
    }
  } else {
    if (id === 1) disc(108, 35, 22, "#ffef98");
    for (let i = 0; i < 23; i++) {
      let a = 180 - ((i * 71 + t * 4) % 220),
        b = (i * 23) % 43;
      box(a, b, 16 + (i % 12), 2, id === 1 ? "#ffbb7e" : cream);
      box(a + 5, b - 2, 8, 2, id === 1 ? "#ffbb7e" : cream);
    }
    for (let layer = 0; layer < 3; layer++) {
      for (let j = 0; j < 60; j++) {
        const a = j * 3 + t * (3 + layer * 5);
        const b = Math.round(
          47 + layer * 11 + 8 * Math.cos(a * 0.08) + 6 * Math.sin(a * 0.15),
        );
        const color = (
          id === 1
            ? ["#d45475", "#923563", "#4b2052"]
            : ["#49d6c1", "#11a49f", "#076674"]
        )[layer];
        if (id === 1) box(3 * j, b, 3, 48, color);
        else disc(j * 3, b, 10, color);
      }
    }
    if (id === 1) {
      const a = 180 - ((t * 50) % 210);
      box(a, 8, 3, 80, ink);
      box(a - 6, 14, 15, 2, ink);
      box(0, 79, 160, 11, ink);
      box(0, 79, 160, 2, "#f9557d");
      sprite(1, 49, 29 + Math.sin(t * 3), 4);
      for (let i = 0; i < 4; i++) box(15 + i * 36, 81, 3, 10, "#673461");
    } else {
      box(0, 73, 160, 17, "#502645");
      for (let j = 0; j < 40; j++)
        box(j * 4, 73, 4, 5 + ((j * 7) % 6), "#aa5736");
      box(0, 73, 160, 5, "#61c32b");
      box(0, 72, 160, 2, "#daff48");
      if (live) {
        for (let j = 0; j < 12; j++) box(x - j / 2, 61 + j, j + 1, 1, cream);
        sprite(2, 19, 53 - y, 2);
      } else {
        sprite(2, 54, 22, 4);
        for (let j = 0; j < 3; j++) sprite(3, 109 + j * 12, 34 - j * 8, 2);
      }
    }
  }
}

export function Scene({ id, live = false }) {
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d");
    let time = 0,
      prev = 0,
      frame,
      started = id === 1,
      over = false,
      points = 0,
      miss = 0;
    let lane = 43,
      x = id === 0 ? 117 : 160,
      y = 0,
      jump = -1;
    function action() {
      if (over) {
        over = false;
        started = false;
        points = miss = y = 0;
        x = id === 0 ? 117 : 160;
        lane = 43;
        jump = -1;
      }
      if (started) {
        if (id === 0) lane = 160 - lane;
        else if (y === 0) jump = time;
      }
      started = true;
    }
    function draw(now) {
      const dt = Math.min(0.04, (now - prev) / 1000);
      prev = now;
      if (started && !over) {
        time += dt;
        if (id === 0) {
          y += dt * Math.min(140, 54 + points * 3);
          if (y >= 60) {
            if (x === lane) points++;
            else if (++miss === 3) over = true;
            y = 0;
            x = Math.random() < 0.5 ? 43 : 117;
          }
        } else if (id === 2) {
          x -= dt * Math.min(145, 80 + points * 4);
          y = Math.max(0, 34 * (1 - ((time - jump - 0.34) / 0.34) ** 2));
          if (x > 16 && x < 48 && y < 11) over = true;
          if (x < -8) {
            points++;
            x = 160 + Math.random() * 45;
          }
        }
      }
      paint(ctx, id, time, live, x, y, lane);
      if (live && id !== 1) {
        ctx.fillStyle = ink;
        ctx.fillRect(0, 0, 160, 12);
        ctx.font = "bold 8px monospace";
        ctx.fillStyle = gold;
        ctx.fillText(
          "SCORE " + points + (id === 0 ? "     LIVES " + (3 - miss) : ""),
          5,
          9,
        );
        if (!started || over) {
          ctx.fillStyle = ink;
          ctx.fillRect(14, 34, 132, 20);
          ctx.fillStyle = cream;
          ctx.fillText(
            over ? "GAME OVER • TAP TO RETRY" : "TAP OR SPACE TO START",
            23,
            47,
          );
        }
      }
      if (live) frame = requestAnimationFrame(draw);
    }
    draw(0);

    canvas.onclick = action;
    canvas.onkeydown = (e) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        if (!e.repeat) action();
      }
    };
    return () => cancelAnimationFrame(frame);
  }, [id, live]);
  const game = live && id !== 1;
  return (
    <canvas
      width="160"
      height="90"
      ref={ref}
      tabIndex={game ? 0 : undefined}
      role={game ? "button" : undefined}
      aria-label={game ? "Play game" : undefined}
    />
  );
}
