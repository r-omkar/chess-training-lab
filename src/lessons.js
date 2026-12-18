// Each concept is explained through a position before the learner must solve new ones.
export const lessons = [
  [
    [
      "Count the defenders",
      "Pick the most valuable enemy piece you can take. Trace each enemy piece that attacks its square. Remember that a pawn defends diagonally.",
    ],
    [
      "Picture the capture",
      "Remove your piece from its original square in your mind. Was it blocking a rook or bishop? Recheck any newly opened line.",
    ],
    [
      "Check the price",
      "A queen is worth about nine pawns. A rook is worth five, and a bishop or knight three. Even a defended queen may be worth taking, but today the goal is a free capture.",
    ],
  ],
  [
    [
      "Find the two targets",
      "Locate the king and queen. A knight must land on a square from which it can attack both.",
    ],
    [
      "Work backwards",
      "Start at the king and trace the L-shaped jumps a knight could make. Repeat for the queen. Which landing squares overlap?",
    ],
    [
      "Check your escape",
      "Look for a pawn that could take the knight. After giving a safe check, let the king move and collect the queen.",
    ],
  ],
  [
    [
      "Build a box",
      "Draw a small box around the enemy king. Cross off squares already controlled by your pieces or blocked by its own pieces.",
    ],
    [
      "Test each check",
      "Can the king run, can something block the line, or can the checking piece be captured? A single yes means the game continues.",
    ],
    [
      "Avoid stalemate",
      "A king with no moves is not necessarily mated. It must be in check. Check this before making a quiet queen move.",
    ],
  ],
  [
    [
      "Cut off a rank",
      "A rook attacks along straight lines. Start by looking for an edge where the king is trapped.",
    ],
    [
      "Bring help",
      "The rook takes away one line of squares. Your king, another piece or the opponent’s pawns must cover the next line.",
    ],
    [
      "Keep the rook safe",
      "If the rook gives check beside the enemy king, it needs protection. A distant check along the same line may be safer.",
    ],
  ],
  [
    [
      "Name the attacker",
      "Trace the checking piece back to its square. In double check only a king move can work.",
    ],
    [
      "Test all three defences",
      "Can you capture the attacker or block its line? If neither works, move the king. Knights and pawns check without a line to block.",
    ],
    [
      "Check the destination",
      "Imagine the king leaving its square. Make sure its new square will not be attacked through the square it just vacated.",
    ],
  ],
  [
    [
      "Look for a line",
      "Find the enemy king and trace rays along its ranks, files and diagonals. Is a piece standing between the king and your long-range attacker?",
    ],
    [
      "Check if it can move",
      "Imagine the defender recapturing your bishop. If moving would expose its king, that recapture is illegal.",
    ],
    [
      "Verify the win",
      "A pinned piece can sometimes move along the pin. Check for that possibility and for a second defender before you take the rook.",
    ],
  ],
  [
    [
      "Spot the change",
      "Replay the last move in your head. Name the squares the moved piece attacks and any line it opened.",
    ],
    [
      "Choose a candidate",
      "Look at checks and captures for both sides. When there is no urgent threat, improve your least active piece.",
    ],
    [
      "Test the reply",
      "Imagine your move on the board. What would you play against it? If your opponent can win material, try a safer idea.",
    ],
  ],
];
export const challenges = [
  "Replay a recent game up to the first capture. Name the attackers and defenders on that square.",
  "Before your next knight move, name two squares it will attack after landing.",
  "Find a position in your own game where the king had just one safe square. Which piece controlled the others?",
  "Check the safety of both back ranks every time a file opens for a rook.",
  "In your next game, look for your opponent’s checks before starting an attack.",
  "Look for a pinned piece before counting defenders. Could it legally recapture?",
  "Pause after each opponent pawn move and name both squares it attacks.",
];
