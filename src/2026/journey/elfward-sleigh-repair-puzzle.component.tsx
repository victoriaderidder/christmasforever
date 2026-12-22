import { useState } from "react";
import styles from "./elfward-sleigh-repair-puzzle.module.css";

interface CircuitPiece {
  index: number;
  solutionMask: number;
  initialRotation: number;
  flow?: {
    entry: number;
    exit: number;
  };
  label?: string;
  rotatable?: boolean;
  shortCircuit?: boolean;
}

interface CircuitPhase {
  terminalIndex: number;
  path: number[];
  checkpoints: { index: number; label: string }[];
  pieces: CircuitPiece[];
  piecesByIndex: Record<number, CircuitPiece>;
}

type PuzzlePhase = 1 | 2;

interface CircuitState {
  powered: boolean[];
  neighbors: number[][];
  hasOpenConnector: boolean[];
}

interface ElfwardSleighRepairPuzzleProps {
  accountName: string;
  onComplete: () => void;
}

const BOARD_COLUMNS = 12;
const BOARD_ROWS = 8;
const CELL_COUNT = BOARD_COLUMNS * BOARD_ROWS;
const NORTH = 1;
const EAST = 2;
const SOUTH = 4;
const WEST = 8;
const SOURCE_INDEX = 5;
const ENGINE_INDEX = 6;
const PHASE_ONE_PATH = [
  5, 6, 7, 19, 31, 43, 55, 67, 79, 80, 68, 56, 44, 32, 20, 8, 9, 21, 33, 45,
  57, 69, 81, 82, 70, 71, 83, 95, 94, 93, 92, 91, 90, 78, 77, 89, 88, 87, 86,
  74, 75, 76, 64, 63, 62, 50, 51, 52, 40, 39, 38, 26, 27, 28, 16, 4, 3, 15, 14,
  2, 1, 0, 12, 13, 25, 24, 36, 37, 49, 48, 60, 61, 73, 72, 84, 85,
];
const PHASE_TWO_PATH = [
  5, 4, 16, 28, 40, 52, 64, 76, 75, 63, 51, 39, 27, 15, 3, 2, 14, 26, 38, 50,
  62, 74, 73, 61, 60, 72, 84, 85, 86, 87, 88, 89, 77, 78, 90, 91, 79, 67, 55,
  43, 31, 19, 20, 32, 44, 56, 68, 80, 92, 93, 81, 69, 57, 45, 33, 21, 22, 34,
  46, 58, 70, 82, 94, 95, 83, 71, 59, 47, 35, 23, 11, 10, 9, 8, 7, 6,
];
const OBSTACLE_INDICES = new Set(
  Array.from({ length: 5 }, (_, row) => row + 1).flatMap((row) => [
    row * BOARD_COLUMNS + 5,
    row * BOARD_COLUMNS + 6,
  ]),
);
const DIRECTIONS = [
  {
    bit: NORTH,
    opposite: SOUTH,
    rowOffset: -1,
    columnOffset: 0,
    label: "north",
  },
  {
    bit: EAST,
    opposite: WEST,
    rowOffset: 0,
    columnOffset: 1,
    label: "east",
  },
  {
    bit: SOUTH,
    opposite: NORTH,
    rowOffset: 1,
    columnOffset: 0,
    label: "south",
  },
  {
    bit: WEST,
    opposite: EAST,
    rowOffset: 0,
    columnOffset: -1,
    label: "west",
  },
];

const getDirectionBit = (fromIndex: number, toIndex: number) => {
  const rowOffset =
    Math.floor(toIndex / BOARD_COLUMNS) -
    Math.floor(fromIndex / BOARD_COLUMNS);
  const columnOffset = (toIndex % BOARD_COLUMNS) - (fromIndex % BOARD_COLUMNS);
  const direction = DIRECTIONS.find(
    (candidate) =>
      candidate.rowOffset === rowOffset &&
      candidate.columnOffset === columnOffset,
  );
  if (!direction) {
    throw new Error(
      `Circuit path cells ${fromIndex} and ${toIndex} are not adjacent.`,
    );
  }
  return direction.bit;
};

const getPathDirectionBit = (
  index: number,
  neighborIndex: number | undefined,
) => {
  if (neighborIndex === undefined) {
    throw new Error(`Circuit path cell ${index} is missing a required neighbor.`);
  }
  return getDirectionBit(index, neighborIndex);
};

const getFlowArrow = (direction: number) => {
  if (direction === NORTH) {
    return "^";
  }
  if (direction === EAST) {
    return ">";
  }
  if (direction === SOUTH) {
    return "v";
  }
  return "<";
};

const getFlowLabel = (flow: { entry: number; exit: number } | null) => {
  if (!flow) {
    return null;
  }

  const entry = DIRECTIONS.find(
    (direction) => direction.bit === flow.entry,
  )?.label;
  const exit = DIRECTIONS.find(
    (direction) => direction.bit === flow.exit,
  )?.label;
  return `one-way ${entry} to ${exit}`;
};

const PHASE_DEFINITIONS: Record<
  PuzzlePhase,
  Omit<CircuitPhase, "pieces" | "piecesByIndex">
> = {
  1: {
    terminalIndex: 85,
    path: PHASE_ONE_PATH,
    checkpoints: [
      { index: 57, label: "NAVIGATION" },
      { index: 50, label: "BELLS" },
      { index: 40, label: "RELAY" },
      { index: 85, label: "AURORA" },
    ],
  },
  2: {
    terminalIndex: ENGINE_INDEX,
    path: PHASE_TWO_PATH,
    checkpoints: [
      { index: 28, label: "NAVIGATION" },
      { index: 50, label: "BELLS" },
      { index: 74, label: "RELAY" },
      { index: 89, label: "AURORA" },
      { index: 90, label: "HEATER" },
      { index: ENGINE_INDEX, label: "ENGINE" },
    ],
  },
};
const DECOY_MASKS = [
  NORTH,
  EAST,
  SOUTH,
  WEST,
  NORTH | EAST,
  EAST | SOUTH,
  SOUTH | WEST,
  NORTH | WEST,
  NORTH | SOUTH,
  EAST | WEST,
  NORTH | EAST | SOUTH,
  EAST | SOUTH | WEST,
  NORTH | SOUTH | WEST,
  NORTH | EAST | WEST,
  NORTH | EAST | SOUTH | WEST,
];

const buildPhase = (
  definition: Omit<CircuitPhase, "pieces" | "piecesByIndex">,
  scrambleSeed: number,
): CircuitPhase => {
  const solutionMasks = new Map<number, number>();
  const checkpointsByIndex = new Map(
    definition.checkpoints.map((checkpoint) => [
      checkpoint.index,
      checkpoint.label,
    ]),
  );
  const pathIndices = new Set(definition.path);

  definition.path.forEach((index, pathPosition) => {
    const previousIndex = definition.path[pathPosition - 1];
    const nextIndex = definition.path[pathPosition + 1];
    solutionMasks.set(
      index,
      (previousIndex === undefined
        ? 0
        : getDirectionBit(index, previousIndex)) |
        (nextIndex === undefined ? 0 : getDirectionBit(index, nextIndex)),
    );
  });

  const pathPieces: CircuitPiece[] = definition.path.map(
    (index, pathPosition) => {
      const previousIndex = definition.path[pathPosition - 1];
      const nextIndex = definition.path[pathPosition + 1];
      const checkpointLabel = checkpointsByIndex.get(index);
      const piece: CircuitPiece = {
        index,
        solutionMask: solutionMasks.get(index) || 0,
        initialRotation:
          index === SOURCE_INDEX || index === definition.terminalIndex
            ? 0
            : (index * 3 + pathPosition * 5 + scrambleSeed) % 4,
      };

      if (index === SOURCE_INDEX) {
        piece.label = "GEN";
        piece.rotatable = false;
      } else if (index === definition.terminalIndex) {
        piece.label = checkpointLabel === "AURORA" ? "AUR" : "CORE";
        piece.rotatable = false;
      } else if (checkpointLabel === "NAVIGATION") {
        piece.label = "NAV";
        piece.flow = {
          entry: getPathDirectionBit(index, previousIndex),
          exit: getPathDirectionBit(index, nextIndex),
        };
      } else if (checkpointLabel === "BELLS") {
        piece.label = "BELL";
        piece.flow = {
          entry: getPathDirectionBit(index, previousIndex),
          exit: getPathDirectionBit(index, nextIndex),
        };
      } else if (checkpointLabel === "RELAY") {
        piece.label = "RELAY";
      } else if (checkpointLabel === "AURORA") {
        piece.label = "AUR";
      } else if (checkpointLabel === "HEATER") {
        piece.label = "HEAT";
      }

      return piece;
    },
  );

  const pathMasksByIndex = new Map(solutionMasks);
  const decoys = Array.from({ length: CELL_COUNT }, (_, index) => index)
    .filter(
      (index) =>
        !OBSTACLE_INDICES.has(index) && !pathIndices.has(index),
    )
    .map((index, decoyPosition): CircuitPiece => {
      const forbiddenMask = DIRECTIONS.reduce((mask, direction) => {
        const row = Math.floor(index / BOARD_COLUMNS);
        const column = index % BOARD_COLUMNS;
        const neighborRow = row + direction.rowOffset;
        const neighborColumn = column + direction.columnOffset;
        if (
          neighborRow < 0 ||
          neighborRow >= BOARD_ROWS ||
          neighborColumn < 0 ||
          neighborColumn >= BOARD_COLUMNS
        ) {
          return mask;
        }

        const neighborIndex = neighborRow * BOARD_COLUMNS + neighborColumn;
        const neighborMask = pathMasksByIndex.get(neighborIndex);
        return neighborMask !== undefined &&
          (neighborMask & direction.opposite) !== 0
          ? mask | direction.bit
          : mask;
      }, 0);
      const candidateMasks = DECOY_MASKS.filter(
        (mask) => (mask & forbiddenMask) === 0,
      );
      if (candidateMasks.length === 0) {
        throw new Error(`Unable to isolate decoy conduit at cell ${index}.`);
      }

      const mask =
        candidateMasks[
          (index * 7 + decoyPosition * 3 + scrambleSeed) %
            candidateMasks.length
        ];
      const shortCircuit = (decoyPosition + scrambleSeed) % 3 === 1;
      return {
        index,
        solutionMask: mask,
        initialRotation: 0,
        shortCircuit,
        label: shortCircuit ? "!" : undefined,
      };
    });

  const pieces = pathPieces.concat(decoys);
  const piecesByIndex = pieces.reduce<Record<number, CircuitPiece>>(
    (indexedPieces, piece) => {
      indexedPieces[piece.index] = piece;
      return indexedPieces;
    },
    {},
  );

  return { ...definition, pieces, piecesByIndex };
};

const PHASES: Record<PuzzlePhase, CircuitPhase> = {
  1: buildPhase(PHASE_DEFINITIONS[1], 17),
  2: buildPhase(PHASE_DEFINITIONS[2], 22),
};

const rotateMask = (mask: number, turns: number) => {
  let rotatedMask = mask;
  const normalizedTurns = ((turns % 4) + 4) % 4;

  for (let turn = 0; turn < normalizedTurns; turn += 1) {
    rotatedMask = ((rotatedMask << 1) & 15) | (rotatedMask >> 3);
  }

  return rotatedMask;
};

const getPieceMask = (piece: CircuitPiece, turns: number) =>
  rotateMask(piece.solutionMask, piece.initialRotation + turns);

const getPieceFlow = (piece: CircuitPiece, turns: number) => {
  if (!piece.flow) {
    return null;
  }

  const totalRotation = piece.initialRotation + turns;
  return {
    entry: rotateMask(piece.flow.entry, totalRotation),
    exit: rotateMask(piece.flow.exit, totalRotation),
  };
};

const buildCircuitState = (
  phase: CircuitPhase,
  turns: number[],
): CircuitState => {
  const masks = Array<number>(CELL_COUNT).fill(0);
  const neighbors = Array.from({ length: CELL_COUNT }, () => [] as number[]);
  const hasOpenConnector = Array<boolean>(CELL_COUNT).fill(false);

  phase.pieces.forEach((piece) => {
    masks[piece.index] = getPieceMask(piece, turns[piece.index]);
  });

  phase.pieces.forEach((piece) => {
    const row = Math.floor(piece.index / BOARD_COLUMNS);
    const column = piece.index % BOARD_COLUMNS;
    const flow = getPieceFlow(piece, turns[piece.index]);

    DIRECTIONS.forEach((direction) => {
      if ((masks[piece.index] & direction.bit) === 0) {
        return;
      }

      const neighborRow = row + direction.rowOffset;
      const neighborColumn = column + direction.columnOffset;
      if (
        neighborRow < 0 ||
        neighborRow >= BOARD_ROWS ||
        neighborColumn < 0 ||
        neighborColumn >= BOARD_COLUMNS
      ) {
        hasOpenConnector[piece.index] = true;
        return;
      }

      const neighborIndex = neighborRow * BOARD_COLUMNS + neighborColumn;
      if ((masks[neighborIndex] & direction.opposite) === 0) {
        hasOpenConnector[piece.index] = true;
        return;
      }

      const neighborPiece = phase.piecesByIndex[neighborIndex];
      const neighborFlow = getPieceFlow(
        neighborPiece,
        turns[neighborIndex],
      );
      if (
        (flow && (flow.exit & direction.bit) === 0) ||
        (neighborFlow && (neighborFlow.entry & direction.opposite) === 0)
      ) {
        return;
      }

      neighbors[piece.index].push(neighborIndex);
    });
  });

  const powered = Array<boolean>(CELL_COUNT).fill(false);
  const queue = [SOURCE_INDEX];
  powered[SOURCE_INDEX] = true;

  for (let queueIndex = 0; queueIndex < queue.length; queueIndex += 1) {
    const currentIndex = queue[queueIndex];
    neighbors[currentIndex].forEach((neighborIndex) => {
      if (!powered[neighborIndex]) {
        powered[neighborIndex] = true;
        queue.push(neighborIndex);
      }
    });
  }

  return { powered, neighbors, hasOpenConnector };
};

const getCircuitResult = (circuit: CircuitState, phase: CircuitPhase) => {
  const poweredShort = phase.pieces.find(
    (piece) => piece.shortCircuit && circuit.powered[piece.index],
  );
  if (poweredShort) {
    return {
      solved: false,
      message: "SHORT CIRCUIT DETECTED. Reroute around the red fuses.",
    };
  }

  if (!circuit.powered[phase.terminalIndex]) {
    return { solved: false, message: "PHASE TERMINAL IS NOT POWERED." };
  }

  const missingCheckpoint = phase.checkpoints.find(
    (checkpoint) => !circuit.powered[checkpoint.index],
  );
  if (missingCheckpoint) {
    return {
      solved: false,
      message: "A REQUIRED RELAY IS OFFLINE.",
    };
  }

  const missingPiece = phase.path.find(
    (index) => !circuit.powered[index],
  );
  if (missingPiece !== undefined) {
    return {
      solved: false,
      message: "THE CONDUIT NETWORK IS INCOMPLETE.",
    };
  }

  const poweredCount = circuit.powered.filter(Boolean).length;
  if (poweredCount !== phase.path.length) {
    return {
      solved: false,
      message: "POWER IS REACHING EXTRA PIPES OUTSIDE THE REQUIRED ROUTE.",
    };
  }

  const openPoweredConnector = phase.path.some(
    (index) =>
      circuit.powered[index] &&
      circuit.hasOpenConnector[index],
  );
  if (openPoweredConnector) {
    return {
      solved: false,
      message: "AN OPEN CONNECTOR IS EXPOSING THE CIRCUIT.",
    };
  }

  const route = [SOURCE_INDEX];
  let previousIndex = -1;
  let currentIndex = SOURCE_INDEX;

  while (
    currentIndex !== phase.terminalIndex &&
    route.length <= CELL_COUNT
  ) {
    const nextIndices = circuit.neighbors[currentIndex].filter(
      (neighborIndex) =>
        circuit.powered[neighborIndex] && neighborIndex !== previousIndex,
    );
    if (nextIndices.length !== 1 || route.includes(nextIndices[0])) {
      return {
        solved: false,
        message: "THE CIRCUIT BRANCHES OR LOOPS.",
      };
    }

    previousIndex = currentIndex;
    currentIndex = nextIndices[0];
    route.push(currentIndex);
  }

  if (
    currentIndex !== phase.terminalIndex ||
    route.length !== phase.path.length ||
    route.some((index, pathIndex) => index !== phase.path[pathIndex])
  ) {
    return {
      solved: false,
      message: "THE RELAYS ARE NOT CONNECTED IN THE REQUIRED ORDER.",
    };
  }

  return { solved: true, message: "SLEIGH POWER RESTORED." };
};

const ElfwardSleighRepairPuzzle = ({
  accountName,
  onComplete,
}: ElfwardSleighRepairPuzzleProps) => {
  const [phase, setPhase] = useState<PuzzlePhase>(1);
  const [turns, setTurns] = useState<number[]>(() =>
    Array<number>(CELL_COUNT).fill(0),
  );
  const [rotationHistory, setRotationHistory] = useState<number[]>([]);
  const [feedback, setFeedback] = useState("");
  const [testedRelayCount, setTestedRelayCount] = useState<number | null>(null);
  const phaseConfig = PHASES[phase];
  const circuit = buildCircuitState(phaseConfig, turns);

  const rotatePiece = (index: number) => {
    setTurns((currentTurns) => {
      const updatedTurns = currentTurns.slice();
      updatedTurns[index] = (updatedTurns[index] + 1) % 4;
      return updatedTurns;
    });
    setRotationHistory((currentHistory) =>
      currentHistory.concat(index),
    );
    setTestedRelayCount(null);
    setFeedback("");
  };

  const undoRotation = () => {
    if (rotationHistory.length === 0) {
      return;
    }

    const lastIndex = rotationHistory[rotationHistory.length - 1];
    setTurns((currentTurns) => {
      const updatedTurns = currentTurns.slice();
      updatedTurns[lastIndex] = (updatedTurns[lastIndex] + 3) % 4;
      return updatedTurns;
    });
    setRotationHistory((currentHistory) =>
      currentHistory.slice(0, currentHistory.length - 1),
    );
    setTestedRelayCount(null);
    setFeedback("Last rotation reversed.");
  };

  const restartPuzzle = () => {
    setPhase(1);
    setTurns(Array<number>(CELL_COUNT).fill(0));
    setRotationHistory([]);
    setTestedRelayCount(null);
    setFeedback("");
  };

  const testPower = () => {
    const result = getCircuitResult(circuit, phaseConfig);
    setTestedRelayCount(
      phaseConfig.checkpoints.filter(
        (checkpoint) => circuit.powered[checkpoint.index],
      ).length,
    );
    if (!result.solved) {
      setFeedback(result.message);
      return;
    }

    if (phase === 1) {
      setPhase(2);
      setTurns(Array<number>(CELL_COUNT).fill(0));
      setRotationHistory([]);
      setTestedRelayCount(null);
      setFeedback("AURORA ONLINE. PHASE 2: RESTORE POWER TO THE CORE.");
      return;
    }

    setFeedback(result.message);
    onComplete();
  };

  return (
    <div className={styles.puzzle}>
      <div className={styles.heading}>
        <h2>
          SLEIGH REPAIR // {accountName.toUpperCase()} // PHASE {phase}/2
        </h2>
      </div>
      <div className={styles.meters} aria-live="polite">
        <span>
          RELAYS {testedRelayCount ?? "?"}/{phaseConfig.checkpoints.length}
        </span>
      </div>
      <div className={styles.board} aria-label="Sleigh circuit board">
        {Array.from({ length: CELL_COUNT }, (_, index) => {
          const piece = phaseConfig.piecesByIndex[index];
          if (OBSTACLE_INDICES.has(index)) {
            return (
              <div
                key={index}
                className={styles.blockedCell}
                aria-hidden="true"
              />
            );
          }

          if (!piece) {
            return (
              <div
                key={index}
                className={styles.emptyCell}
                aria-hidden="true"
              />
            );
          }

          const mask = getPieceMask(piece, turns[index]);
          const isDisabled = piece.rotatable === false || piece.shortCircuit;
          const row = Math.floor(index / BOARD_COLUMNS) + 1;
          const column = (index % BOARD_COLUMNS) + 1;
          const connectors = DIRECTIONS.filter(
            (direction) => (mask & direction.bit) !== 0,
          )
            .map((direction) => direction.label)
            .join(", ");
          const flow = getPieceFlow(piece, turns[index]);
          const flowLabel = getFlowLabel(flow);
          const accessibleName = piece.shortCircuit
            ? "Short circuit"
            : piece.flow
              ? "Directional gate"
              : piece.label || "Conduit";
          const tileClassName = [
            styles.tile,
            phaseConfig.checkpoints.some(
              (checkpoint) => checkpoint.index === index,
            )
              ? styles.requiredTile
              : "",
            piece.shortCircuit ? styles.shortCircuitTile : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={index}
              className={tileClassName}
              type="button"
              disabled={isDisabled}
              aria-label={[
                `${accessibleName} at row ${row}, column ${column}`,
                `connectors ${connectors}`,
                flowLabel,
              ]
                .filter(Boolean)
                .join("; ")}
              title={`${piece.label || "Conduit"}: ${connectors}${
                flowLabel ? `; ${flowLabel}` : ""
              }`}
              onClick={() => rotatePiece(index)}
            >
              <svg viewBox="0 0 40 40" aria-hidden="true">
                {DIRECTIONS.filter(
                  (direction) => (mask & direction.bit) !== 0,
                ).map((direction) => (
                  <line
                    key={direction.label}
                    x1="20"
                    y1="20"
                    x2={
                      direction.bit === EAST
                        ? "37"
                        : direction.bit === WEST
                          ? "3"
                          : "20"
                    }
                    y2={
                      direction.bit === NORTH
                        ? "3"
                        : direction.bit === SOUTH
                          ? "37"
                          : "20"
                    }
                  />
                ))}
                <circle cx="20" cy="20" r="4" />
              </svg>
              {piece.label && (
                <span className={styles.tileLabel}>{piece.label}</span>
              )}
              {flow && (
                <span className={styles.gateArrow} aria-hidden="true">
                  {getFlowArrow(flow.exit)}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          onClick={undoRotation}
          disabled={rotationHistory.length === 0}
        >
          UNDO
        </button>
        <button type="button" onClick={restartPuzzle}>
          RESTART
        </button>
        <button type="button" onClick={testPower}>
          TEST POWER
        </button>
      </div>
      {feedback && (
        <p
          className={
            feedback === "SLEIGH POWER RESTORED." ||
            feedback.startsWith("AURORA ONLINE.")
              ? styles.success
              : styles.feedback
          }
          role="status"
        >
          {feedback}
        </p>
      )}
    </div>
  );
};

export default ElfwardSleighRepairPuzzle;
