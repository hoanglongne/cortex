/** A small confetti burst, pure CSS (beta.css .burst). Mount it to play once; hidden under reduced motion. */
const COLORS = ["#c6f432", "#c6f432", "#9c9aa3"];

export function BetaBurst() {
  return (
    <span className="burst" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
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
