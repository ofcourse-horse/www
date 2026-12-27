import React, { useEffect, useRef } from "react";

export function Skyline() {
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    function draw() {
      const w = (canvas.width = Math.round(canvas.clientWidth / 3));
      const h = (canvas.height = Math.round(canvas.clientHeight / 3));
      const floor = h - 30;
      let seed = 872;
      const rand = (n) =>
        Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
      function rect(x, y, a, b, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, a, b);
      }
      for (let i = 0; i < w * 0.78; i++) {
        const x = rand(w),
          y = rand(floor);
        if (Math.abs(x / w - 0.5) < 0.21 && y > h * 0.36) continue;
        const color = [
          "#864cd5",
          "#573888",
          "#ffe98d",
          "#ff419f",
          "#59eaff",
          "#fff2cf",
        ][rand(i % 7 ? 2 : 6)];
        rect(x, y, 1, 1, color);
        if (i % 13 === 0) {
          rect(x - 1, y, 3, 1, color);
          rect(x, y - 2, 1, 5, color);
        }
      }
      for (const [fx, fy, c] of [
        [0.14, 0.22, "#ff48bc"],
        [0.87, 0.37, "#54dffb"],
        [0.77, 0.12, "#af65ff"],
      ]) {
        for (let i = 0; i < 11; i++) {
          ctx.globalAlpha = 1 - i / 11;
          rect(Math.floor(w * fx) + 2 * i, Math.floor(h * fy) - i, 3, 1, c);
        }
        ctx.globalAlpha = 1;
      }
      // Three receding layers of buildings, with a valley behind the controls.
      for (let layer = 0; layer < 3; layer++) {
        for (let x = -5; x < w;) {
          const width = 4 + rand(9) + layer * 2;
          const edge = Math.max(0, Math.abs(x / w - 0.5) * 2 - 0.32);
          const height =
            3 + rand(7) + Math.round(edge * (35 + rand(64) - layer * 18));
          const y = floor - height;
          const wall = ["#582190", "#311369", "#130e34"][layer];
          const trim = ["#9a36db", "#762acb", "#482887"][layer];
          rect(x, y, width, height, wall);
          rect(x, y, width, 1, trim);
          rect(x, y, 1, height, trim);
          if (rand(3) === 1) {
            rect(x + 2, y - 3, width - 4, 3, wall);
            rect(x + 2, y - 10, 1, 9, trim);
            rect(x + 2, y - 10, 1, 1, "#ff42ac");
          }
          for (let a = 2; a < width - 1; a += 3)
            for (let b = 3; b < height; b += 3)
              if (!rand(3))
                rect(
                  x + a,
                  y + b,
                  rand(2) + 1,
                  1,
                  rand(6) ? trim : ["#ff46ad", "#36dafa", "#ffa149"][rand(3)],
                );
          x += width + rand(2);
        }
      }
      rect(0, floor, w, 30, "#160d36");
      rect(0, floor, w, 1, "#c146f4");
      for (const y of [2, 5, 10, 18, 29]) rect(0, floor + y, w, 1, "#492083");
      for (let i = -40; i <= 40; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * 7, floor + 1);
        ctx.lineTo(w / 2 + i * 39, h);
        ctx.strokeStyle = "#6f2cba";
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }
    }
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}
