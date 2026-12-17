import { useEffect, useRef } from "react";

type PixiSceneProps = {
  mode: "town" | "battle";
  className?: string;
};

type Mote = {
  graphic: import("pixi.js").Graphics;
  speed: number;
  drift: number;
  phase: number;
};

export function PixiScene({ mode, className = "" }: PixiSceneProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;

    let cancelled = false;
    let application: import("pixi.js").Application | null = null;

    void (async () => {
      const PIXI = await import("pixi.js");
      const { GlowFilter } = await import("pixi-filters");
      const app = new PIXI.Application();
      application = app;
      await app.init({
        resizeTo: element,
        backgroundAlpha: 0,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio, 1.5),
        powerPreference: "high-performance",
      });
      if (cancelled) {
        app.destroy(true);
        return;
      }

      app.canvas.setAttribute("aria-hidden", "true");
      element.appendChild(app.canvas);
      const world = new PIXI.Container();
      app.stage.addChild(world);

      const motes = new PIXI.Container();
      motes.filters = [
        new GlowFilter({
          distance: mode === "battle" ? 10 : 7,
          outerStrength: mode === "battle" ? 2.8 : 1.7,
          innerStrength: 0.35,
          color: mode === "battle" ? 0x48dfff : 0xffd56a,
          quality: 0.18,
        }),
      ];
      world.addChild(motes);

      const particles: Mote[] = Array.from({ length: mode === "battle" ? 46 : 32 }, (_, index) => {
        const graphic = new PIXI.Graphics()
          .circle(0, 0, 0.8 + (index % 4) * 0.45)
          .fill({ color: index % 5 === 0 ? 0x76ddff : 0xffcf63, alpha: 0.92 });
        graphic.x = (index * 97) % Math.max(1, element.clientWidth);
        graphic.y = 80 + ((index * 61) % Math.max(1, element.clientHeight - 100));
        graphic.alpha = 0.18 + (index % 5) * 0.12;
        motes.addChild(graphic);
        return {
          graphic,
          speed: 0.16 + (index % 7) * 0.055,
          drift: 0.08 + (index % 3) * 0.045,
          phase: index * 0.72,
        };
      });

      let time = 0;
      app.ticker.add((ticker) => {
        time += ticker.deltaTime * 0.035;
        for (const particle of particles) {
          particle.graphic.y -= particle.speed * ticker.deltaTime;
          particle.graphic.x += Math.sin(time + particle.phase) * particle.drift * ticker.deltaTime;
          particle.graphic.alpha = 0.22 + (Math.sin(time * 1.7 + particle.phase) + 1) * 0.22;
          if (particle.graphic.y < 68) {
            particle.graphic.y = element.clientHeight - 24;
            particle.graphic.x = (particle.graphic.x * 1.73 + 113) % Math.max(1, element.clientWidth);
          }
        }
      });
    })();

    return () => {
      cancelled = true;
      application?.destroy(true);
      application = null;
    };
  }, [mode]);

  return <div className={`pixi-scene pixi-${mode} ${className}`} ref={host} />;
}
