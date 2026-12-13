/** A small confetti burst, pure CSS (beta.css .burst). Mount it to play once; hidden under reduced motion. */
const COLORS = ["#c6f432", "#62b0f0", "#ff8a6b", "#ae97ff", "#4fd6a6", "#f2c230"];

export function BetaBurst() {
  return (
    <span className="burst" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const d = 70 + (i % 3) * 28;
        return (
          <i
            key={i}
            style={{
              background: COLORS[i % COLORS.length],
              ["--x" as string]: `${Math.round(Math.cos(a) * d)}px`,
              ["--y" as string]: `${Math.round(Math.sin(a) * d - 30)}px`,
              ["--r" as string]: `${(i * 47) % 360}deg`,
            }}
          />
        );
      })}
    </span>
  );
}
