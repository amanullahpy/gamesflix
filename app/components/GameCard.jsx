import Link from "next/link";
import { FiStar } from "react-icons/fi";
import GameImage from "./GameImage";

// Metacritic bands, shown with the word as well as the colour.
function scoreStyle(score) {
  if (score >= 75) return "text-success border-success/40";
  if (score >= 50) return "text-warning border-warning/40";
  return "text-danger border-danger/40";
}

export default function GameCard({ game, isRecent = false, rank, priority = false, index = 0 }) {
  const year = game.released ? new Date(game.released).getFullYear() : null;
  const genres = game.genres?.map((g) => g.name).join(", ");

  return (
    <Link
      href={`/game/${game.id}`}
      className="group block card overflow-hidden transition-[border-color,transform,box-shadow] hover:border-ink-600 motion-safe:hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 focus-visible:border-accent active:scale-[0.99] motion-safe:animate-fade-up"
      style={{ animationDelay: `${Math.min(index, 11) * 40}ms` }}
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-ink-800">
        <GameImage
          src={game.background_image}
          alt=""
          priority={priority}
          className="transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
        />
        {rank && (
          <span className="absolute top-2 left-2 bg-ink-950/85 text-white text-xs font-semibold px-2 py-1 rounded-md tabular-nums">
            #{rank}
          </span>
        )}
        {isRecent && !rank && (
          <span className="absolute top-2 left-2 bg-ink-950/85 text-ink-100 text-xs font-medium px-2 py-1 rounded-md">New</span>
        )}
        {game.metacritic ? (
          <span
            className={`absolute top-2 right-2 bg-ink-950/85 border text-xs font-semibold px-2 py-1 rounded-md tabular-nums ${scoreStyle(game.metacritic)}`}
          >
            <span className="sr-only">Metacritic score </span>
            {game.metacritic}
          </span>
        ) : null}
      </div>

      <div className="p-4">
        <h3 className="text-base font-semibold text-white line-clamp-1 group-hover:text-accent transition-colors">
          {game.name}
        </h3>
        <p className="text-ink-400 text-sm mt-1 line-clamp-1">{genres || "Genre not listed"}</p>
        <div className="mt-3 flex items-center justify-between text-xs text-ink-400">
          <span className="flex items-center gap-1">
            <FiStar className="text-warning" aria-hidden="true" />
            {game.rating ? `${game.rating.toFixed(1)} / 5` : "No rating yet"}
          </span>
          <span className="tabular-nums">{year || "TBA"}</span>
        </div>
      </div>
    </Link>
  );
}
