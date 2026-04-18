import type { PlayerAssignment } from "@/lib/game";

type PlayerCardProps = {
  card: PlayerAssignment;
  currentIndex: number;
  totalPlayers: number;
  isRevealed: boolean;
  onToggleReveal: () => void;
  onPrevious: () => void;
  onNext: () => void;
};

export default function PlayerCard({
  card,
  currentIndex,
  totalPlayers,
  isRevealed,
  onToggleReveal,
  onPrevious,
  onNext,
}: PlayerCardProps) {
  const isFirstPlayer = currentIndex === 0;
  const isLastPlayer = currentIndex === totalPlayers - 1;

  return (
    <div className="card-container space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <h3 className="text-xl font-bold">
          Player {card.playerId}
        </h3>
        <span className="text-sm font-medium text-secondary">
          Card {currentIndex + 1} of {totalPlayers}
        </span>
      </div>

      <div className="py-8 text-center">
        {!isRevealed ? (
          <div className="space-y-4">
            <p className="text-secondary">Hide the screen from others before revealing</p>
            <button
              type="button"
              onClick={onToggleReveal}
              className="btn btn-primary w-full py-4 text-lg"
            >
              Reveal My Card
            </button>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in zoom-in duration-300">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">Your Tribe</p>
              <h4 className="text-3xl font-black text-primary">{card.categoryName}</h4>
            </div>
            
            <div className="rounded-lg bg-white border p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">Your Secret Item</p>
              <p className="text-4xl font-bold mt-2">{card.item}</p>
            </div>

            <button
              type="button"
              onClick={onToggleReveal}
              className="btn btn-secondary w-full"
            >
              Hide Card Again
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-4 border-t">
        <button
          type="button"
          onClick={onPrevious}
          disabled={isFirstPlayer}
          className="btn btn-secondary flex-1 disabled:opacity-50"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={isLastPlayer}
          className="btn btn-primary flex-1 disabled:opacity-50"
        >
          {isLastPlayer ? "Done" : "Next Player"}
        </button>
      </div>
    </div>
  );
}
