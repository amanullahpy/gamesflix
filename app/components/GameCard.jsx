import Link from "next/link";
import { FiClock, FiStar } from "react-icons/fi";
import GameImage from "./GameImage";

function scoreColor(score) {
  if (score >= 80) return "bg-green-600";
  if (score >= 60) return "bg-yellow-600";
  return "bg-red-600";
}

export default function GameCard({ game, isRecent = false, rank, priority = false }) {
  const year = game.released ? new Date(game.released).getFullYear() : null;
  const genres = game.genres?.map((g) => g.name).join(", ");

  return (
    <Link
      href={`/game/${game.id}`}
      className="group block rounded-lg overflow-hidden bg-gray-800 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
    >
      <div className="relative h-48 overflow-hidden">
        <GameImage
          src={game.background_image}
          alt={game.name}
          priority={priority}
          className="transition duration-500 group-hover:scale-105"
        />
        {isRecent && (
          <span className="absolute top-2 left-2 bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
            <FiClock className="mr-1" aria-hidden="true" /> Recent
          </span>
        )}
        {rank && (
          <span className="absolute top-2 left-2 bg-gray-900/80 text-white text-xs font-bold px-2 py-1 rounded-full">
            #{rank}
          </span>
        )}
        {game.metacritic ? (
          <span
            className={`absolute top-2 right-2 ${scoreColor(game.metacritic)} text-white text-xs font-bold px-2 py-1 rounded-full`}
            title="Metacritic score"
          >
            {game.metacritic}
          </span>
        ) : null}
      </div>

      <div className="p-4 h-28">
        <h3 className="text-white text-lg font-bold line-clamp-1 group-hover:text-purple-300 transition-colors">
          {game.name}
        </h3>
        <p className="text-gray-400 text-sm mt-1 line-clamp-1">{genres || "Genre not listed"}</p>
        <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center">
            <FiStar className="mr-1 text-yellow-400" aria-hidden="true" />
            {game.rating ? `${game.rating.toFixed(1)}/5` : "No rating yet"}
          </span>
          <span>{year || "Release date TBA"}</span>
        </div>
      </div>
    </Link>
  );
}
