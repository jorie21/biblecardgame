"use client";

import { useEffect, useState } from "react";

import GameSettings from "@/app/components/game-settings";
import PlayerCard from "@/app/components/player-card";
import PlayerInput from "@/app/components/player-input";
import {
  buildDeck,
  distributePlayers,
  formatGroupSizes,
  summarizeGroups,
  type DeckBuildResult,
  type PlayerAssignment,
  type TribeSet,
} from "@/lib/game";

const GUIDE_STORAGE_KEY = "bible-tribe-matcher-guide-seen";

function ModeratorDashboard({ deck }: { deck: PlayerAssignment[] }) {
  const groups = Object.values(
    deck.reduce<Record<string, PlayerAssignment[]>>((accumulator, card) => {
      if (!accumulator[card.categoryName]) {
        accumulator[card.categoryName] = [];
      }
      accumulator[card.categoryName].push(card);
      return accumulator;
    }, {}),
  ).sort((left, right) => right.length - left.length);

  return (
    <section className="card-container mt-8 bg-white">
      <h2 className="text-xl font-bold mb-4 border-b pb-2">Answer Key (Moderator Only)</h2>
      <div className="space-y-6">
        {groups.map((group) => (
          <div key={group[0].categoryName} className="border-l-4 border-primary pl-4">
            <h3 className="font-bold text-lg text-primary">{group[0].categoryName}</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-secondary border-b">
                    <th className="py-2">Seat</th>
                    <th className="py-2">Player</th>
                    <th className="py-2">Item</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {group.map((card) => (
                    <tr key={card.playerId}>
                      <td className="py-2 font-medium">#{card.seat}</td>
                      <td className="py-2">Player {card.playerId}</td>
                      <td className="py-2 font-bold">{card.item}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function GuideOverlay({
  onClose,
}: {
  onClose: (shouldPersist: boolean) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="card-container bg-white w-full max-w-lg">
        <h2 className="text-2xl font-bold text-primary mb-4">How to Play</h2>
        
        <div className="space-y-4 mb-6 text-sm">
          <div className="flex gap-3">
            <span className="flex-none w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center font-bold">1</span>
            <p>Pick the number of players and <strong>Generate Deck</strong>.</p>
          </div>
          <div className="flex gap-3">
            <span className="flex-none w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center font-bold">2</span>
            <p>Pass the phone. Each player reveals their card privately, memorizes their <strong>Tribe</strong> and <strong>Item</strong>, then hides it.</p>
          </div>
          <div className="flex gap-3">
            <span className="flex-none w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center font-bold">3</span>
            <p>Players move around and talk. Ask questions about your <strong>Item</strong> to find your <strong>Tribe</strong> without saying the tribe name!</p>
          </div>
          <div className="flex gap-3">
            <span className="flex-none w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center font-bold">4</span>
            <p>Once everyone thinks they've found their tribe, the Moderator checks the <strong>Answer Key</strong>.</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onClose(true)}
            className="btn btn-primary w-full py-3"
          >
            Got it, let's play!
          </button>
          <button
            type="button"
            onClick={() => onClose(false)}
            className="btn btn-secondary w-full text-xs"
          >
            Show me again later
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BibleTribeMatcher() {
  const [tribeSets, setTribeSets] = useState<TribeSet[]>([]);
  const [totalPlayers, setTotalPlayers] = useState(20);
  const [buildResult, setBuildResult] = useState<DeckBuildResult | null>(null);
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [isCardRevealed, setIsCardRevealed] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isModeratorVisible, setIsModeratorVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hasSeenGuide = window.localStorage.getItem(GUIDE_STORAGE_KEY);
    if (!hasSeenGuide) {
      Promise.resolve().then(() => {
        setIsGuideOpen(true);
      });
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function loadTribes() {
      try {
        setIsLoading(true);
        const response = await fetch("/api/tribes");
        if (!response.ok) throw new Error("Could not load data.");
        const data = (await response.json()) as TribeSet[];
        if (isMounted) {
          setTribeSets(data);
          setError(null);
        }
      } catch (loadError) {
        if (isMounted) setError("Error loading data.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadTribes();
    return () => { isMounted = false; };
  }, []);

  function closeGuide(shouldPersist: boolean) {
    if (shouldPersist) window.localStorage.setItem(GUIDE_STORAGE_KEY, "true");
    setIsGuideOpen(false);
  }

  function handleGenerateDeck() {
    try {
      const nextBuildResult = buildDeck(totalPlayers, tribeSets);
      setBuildResult(nextBuildResult);
      setActivePlayerIndex(0);
      setIsCardRevealed(false);
      setError(null);
    } catch (buildError) {
      setError(buildError instanceof Error ? buildError.message : "Error building deck.");
    }
  }

  function handleAdvance(direction: "previous" | "next") {
    if (!buildResult) return;
    const nextIndex = direction === "next" 
      ? Math.min(activePlayerIndex + 1, buildResult.deck.length - 1)
      : Math.max(activePlayerIndex - 1, 0);
    setActivePlayerIndex(nextIndex);
    setIsCardRevealed(false);
  }

  const playerCountBounds = `(6-50 players)`;

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-2xl mx-auto">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-black text-primary tracking-tight">Tribe Matcher</h1>
        <p className="text-secondary font-medium">Find your group, find your tribe.</p>
      </header>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-bold">
          {error}
        </div>
      )}

      <div className="space-y-8">
        <section className="card-container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold">Setup Game</h2>
            <button
              onClick={() => setIsGuideOpen(true)}
              className="text-primary text-xs font-bold underline"
            >
              How to play?
            </button>
          </div>
          
          <div className="space-y-6">
            <PlayerInput
              totalPlayers={totalPlayers}
              onTotalPlayersChange={setTotalPlayers}
              disabled={isLoading}
              helperText={playerCountBounds}
            />
            <GameSettings
              isLoading={isLoading}
              hasDeck={Boolean(buildResult)}
              tribeCount={tribeSets.length}
              groupLabel={
                buildResult
                  ? summarizeGroups(buildResult.groupSizes)
                  : summarizeGroups(buildGroupPreview(totalPlayers))
              }
              onGenerate={handleGenerateDeck}
              onReshuffle={handleGenerateDeck}
              onToggleModerator={() => setIsModeratorVisible(!isModeratorVisible)}
              isModeratorVisible={isModeratorVisible}
            />
          </div>
        </section>

        {buildResult && (
          <section className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
            <div className="card-container bg-primary/5 border-primary/20 text-center">
              <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-2">Instructions</h3>
              <p className="text-xl font-bold">
                {summarizeGroups(buildResult.groupSizes)}
              </p>
              <p className="text-sm text-secondary mt-2">
                Find the other players in your tribe. <br/>
                Every tribe should have the same category name!
              </p>
            </div>

            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Player Cards</h2>
              <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded">
                Active
              </span>
            </div>
            <PlayerCard
              card={buildResult.deck[activePlayerIndex]}
              currentIndex={activePlayerIndex}
              totalPlayers={buildResult.deck.length}
              isRevealed={isCardRevealed}
              onToggleReveal={() => setIsCardRevealed(!isCardRevealed)}
              onPrevious={() => handleAdvance("previous")}
              onNext={() => handleAdvance("next")}
            />
          </section>
        )}

        {isModeratorVisible && buildResult && (
          <ModeratorDashboard deck={buildResult.deck} />
        )}
      </div>

      {isGuideOpen && <GuideOverlay onClose={closeGuide} />}

      <footer className="mt-12 text-center text-xs text-secondary font-medium pb-8">
        Simple Bible Tribe Matcher &bull; Built for everyone
      </footer>
    </main>
  );
}

function buildGroupPreview(totalPlayers: number) {
  try {
    return distributePlayers(totalPlayers);
  } catch {
    return [];
  }
}
