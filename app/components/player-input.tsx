type PlayerInputProps = {
  totalPlayers: number;
  onTotalPlayersChange: (value: number) => void;
  disabled: boolean;
  helperText: string;
};

export default function PlayerInput({
  totalPlayers,
  onTotalPlayersChange,
  disabled,
  helperText,
}: PlayerInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor="player-count"
          className="text-sm font-bold text-secondary uppercase tracking-wide"
        >
          Total Players
        </label>
        <span className="text-xs text-secondary font-medium">{helperText}</span>
      </div>

      <input
        id="player-count"
        type="number"
        min={6}
        max={50}
        step={1}
        value={Number.isNaN(totalPlayers) ? "" : totalPlayers}
        disabled={disabled}
        onChange={(event) => {
          const nextValue = Number(event.target.value);
          if (!Number.isNaN(nextValue)) {
            onTotalPlayersChange(nextValue);
          }
        }}
        className="input text-xl font-bold"
        placeholder="e.g. 20"
      />
      
      <p className="text-xs text-secondary">
        Min: 6 players, Max: 50 players.
      </p>
    </div>
  );
}
