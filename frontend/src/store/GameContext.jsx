import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { gameApi } from '../api/gameApi';

const GameContext = createContext(null);

const initialState = {
  gameId: null,
  gameState: null,
  selectedPiece: null,
  legalMovesForPiece: [],
  aiCycleInfo: null,
  isAIThinking: false,
  difficulty: 'medium',
  algorithm: 'alpha_beta',
  depth: 3,
  hint: null,
  moveQuality: null,
  error: null,
  loading: false,
  comparisonResults: null,
  performanceHistory: [],
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_GAME':
      return { ...state, gameId: action.gameId, gameState: action.gameState, error: null };
    case 'SET_SELECTED':
      return { ...state, selectedPiece: action.pos, legalMovesForPiece: action.moves || [] };
    case 'CLEAR_SELECTED':
      return { ...state, selectedPiece: null, legalMovesForPiece: [] };
    case 'SET_AI_THINKING':
      return { ...state, isAIThinking: action.value };
    case 'SET_CYCLE_INFO':
      return { ...state, aiCycleInfo: action.info };
    case 'UPDATE_STATE':
      return action.gameState ? { ...state, gameState: action.gameState } : state;
    case 'SET_HINT':
      return { ...state, hint: action.hint };
    case 'SET_COMPARISON':
      return { ...state, comparisonResults: action.results };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'SET_DIFFICULTY':
      return { ...state, difficulty: action.difficulty };
    case 'SET_ALGORITHM':
      return { ...state, algorithm: action.algorithm };
    case 'SET_DEPTH':
      return { ...state, depth: action.depth };
    case 'CLEAR_HINT':
      return { ...state, hint: null };
    case 'SET_PERFORMANCE':
      return { ...state, performanceHistory: action.data };
    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const startNewGame = useCallback(async (config = {}) => {
    try {
      dispatch({ type: 'SET_ERROR', error: null });
      const res = await gameApi.newGame(config);
      dispatch({ type: 'SET_GAME', gameId: res.data.game_id, gameState: res.data.game_state });
      dispatch({ type: 'CLEAR_SELECTED' });
      dispatch({ type: 'CLEAR_HINT' });
      dispatch({ type: 'SET_CYCLE_INFO', info: null });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.message });
    }
  }, []);

  const selectPiece = useCallback(async (pos) => {
    if (!state.gameId) return;
    if (pos === null) {
      dispatch({ type: 'CLEAR_SELECTED' });
      return;
    }
    try {
      const res = await gameApi.getLegalMovesForPiece(state.gameId, pos);
      const moves = res.data.legal_destinations || res.data.legal_moves || [];
      dispatch({ type: 'SET_SELECTED', pos, moves });
    } catch (err) {
      dispatch({ type: 'CLEAR_SELECTED' });
    }
  }, [state.gameId]);

  const triggerAIMove = useCallback(async (gameId, algorithm, depth, difficulty) => {
    const gId = gameId || state.gameId;
    const algo = algorithm || state.algorithm;
    const d = depth || state.depth;
    const diff = difficulty || state.difficulty;
    if (!gId) return;
    dispatch({ type: 'SET_AI_THINKING', value: true });
    try {
      const res = await gameApi.aiMove(gId, algo, d, diff);
      dispatch({ type: 'UPDATE_STATE', gameState: res.data.game_state });
      dispatch({ type: 'SET_CYCLE_INFO', info: res.data.cycle_info });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.response?.data?.error || err.message });
    } finally {
      dispatch({ type: 'SET_AI_THINKING', value: false });
    }
  }, [state.gameId, state.algorithm, state.depth, state.difficulty]);

  const makeMove = useCallback(async (fromPos, toPos, promotion = null) => {
    if (!state.gameId) return;
    try {
      dispatch({ type: 'CLEAR_SELECTED' });
      dispatch({ type: 'CLEAR_HINT' });
      const res = await gameApi.makeMove(state.gameId, fromPos, toPos, promotion);
      dispatch({ type: 'UPDATE_STATE', gameState: res.data.game_state });
      const gs = res.data.game_state;
      if ((gs.game_status === 'active' || gs.game_status === 'check') &&
          gs.current_turn === 'black') {
        await triggerAIMove(state.gameId, state.algorithm, state.depth, state.difficulty);
      }
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.response?.data?.error || err.message });
    }
  }, [state.gameId, state.algorithm, state.depth, state.difficulty, triggerAIMove]);

  const undoMove = useCallback(async () => {
    if (!state.gameId) return;
    try {
      const res = await gameApi.undo(state.gameId);
      dispatch({ type: 'UPDATE_STATE', gameState: res.data.game_state });
      dispatch({ type: 'CLEAR_SELECTED' });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.response?.data?.error || err.message });
    }
  }, [state.gameId]);

  const restartGame = useCallback(async () => {
    if (!state.gameId) return;
    try {
      const res = await gameApi.restart(state.gameId);
      dispatch({ type: 'SET_GAME', gameId: state.gameId, gameState: res.data.game_state });
      dispatch({ type: 'CLEAR_SELECTED' });
      dispatch({ type: 'CLEAR_HINT' });
      dispatch({ type: 'SET_CYCLE_INFO', info: null });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.response?.data?.error || err.message });
    }
  }, [state.gameId]);

  const getHint = useCallback(async () => {
    if (!state.gameId) return;
    try {
      const res = await gameApi.getHint(state.gameId);
      dispatch({ type: 'SET_HINT', hint: res.data });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.message });
    }
  }, [state.gameId]);

  const compareAlgorithms = useCallback(async (depth) => {
    if (!state.gameId) return;
    try {
      const res = await gameApi.compareAlgorithms(state.gameId, depth || state.depth);
      dispatch({ type: 'SET_COMPARISON', results: res.data });
      return res.data;
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.message });
    }
  }, [state.gameId, state.depth]);

  const fetchPerformanceHistory = useCallback(async () => {
    try {
      const res = await gameApi.getPerformanceHistory();
      dispatch({ type: 'SET_PERFORMANCE', data: res.data });
      return res.data;
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.message });
    }
  }, []);

  const value = {
    ...state,
    startNewGame,
    selectPiece,
    makeMove,
    triggerAIMove,
    undoMove,
    restartGame,
    getHint,
    compareAlgorithms,
    fetchPerformanceHistory,
    dispatch,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be inside GameProvider');
  return ctx;
};
