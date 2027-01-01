"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPause, FiPlay } from "react-icons/fi";

// Featured games shown at the top of the home page. Images are local files.
const SLIDES = [
    {
        id: 1,
        title: "Grand Theft Auto V",
        description: "Experience the best-selling open world masterpiece that redefined gaming. Explore Los Santos and Blaine County in this epic crime saga.",
        imageUrl: "/gta_5.jpg",
        buttonText: "Play Now",
        bgColor: "from-purple-600 to-blue-500"
    },
    {
        id: 2,
        title: "Minecraft",
        description: "Build, explore, and create in this boundless sandbox phenomenon. Let your imagination run wild in endless procedurally generated worlds.",
        imageUrl: "/minecraft.jpg",
        buttonText: "Start Creating",
        bgColor: "from-green-500 to-blue-500"
    },
    {
        id: 3,
        title: "Red Dead Redemption 2",
        description: "Live the epic tale of Arthur Morgan in this groundbreaking open-world western adventure.",
        imageUrl: "/rdr_2.jpg",
        buttonText: "Begin Journey",
        bgColor: "from-red-800 to-yellow-700"
    },
    {
        id: 4,
        title: "The Witcher 3: Wild Hunt",
        description: "Embark on an epic journey in a war-ravaged world in this award-winning open-world RPG.",
        imageUrl: "/witcher_3.jpg",
        buttonText: "Start Hunt",
        bgColor: "from-gray-800 to-red-700"
    },
    {
        id: 5,
        title: "Fortnite",
        description: "Join the phenomenon that revolutionized battle royale gaming with constant updates and exciting crossovers.",
        imageUrl: "/fortnite.jpg",
        buttonText: "Drop In",
        bgColor: "from-blue-500 to-purple-500"
    },
    {
        id: 6,
        title: "Call of Duty: Warzone",
        description: "Drop into massive combat arenas with hundreds of players in this free-to-play battle royale experience.",
        imageUrl: "/call_of_duty_warzone.jpg",
        buttonText: "Deploy Now",
        bgColor: "from-gray-700 to-green-700"
    },
    {
        id: 7,
        title: "League of Legends",
        description: "Compete in this legendary MOBA that defined esports and online competitive gaming.",
        imageUrl: "/legend_of_league.jpg",
        buttonText: "Enter Battle",
        bgColor: "from-blue-600 to-purple-600"
    },
    {
        id: 8,
        title: "FIFA 24",
        description: "Experience the beautiful game with unrivaled authenticity and realism.",
        imageUrl: "/fifa_2024.jpg",
        buttonText: "Play Now",
        bgColor: "from-green-600 to-blue-600"
    },
    {
        id: 9,
        title: "The Elder Scrolls V: Skyrim",
        description: "Explore the vast realm of Skyrim in this legendary open-world RPG that defined a generation.",
        imageUrl: "/skyrim_5.jpg",
        buttonText: "Start Adventure",
        bgColor: "from-gray-600 to-blue-800"
    },
    {
        id: 10,
        title: "God of War Ragnarök",
        description: "Continue Kratos and Atreus's epic journey through the nine realms of Norse mythology.",
        imageUrl: "/god_of_war_ragnarok.jpg",
        buttonText: "Begin Saga",
        bgColor: "from-blue-800 to-gray-900"
    },
    {
        id: 11,
        title: "Cyberpunk 2077",
        description: "Live the mercenary life in Night City, a megalopolis obsessed with power and body modification.",
        imageUrl: "/cyberpunk.jpg",
        buttonText: "Enter Night City",
        bgColor: "from-yellow-500 to-red-600"
    },
    {
        id: 12,
        title: "Elden Ring",
        description: "Explore the Lands Between in this collaborative masterpiece from FromSoftware and George R.R. Martin.",
        imageUrl: "/elden_ring.jpg",
        buttonText: "Begin Journey",
        bgColor: "from-yellow-700 to-red-800"
    },
    {
        id: 13,
        title: "Counter-Strike 2",
        description: "Experience the next evolution of the world's most popular tactical shooter.",
        imageUrl: "/counter_strike_2.jpg",
        buttonText: "Join Match",
        bgColor: "from-orange-500 to-red-700"
    },
    {
        id: 14,
        title: "DOTA 2",
        description: "Master the complexity of this legendary MOBA with over a hundred unique heroes.",
        imageUrl: "/dota_2.jpg",
        buttonText: "Enter Battle",
        bgColor: "from-red-700 to-gray-900"
    },
    {
        id: 15,
        title: "Valorant",
        description: "Compete in this tactical shooter where precise gunplay meets unique agent abilities.",
        imageUrl: "/valorant.jpg",
        buttonText: "Play Free",
        bgColor: "from-red-500 to-pink-500"
    },
    {
        id: 16,
        title: "Apex Legends",
        description: "Choose your legend and join forces in this revolutionary team-based battle royale shooter.",
        imageUrl: "/apex_legends.jpg",
        buttonText: "Join the Hunt",
        bgColor: "from-red-600 to-orange-500"
    },
    {
        id: 17,
        title: "Spider-Man 2",
        description: "Swing through Marvel's New York as both Peter Parker and Miles Morales.",
        imageUrl: "/spider_man_2.jpg",
        buttonText: "Start Swinging",
        bgColor: "from-red-600 to-blue-600"
    },
    {
        id: 18,
        title: "The Last of Us Part I & II",
        description: "Experience the emotional journey of Joel and Ellie in this acclaimed narrative masterpiece.",
        imageUrl: "/last_of_us_1_and_2.jpg",
        buttonText: "Begin Story",
        bgColor: "from-green-900 to-gray-800"
    },
    {
        id: 19,
        title: "Baldur's Gate 3",
        description: "Create your own adventure in this critically acclaimed RPG set in the Forgotten Realms.",
        imageUrl: "/baldurs_gate_3.jpg",
        buttonText: "Start Quest",
        bgColor: "from-purple-600 to-red-600"
    },
    {
        id: 20,
        title: "World of Warcraft",
        description: "Enter Azeroth and join millions of players in this legendary MMORPG.",
        imageUrl: "/world_of_warcraft.jpg",
        buttonText: "Start Adventure",
        bgColor: "from-blue-700 to-green-600"
    },
    {
        id: 21,
        title: "Genshin Impact",
        description: "Embark on a journey across Teyvat in this vast open-world action RPG.",
        imageUrl: "/genshin_impact.jpg",
        buttonText: "Start Journey",
        bgColor: "from-blue-400 to-green-400"
    },
    {
        id: 22,
        title: "Roblox",
        description: "Join millions of players in this massive platform of user-created gaming experiences.",
        imageUrl: "/roblox.jpg",
        buttonText: "Play Now",
        bgColor: "from-red-500 to-blue-500"
    },
    {
        id: 23,
        title: "Rainbow Six Siege",
        description: "Engage in tactical team-based combat with destructible environments.",
        imageUrl: "/rainbow_six_siege.jpg",
        buttonText: "Deploy",
        bgColor: "from-blue-800 to-gray-900"
    },
    {
        id: 24,
        title: "Monster Hunter: World",
        description: "Hunt massive creatures and craft epic gear in this action RPG phenomenon.",
        imageUrl: "/monster_hunter_world.jpg",
        buttonText: "Start Hunt",
        bgColor: "from-yellow-600 to-red-700"
    },
    {
        id: 25,
        title: "Final Fantasy XIV",
        description: "Experience an epic MMORPG saga with millions of players worldwide.",
        imageUrl: "/final_fantasy_16.jpg",
        buttonText: "Begin Adventure",
        bgColor: "from-blue-600 to-purple-700"
    },
    // Continuing with more popular games...
    {
        id: 26,
        title: "Far Cry 5",
        description: "Fight to free Hope County from a doomsday cult in this open-world FPS.",
        imageUrl: "/far_cry_5.jpeg",
        buttonText: "Liberate Now",
        bgColor: "from-blue-600 to-green-400"
    },
    {
        id: 27,
        title: "Far Cry 6",
        description: "Lead a revolution to free the island of Yara in this thrilling adventure.",
        imageUrl: "/far_cry_6.jpg",
        buttonText: "Start Revolution",
        bgColor: "from-red-600 to-orange-400"
    },
    {
        id: 28,
        title: "Watch Dogs 2",
        description: "Hack your way through the vibrant streets of San Francisco.",
        imageUrl: "/watch_dogs_2.jpg",
        buttonText: "Hack the City",
        bgColor: "from-gray-800 to-blue-500"
    },
    {
        id: 29,
        title: "Watch Dogs: Legion",
        description: "Build your resistance and reclaim a dystopian London.",
        imageUrl: "/watch_dogs_legion.jpg",
        buttonText: "Join Resistance",
        bgColor: "from-yellow-400 to-red-500"
    },
    {
        id: 30,
        title: "Tekken 7",
        description: "Fight your way to glory in this iconic fighting game.",
        imageUrl: "/tekken_7.jpg",
        buttonText: "Fight Now",
        bgColor: "from-red-600 to-black"
    },
    {
        id: 31,
        title: "Tekken 8",
        description: "Experience the next generation of epic fights and stories.",
        imageUrl: "/tekken_8.jpg",
        buttonText: "Enter the Battle",
        bgColor: "from-blue-600 to-gray-800"
    },
    {
        id: 32,
        title: "Hogwarts Legacy",
        description: "Live your wizarding dreams in this open-world action RPG.",
        imageUrl: "/hogwarts_legacy.jpg",
        buttonText: "Cast Spells",
        bgColor: "from-purple-800 to-yellow-700"
    },
    {
        id: 33,
        title: "Detroit: Become Human",
        description: "Shape humanity's future in this gripping interactive drama.",
        imageUrl: "/detroit_become_human.jpg",
        buttonText: "Decide Fate",
        bgColor: "from-gray-900 to-blue-500"
    },
    {
        id: 34,
        title: "Uncharted 4: A Thief's End",
        description: "Embark on Nathan Drake's final adventure in this action-packed story.",
        imageUrl: "/uncharted_4.jpg",
        buttonText: "Start Adventure",
        bgColor: "from-blue-700 to-gray-700"
    },
    {
        id: 35,
        title: "Battlefield 2042",
        description: "Join the epic battles in this futuristic warfare experience.",
        imageUrl: "/battlefield_2042.jpg",
        buttonText: "Start Combat",
        bgColor: "from-gray-800 to-blue-600"
    },
    {
        id: 36,
        title: "Resident Evil Village",
        description: "Survive the horrors of a mysterious village in this survival horror game.",
        imageUrl: "/resident_evil_village.jpg",
        buttonText: "Survive Now",
        bgColor: "from-gray-900 to-purple-900"
    },
    {
        id: 37,
        title: "Resident Evil 4 Remake",
        description: "Experience the reimagined classic survival horror adventure.",
        imageUrl: "/resident_evil_4_remake.jpg",
        buttonText: "Face the Horror",
        bgColor: "from-red-900 to-black"
    },
    {
        id: 38,
        title: "Sniper Elite 5",
        description: "Take out targets with precision in this tactical shooter.",
        imageUrl: "/sniper_elite_5.jpg",
        buttonText: "Take the Shot",
        bgColor: "from-gray-800 to-green-700"
    },
    {
        id: 39,
        title: "GTA San Andreas",
        description: "Explore and conquer the streets of Los Santos.",
        imageUrl: "/gta_san_andreas.jpg",
        buttonText: "Start Chaos",
        bgColor: "from-yellow-500 to-orange-500"
    },
    {
        id: 40,
        title: "GTA Vice City",
        description: "Relive the neon-soaked streets of the '80s in Vice City.",
        imageUrl: "/gta_vice_city.jpg",
        buttonText: "Take Control",
        bgColor: "from-pink-600 to-purple-700"
    },
    {
        id: 41,
        title: "GTA IV",
        description: "Climb to the top of Liberty City's underworld.",
        imageUrl: "/gta_iv.jpg",
        buttonText: "Explore Now",
        bgColor: "from-gray-700 to-blue-800"
    },
    {
        id: 42,
        title: "Red Dead Redemption",
        description: "Ride into the Old West and experience the story of John Marston.",
        imageUrl: "/red_dead_redemption.jpg",
        buttonText: "Ride Now",
        bgColor: "from-brown-600 to-orange-700"
    },
    {
        id: 43,
        title: "Mafia III",
        description: "Rebuild your criminal empire in 1968 New Bordeaux.",
        imageUrl: "/mafia_iii.jpg",
        buttonText: "Start Empire",
        bgColor: "from-red-700 to-black"
    },
    {
        id: 44,
        title: "Max Payne 3",
        description: "Dive into this gripping, action-packed third-person shooter.",
        imageUrl: "/max_payne_3.jpg",
        buttonText: "Start Revenge",
        bgColor: "from-gray-700 to-blue-700"
    },
    {
        id: 45,
        title: "Hitman 3",
        description: "Become the ultimate assassin in this stealth action game.",
        imageUrl: "/hitman_3.jpg",
        buttonText: "Assassinate Now",
        bgColor: "from-gray-900 to-black"
    },
    {
        id: 46,
        title: "Assassin's Creed Origins",
        description: "Uncover the origins of the Brotherhood in ancient Egypt.",
        imageUrl: "/assassins_creed_origins.jpg",
        buttonText: "Start Quest",
        bgColor: "from-yellow-700 to-orange-600"
    },
    {
        id: 47,
        title: "Assassin's Creed Odyssey",
        description: "Embark on an epic journey through ancient Greece.",
        imageUrl: "/assassins_creed_odyssey.jpg",
        buttonText: "Conquer Greece",
        bgColor: "from-blue-700 to-green-600"
    },
    {
        id: 48,
        title: "WWE 2K23",
        description: "Step into the ring and dominate in the world of WWE.",
        imageUrl: "/wwe_2k23.jpg",
        buttonText: "Enter Ring",
        bgColor: "from-red-700 to-blue-700"
    },
    {
        id: 49,
        title: "PES 2023",
        description: "Experience football like never before in this realistic simulation.",
        imageUrl: "/pes_2023.jpg",
        buttonText: "Play Now",
        bgColor: "from-green-500 to-blue-500"
    }
];

// Some titles need a RAWG id because their name doesn't match RAWG's slug.
function gameLink(game) {
    if (!game) return '';
    if (game === "PES 2023") { return "327269"; }
    if (game === "Assassin's Creed Odyssey") { return "58616"; }
    if (game === "Assassin's Creed Origins") { return "28153"; }
    if (game === "GTA IV") { return "4459"; }
    return game
        .toLowerCase()
        .replace(/\s+/g, '-')       // spaces to hyphens
        .replace(/[^a-z0-9-]/g, ''); // drop ' : . and other symbols
}

const INTERVAL_MS = 6000;

const FeaturedSlider = () => {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [reduceMotion, setReduceMotion] = useState(false);

    useEffect(() => {
        const query = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setReduceMotion(query.matches);
        update();
        query.addEventListener("change", update);
        return () => query.removeEventListener("change", update);
    }, []);

    const go = useCallback((step) => setIndex((i) => (i + step + SLIDES.length) % SLIDES.length), []);

    // Auto-advance, but not while the visitor hovers, focuses, pauses it, or prefers less motion.
    const autoplay = !paused && !reduceMotion;
    useEffect(() => {
        if (!autoplay) return;
        const timer = setTimeout(() => go(1), INTERVAL_MS);
        return () => clearTimeout(timer);
    }, [index, autoplay, go]);

    const slide = SLIDES[index];

    return (
        <section
            aria-roledescription="carousel"
            aria-label="Featured games"
            className="relative w-full h-[360px] sm:h-[460px] lg:h-[560px] overflow-hidden bg-ink-900 mb-10"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
        >
            {SLIDES.map((s, i) => (
                <div
                    key={s.id}
                    aria-hidden={i !== index}
                    className={`absolute inset-0 transition-opacity duration-500 ${i === index ? "opacity-100" : "opacity-0"}`}
                >
                    {/* Only the current, next and previous images are loaded. */}
                    {Math.abs(i - index) <= 1 || (index === 0 && i === SLIDES.length - 1) || (index === SLIDES.length - 1 && i === 0) ? (
                        <Image src={s.imageUrl} alt="" fill priority={i === 0} sizes="100vw" className="object-cover" />
                    ) : null}
                </div>
            ))}

            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/60 to-ink-950/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-950/80 via-ink-950/20 to-transparent" />

            <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-end pb-14 sm:pb-16">
                <div className="max-w-2xl" aria-live={autoplay ? "off" : "polite"}>
                    <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-3">Featured</p>
                    <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white text-balance">{slide.title}</h2>
                    <p className="mt-3 text-sm sm:text-lg text-ink-200 line-clamp-3 sm:line-clamp-none max-w-xl">{slide.description}</p>
                    <Link href={`/game/${gameLink(slide.title)}`} className="btn-primary mt-6">
                        View game details
                    </Link>
                </div>
            </div>

            <div className="absolute bottom-4 right-4 sm:right-6 flex items-center gap-2">
                <span className="text-xs text-ink-300 tabular-nums mr-1" aria-hidden="true">
                    {index + 1} / {SLIDES.length}
                </span>
                <button
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                    className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-ink-950/70 text-white hover:bg-ink-800"
                >
                    {paused ? <FiPlay aria-hidden="true" /> : <FiPause aria-hidden="true" />}
                </button>
                <button
                    onClick={() => go(-1)}
                    aria-label="Previous game"
                    className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-ink-950/70 text-white hover:bg-ink-800"
                >
                    <FiChevronLeft className="text-xl" aria-hidden="true" />
                </button>
                <button
                    onClick={() => go(1)}
                    aria-label="Next game"
                    className="w-11 h-11 inline-flex items-center justify-center rounded-full bg-ink-950/70 text-white hover:bg-ink-800"
                >
                    <FiChevronRight className="text-xl" aria-hidden="true" />
                </button>
            </div>
        </section>
    );
};

export default FeaturedSlider;
