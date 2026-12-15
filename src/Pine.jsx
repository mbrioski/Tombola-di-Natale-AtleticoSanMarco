import React, { useEffect, useRef } from "react";

function paint(canvas, seed) {
  const c = canvas.getContext("2d");
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, 420, 360);
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function line(x, y, a, b, w, color) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
  }
  function twig(x, y, a, b, r) {
    line(x, y, a, b, 2, "#674b27");
    const angle = Math.atan2(b - y, a - x);
    for (let i = 0; i < 320; i++) {
      const t = rand(),
        u = x + (a - x) * t,
        v = y + (b - y) * t;
      const length = r * (0.45 + 0.65 * rand()) * (1 - 0.38 * t);
      const direction = angle + (rand() - 0.5) * (3.1 - 1.6 * t);
      const color = [
        "#112f22",
        "#214b36",
        "#50704b",
        "#2d5739",
        "#143f31",
        "#748458",
      ][Math.floor(rand() * 6)];
      line(
        u,
        v,
        u + Math.cos(direction) * length,
        v + Math.sin(direction) * length,
        0.55 + rand() * 1.25,
        color,
      );
    }
  }
  function berries(x, y) {
    for (const [a, b, r] of [
      [-10, -9, 10],
      [9, -5, 9],
      [-1, 8, 11],
    ]) {
      const u = x + a,
        v = y + b;
      const g = c.createRadialGradient(u - 4, v - 5, 0, u, v, r);
      ["#ffd49e", "#df3921", "#ae1013", "#6a1212"].forEach((col, i) =>
        g.addColorStop([0, 0.17, 0.7, 1][i], col),
      );
      c.fillStyle = g;
      c.beginPath();
      c.arc(u, v, r, 0, Math.PI * 2);
      c.fill();
    }
  }
  for (const [a, b] of [
    [350, -3],
    [270, 61],
    [182, 106],
    [100, 164],
    [45, 244],
    [-6, 314],
  ]) {
    twig(-5, -5, a, b, 51);
  }
  berries(230, 49);
  berries(40, 200);
  for (const [a, b] of [
    [260, 2],
    [155, 55],
    [46, 134],
    [3, 214],
    [119, 116],
  ]) {
    twig(-5, -5, a, b, 55);
  }
  berries(136, 78);
  berries(68, 105);
  berries(190, 6);
  for (let i = 0; i < 42; i++) {
    const x = rand() * 385,
      y = (1 - x / 385) * (190 + rand() * 155);
    const r = rand() * 2 + 0.7;
    c.fillStyle = "#c39847";
    c.beginPath();
    if (i % 5 === 0) {
      c.moveTo(x, y - r * 5);
      for (let j = 0; j < 4; j++)
        c.quadraticCurveTo(
          x,
          y,
          x + Math.cos((j * Math.PI) / 2) * r * 5,
          y + Math.sin((j * Math.PI) / 2) * r * 5,
        );
    } else c.arc(x, y, r, 0, 7);
    c.fill();
  }
}
export default function Pine() {
  const ref = useRef(null);
  useEffect(() => {
    Array.from(ref.current.children).forEach((el, i) => paint(el, 56 + i));
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className="pine">
      {[1, 2, 3, 4].map((n) => (
        <canvas key={n} width="840" height="720" />
      ))}
    </div>
  );
}
