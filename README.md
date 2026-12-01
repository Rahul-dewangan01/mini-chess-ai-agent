# Mini-Chess: An Intelligent Game-Playing Agent Using Utility-Based Architecture, Minimax and Alpha-Beta Pruning

## 1. Introduction
**Mini-Chess (5×5)** is an AI-powered turn-based strategy game and educational demonstration platform built on a 5×5 chessboard (coordinates **A1–E5**). A human player competes against an intelligent computer opponent (or watches two AI agents compete) while observing the agent's internal **Sense–Think–Act** decision-making loop, heuristic evaluation, Minimax search, and Alpha-Beta Pruning statistics in real time.

## 2. Problem Statement
Developing an intelligent game-playing agent requires an AI system capable of making strategic decisions by exploring possible future states and evaluating alternative actions under limited computational resources. This project demonstrates how **Model-Based**, **Goal-Based**, and **Utility-Based** agent architectures combine with **Adversarial Search** (Minimax + Alpha-Beta Pruning) to anticipate opponent responses, evaluate board positions, and select optimal moves.

## 3. Objectives
1. Develop a functional 5×5 Mini-Chess game with full rule enforcement.
2. Implement an intelligent agent following the **Sense–Think–Act** loop.
3. Apply **Model-Based** and **Utility-Based** Agent Architecture.
4. Implement **Minimax** adversarial search.
5. Optimize search using **Alpha-Beta Pruning** and **MVV-LVA Move Ordering**.
6. Develop a multi-factor **heuristic evaluation function**.
7. Generate **Explainable AI** move rationales from actual search and board metrics.
8. Visualize the agent's internal decision-making process.
9. Compare **Minimax vs Alpha-Beta** performance empirically.
10. Implement **Easy / Medium / Hard / Adaptive** difficulty levels.
11. Provide **AI vs AI** autonomous gameplay.
12. Deliver an interactive **AI Performance Dashboard** and **Move Quality Analyzer**.

## 4. Scope
- **Board**: 5×5 grid (`A1`–`E5`).
- **Players**: Human (White) vs AI (Black), plus AI vs AI mode.
- **Rules**: Standard piece movements adapted for 5×5, check, checkmate, stalemate, 50-move/repetition draw, and pawn promotion (Queen). Castling and *en passant* are excluded for 5×5 Gardner-style clarity.
- **Platform**: Python (Flask REST API) + React 18 frontend with Recharts visualizations.

## 5. Technologies Used
- **Backend**: Python 3.11, Flask, Flask-CORS, Pytest
- **Frontend**: React 18, React Router DOM, Axios, Recharts, CSS3 (Dark Theme)

## 6. System Architecture

```mermaid
flowchart LR
    UI["React Frontend (Port 3000)"] <-->|"REST API (JSON)"| API["Flask Server (Port 5000)"]
    API --> Engine["Game Engine (Board, Rules, MoveGen, GameState)"]
    API --> Agent["MiniChessAgent (Sense -> Think -> Act)"]
    Agent --> Sense["PerceptionModule (sense.py)"]
    Agent --> Think["DecisionModule (think.py)"]
    Agent --> Act["ActionModule (act.py)"]
    Think --> Search["Minimax / Alpha-Beta + Move Ordering"]
    Search --> Eval["Heuristic Evaluation (evaluation.py)"]
    API --> Analysis["Performance & Move Quality Analysis"]
```

## 7. Intelligent Agent & Architecture Selection

### Hybrid Model-Based & Utility-Based Agent
The system uses a **Hybrid Model-Based and Utility-Based Agent** with **Goal-Based** terminal awareness:

- **Model-Based Agent**: Maintains an internal representation of the environment (`Board`, piece positions, `current_turn`, `move_history`, `captured_pieces`, `legal_moves`, `game_status`, `half_move_clock`) updated after every action.
- **Goal-Based Agent**: Aims to win via checkmate, detects immediate checkmates, protects its King from checkmate, and evaluates terminal states (`CHECKMATE_SCORE = 100000`, `STALEMATE_SCORE = 0`).
- **Utility-Based Agent (Primary)**: Evaluates non-terminal positions using a weighted utility function combining material, piece-square tables, king safety, mobility, center control, and pawn advancement, selecting the move maximizing expected utility against an optimal opponent.
- **Why Simple Reflex Agent is Unsuitable**: A Simple Reflex Agent maps only the current percept directly to an action (`if-then` rules) without internal state or lookahead. In chess, sacrificing a piece or walking into a two-move fork cannot be detected without simulating future states and opponent replies.
- **Learning-Inspired Extension (Adaptive Difficulty)**: Tracks recent game outcomes/win rate (`adjust_difficulty`) and adjusts search depth dynamically within safe bounds (depth 1–4) so the AI scales to the human player's skill. *(Note: This is heuristic depth adaptation, not gradient-based machine learning.)*

## 8. Sense–Think–Act Loop

```mermaid
flowchart TD
    S["1. SENSE (PerceptionModule)\nObserve 5x5 board, turn, legal moves, check status, material balance"] --> T["2. THINK (DecisionModule)\nOrder moves -> Run Minimax / Alpha-Beta -> Evaluate utility -> Explain"]
    T --> A["3. ACT (ActionModule)\nExecute best move -> Update board & internal model -> Check terminal state"]
    A -->|"Game Active"| S
    A -->|"Checkmate / Stalemate / Draw"| E["Game Over"]
```

### Sample Decision Walkthrough
1. **SENSE**: `PerceptionModule.sense(game_state)` observes the 5×5 board after White's move, finds 12 legal moves for Black, checks `is_in_check = False`, and computes material balance `0`.
2. **THINK**: `DecisionModule.think(...)` orders candidate moves (captures and checks first via MVV-LVA), runs `AlphaBetaSearch` at depth 3, explores e.g. 412 nodes, prunes 189 branches, and selects `Nc6 -> b4` with evaluation `+45`.
3. **ACT**: `ActionModule.act(...)` applies the move on `GameState`, updates `move_history` and `captured_pieces`, attaches the generated explanation, and checks for check/checkmate/stalemate.
4. **REPEAT**: On the next turn, `SENSE` observes the updated board and begins the next cycle.

## 9. Game Rules & State-Space Representation
- **Initial Setup**:
  - Row 0 (Rank 5, Black back rank): `Rook | Knight | Queen | King | Bishop`
  - Row 1 (Rank 4, Black pawns): 5 Pawns
  - Row 2 (Rank 3): Empty
  - Row 3 (Rank 2, White pawns): 5 Pawns
  - Row 4 (Rank 1, White back rank): `Bishop | Knight | Queen | King | Rook`
- **Excluded Rules**: Castling and *en passant* are excluded to keep the 5×5 variant clean and consistent.
- **State-Space**: Represented by `Board.grid` (`{(row, col): {'color', 'type'}}`) plus turn, history stack (for safe `undo`), and half-move clock.

## 10. Search Algorithms & Heuristic Evaluation
- **Minimax (`backend/ai/minimax.py`)**: Explores the full game tree to `max_depth`, alternating between maximizing AI utility and minimizing opponent utility.
- **Alpha-Beta Pruning (`backend/ai/alpha_beta.py`)**: Maintains `alpha` (best guaranteed maximizing score) and `beta` (best guaranteed minimizing score), pruning branches where `beta <= alpha` while preserving the exact Minimax optimal value.
- **Move Ordering (`backend/ai/move_ordering.py`)**: Sorts captures using MVV-LVA (Most Valuable Victim – Least Valuable Aggressor) and checks first to maximize Alpha-Beta cutoffs.
- **Heuristic Evaluation (`backend/ai/evaluation.py`)**:
  - Material values: Pawn = `100`, Knight = `320`, Bishop = `330`, Rook = `500`, Queen = `900`, King = `20000`.
  - Positional Piece-Square Tables (5×5), center-square control, pawn advancement, mobility, and king safety.

## 11. Novel Features
1. **Explainable AI**: Generates tactical & strategic reasons from actual search and board deltas.
2. **AI Thinking Visualization**: Real-time nodes explored, branches pruned, depth, execution time, and top candidate moves.
3. **Minimax vs Alpha-Beta Comparison**: Side-by-side empirical comparison on the same position and depth, including `Pruning Efficiency (%) = (1 - AlphaBetaNodes / MinimaxNodes) * 100`.
4. **Adaptive AI Difficulty**: Easy, Medium, Hard, and Adaptive modes.
5. **Move Quality Analysis**: Classifies human moves as `excellent`, `good`, `inaccurate`, `mistake`, or `blunder` against the best alternative.
6. **AI vs AI Mode**: Watch Minimax vs Alpha-Beta or different depths compete with Play/Pause/Restart and speed controls.
7. **AI Hint System**: Highlights recommended source/destination squares with an explanation without executing the move.
8. **Game History & Replay**: Full move log with evaluation tracking and board inspection.

## 12. Installation & How to Run

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Start the Backend (Port 5000)
```powershell
cd "e:\COLLEGE STUFFS\Subjects\3rd Year\sem 5\AI\PROJECT\mini-chess-ai\backend"
pip install -r requirements.txt
python app.py
```

### 2. Start the Frontend (Port 3000)
```powershell
cd "e:\COLLEGE STUFFS\Subjects\3rd Year\sem 5\AI\PROJECT\mini-chess-ai\frontend"
npm install
npm start
```

Open **http://localhost:3000** in your browser.

## 13. Testing
Run the automated backend test suite:
```powershell
cd "e:\COLLEGE STUFFS\Subjects\3rd Year\sem 5\AI\PROJECT\mini-chess-ai\backend"
python -m pytest tests/ -v
```
Build the React production bundle:
```powershell
cd "e:\COLLEGE STUFFS\Subjects\3rd Year\sem 5\AI\PROJECT\mini-chess-ai\frontend"
npm run build
```

## 14. Limitations & Future Improvements
- **Limitations**: Fixed search depth (1–5) without iterative deepening or transposition tables; castling and *en passant* are omitted; adaptive difficulty uses rule-based depth scaling rather than neural network training.
- **Future Improvements**: Iterative deepening with time budgets, Zobrist hashing transposition tables, opening book for 5×5 Mini-Chess, and WebSocket streaming for live search-tree step visualization.

## 15. Team
- **Rahul**
- **Om**
- **Govind**
- **Aryaman**

