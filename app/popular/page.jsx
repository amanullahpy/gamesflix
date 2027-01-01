"use client";
import React, { useEffect, useState } from "react";
import { FiRefreshCw, FiWifiOff } from "react-icons/fi";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import GameCard from "../components/GameCard";
import EmptyState from "../components/EmptyState";
import { GameGridSkeleton } from "../components/Skeletons";
import { apiGet } from "@/lib/client/api";

const PopularGames = () => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);
        // One request to our server, which caches the RAWG results.
        apiGet("/api/games/popular")
            .then((data) => !cancelled && setGames(data.results))
            .catch((err) => !cancelled && setError(err))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
    }, [attempt]);

    let content;
    if (loading) content = <GameGridSkeleton count={9} />;
    else if (error)
        content = (
            <EmptyState
                tone="error"
                icon={FiWifiOff}
                title="Popular games didn't load"
                message={error.status === 429 ? "Too many requests. Wait a minute, then try again." : error.message}
                actions={
                    <button
                        onClick={() => setAttempt((n) => n + 1)}
                        className="btn-primary"
                    >
                        <FiRefreshCw aria-hidden="true" /> Try again
                    </button>
                }
            />
        );
    else if (!games.length) content = <EmptyState title="No popular games to show right now" message="Please check back in a little while." />;
    else
        content = (
            <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {games.map((game, i) => (
                    <GameCard key={game.id} game={game} rank={i + 1} priority={i < 3} index={i} />
                ))}
            </div>
        );

    return (
        <>
            <Navbar />
            <main id="main" className="min-h-screen pt-28 pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <h1 className="text-3xl sm:text-4xl font-bold text-white">Top 150 popular games</h1>
                    <p className="text-ink-400 mt-2 mb-8">Ranked by how many RAWG players have added them.</p>
                    {content}
                </div>
            </main>
            <Footer />
        </>
    );
};

export default PopularGames;
