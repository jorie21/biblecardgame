export interface TribeSet {
  categoryName: string;
  items: string[];
}

export interface PlayerAssignment {
  playerId: number;
  seat: number;
  tribeId: string;
  categoryName: string;
  item: string;
}

export interface DeckBuildResult {
  deck: PlayerAssignment[];
  groupSizes: number[];
}

const MAX_SHUFFLE_ATTEMPTS = 800;

export function distributePlayers(totalPlayers: number): number[] {
  if (!Number.isInteger(totalPlayers) || totalPlayers < 6) {
    throw new Error("Choose at least 6 players to create two or more tribes.");
  }

  const groupCountOfFour = Math.floor(totalPlayers / 4);
  const remainder = totalPlayers % 4;

  if (groupCountOfFour === 0) {
    if (totalPlayers === 6) {
      return [3, 3];
    }

    throw new Error("Unable to form valid groups from the current player count.");
  }

  if (remainder === 0) {
    return Array(groupCountOfFour).fill(4);
  }

  if (remainder === 1) {
    return [...Array(groupCountOfFour - 1).fill(4), 5];
  }

  if (remainder === 2) {
    return [...Array(groupCountOfFour - 1).fill(4), 3, 3];
  }

  return [...Array(groupCountOfFour).fill(4), 3];
}

export function buildDeck(
  totalPlayers: number,
  tribeSets: TribeSet[],
): DeckBuildResult {
  const groupSizes = distributePlayers(totalPlayers);

  if (tribeSets.length < groupSizes.length) {
    throw new Error("Not enough tribe categories are available for this game size.");
  }

  const selectedTribes = fisherYatesShuffle(tribeSets).slice(0, groupSizes.length);
  const cards: PlayerAssignment[] = [];

  selectedTribes.forEach((tribeSet, groupIndex) => {
    const groupSize = groupSizes[groupIndex];

    if (tribeSet.items.length < groupSize) {
      throw new Error(
        `The tribe "${tribeSet.categoryName}" does not have enough items for a ${groupSize}-player group.`,
      );
    }

    const tribeItems = fisherYatesShuffle(tribeSet.items).slice(0, groupSize);

    tribeItems.forEach((item) => {
      cards.push({
        playerId: 0,
        seat: 0,
        tribeId: `${tribeSet.categoryName}-${groupIndex}`,
        categoryName: tribeSet.categoryName,
        item,
      });
    });
  });

  const seatedDeck = shuffleDeckWithoutAdjacentTribes(cards).map((card, index) => ({
    ...card,
    playerId: index + 1,
    seat: index + 1,
  }));

  return {
    deck: seatedDeck,
    groupSizes,
  };
}

export function formatGroupSizes(groupSizes: number[]) {
  if (groupSizes.length === 0) {
    return "Waiting for valid group sizes";
  }

  return groupSizes.map((size) => `${size}-player tribe`).join(" • ");
}

export function summarizeGroups(groupSizes: number[]) {
  const counts: Record<number, number> = {};
  groupSizes.forEach((size) => {
    counts[size] = (counts[size] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([size, count]) => `${count} ${count === 1 ? "Group" : "Groups"} of ${size}`)
    .join(" and ");
}

export function fisherYatesShuffle<T>(items: T[]) {
  const nextItems = [...items];

  for (let currentIndex = nextItems.length - 1; currentIndex > 0; currentIndex -= 1) {
    const randomIndex = Math.floor(Math.random() * (currentIndex + 1));
    [nextItems[currentIndex], nextItems[randomIndex]] = [
      nextItems[randomIndex],
      nextItems[currentIndex],
    ];
  }

  return nextItems;
}

function shuffleDeckWithoutAdjacentTribes(cards: PlayerAssignment[]) {
  for (let attempt = 0; attempt < MAX_SHUFFLE_ATTEMPTS; attempt += 1) {
    const shuffledCards = fisherYatesShuffle(cards);

    if (!hasAdjacentTribe(shuffledCards)) {
      return shuffledCards;
    }
  }

  throw new Error(
    "Unable to separate matching teammates into non-adjacent seats. Try reshuffling.",
  );
}

function hasAdjacentTribe(cards: PlayerAssignment[]) {
  return cards.some((card, index) => {
    const nextCard = cards[(index + 1) % cards.length];
    return nextCard && nextCard.tribeId === card.tribeId;
  });
}
