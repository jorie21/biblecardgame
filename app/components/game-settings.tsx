type GameSettingsProps = {
  isLoading: boolean;
  hasDeck: boolean;
  tribeCount: number;
  groupLabel: string;
  isModeratorVisible: boolean;
  onGenerate: () => void;
  onReshuffle: () => void;
  onToggleModerator: () => void;
};

export default function GameSettings({
  isLoading,
  hasDeck,
  tribeCount,
  groupLabel,
  isModeratorVisible,
  onGenerate,
  onReshuffle,
  onToggleModerator,
}: GameSettingsProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="card-container bg-white p-3 text-center">
          <p className="text-[10px] uppercase font-bold text-secondary">Ready</p>
          <p className="text-sm font-bold truncate">
            {isLoading ? "..." : `${tribeCount} Tribes`}
          </p>
        </div>
        <div className="card-container bg-white p-3 text-center">
          <p className="text-[10px] uppercase font-bold text-secondary">Plan</p>
          <p className="text-sm font-bold truncate">
            {groupLabel || "No players"}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          disabled={isLoading}
          onClick={onGenerate}
          className="btn btn-primary w-full py-3"
        >
          {hasDeck ? "Regenerate New Deck" : "Generate Deck"}
        </button>
        
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!hasDeck || isLoading}
            onClick={onReshuffle}
            className="btn btn-secondary text-xs"
          >
            Shuffle Seats
          </button>
          <button
            type="button"
            onClick={onToggleModerator}
            className="btn btn-secondary text-xs"
          >
            {isModeratorVisible ? "Hide Answer Key" : "Show Answer Key"}
          </button>
        </div>
      </div>
    </div>
  );
}
