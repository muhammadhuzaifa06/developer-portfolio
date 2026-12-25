"use client";
import { useRef, useEffect, useState } from "react";
import { Layers, Layers2 } from "lucide-react";
import { gsap } from "gsap";
import { Vector2, MathUtils } from "three";

export function Stack() {
  const [spread, setSpread] = useState(false);
  const scene = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const root = scene.current!;
    const layers = Array.from(root.querySelectorAll("img"));
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const target = new Vector2(),
        current = new Vector2();
      function move(e: PointerEvent) {
        if (e.pointerType === "touch") return;
        const b = root.getBoundingClientRect();
        target
          .set(
            (e.clientX - b.left) / b.width - 0.5,
            (e.clientY - b.top) / b.height - 0.5,
          )
          .clampScalar(-0.5, 0.5);
      }
      function leave() {
        target.set(0, 0);
      }
      function tick(time: number) {
        current.lerp(target, 0.095);
        const scroll = MathUtils.clamp(
          window.scrollY / root.offsetHeight,
          0,
          1,
        );
        if (scroll >= 1.0) return;
        layers.forEach((img, i) => {
          const depth = i - 1;
          const x = current.x * (i + 1) * 9;
          const y =
            current.y * (i + 1) * 7 +
            Math.sin(time * 1.38 - i * 0.48) * 4 -
            depth * scroll * 19;
          img.style.transform =
            "translate3d(" +
            x +
            "px," +
            y +
            "px,0) rotate(" +
            current.x * depth * 2 +
            "deg)";
        });
      }
      const observer = new IntersectionObserver(([entry]) =>
        entry.isIntersecting ? gsap.ticker.add(tick) : gsap.ticker.remove(tick),
      );
      observer.observe(root);
      root.addEventListener("pointermove", move);
      root.addEventListener("pointerleave", leave);
      return () => {
        observer.disconnect();
        gsap.ticker.remove(tick);
        root.removeEventListener("pointermove", move);
        root.removeEventListener("pointerleave", leave);
        layers.forEach((el) => (el.style.transform = ""));
      };
    });
    return () => media.revert();
  }, []);
  return (
    <button
      ref={scene}
      type="button"
      onClick={() => setSpread(!spread)}
      className={"scene " + (spread ? "spread" : "")}
      aria-label={spread ? "Collapse layers" : "Expand layers"}
    >
      <span className="art" aria-hidden="true">
        {["bottom", "middle", "top"].map((v) => (
          <span className={"slice " + v} key={v}>
            <img
              src={"/" + v + ".webp"}
              alt=""
              draggable="false"
              width="1056"
              height="1056"
            />
          </span>
        ))}
      </span>
      <span className="layerLabel">
        {spread ? <Layers2 size={16} /> : <Layers size={16} />}
        {spread ? "Collapse layers" : "Expand layers"}
      </span>
    </button>
  );
}
