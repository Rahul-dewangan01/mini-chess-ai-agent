import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';
const api = axios.create({ baseURL: BASE_URL, timeout: 60000 });

export const gameApi = {
  newGame: (config = {}) => api.post('/game/new', config),
  getState: (gameId) => api.get('/game/state', { params: { game_id: gameId } }),
  makeMove: (gameId, fromPos, toPos, promotion = null) =>
    api.post('/game/move', {
      game_id: gameId,
      from_pos: fromPos,
      to_pos: toPos,
      promotion,
    }),
  aiMove: (gameId, algorithm = 'alpha_beta', depth = 3, difficulty = 'medium', useAsi = false) =>
    api.post('/game/ai-move', {
      game_id: gameId,
      algorithm,
      depth,
      difficulty,
      use_asi: useAsi,
    }),
  undo: (gameId) => api.post('/game/undo', { game_id: gameId }),
  restart: (gameId) => api.post('/game/restart', { game_id: gameId }),
  resign: (gameId, color = 'white') => api.post('/game/resign', { game_id: gameId, color }),
  timeout: (gameId, color) => api.post('/game/timeout', { game_id: gameId, color }),
  getLegalMovesForPiece: (gameId, pos) =>
    api.post('/game/legal-moves-for-piece', { game_id: gameId, pos }),
  getHint: (gameId) => api.post('/ai/hint', { game_id: gameId }),
  analyzeMove: (gameId, fromPos, toPos) =>
    api.post('/ai/analyze-move', { game_id: gameId, from_pos: fromPos, to_pos: toPos }),
  getCycleInfo: (gameId) => api.get('/ai/cycle-info', { params: { game_id: gameId } }),
  compareAlgorithms: (gameId, depth) =>
    api.post('/compare/algorithms', { game_id: gameId, depth }),
  compareDepths: (gameId, depths) =>
    api.post('/compare/depths', { game_id: gameId, depths }),
  compareTournament: (config) => api.post('/compare/tournament', config),
  startAIvsAI: (config) => api.post('/aivai/start', config),
  stepAIvsAI: (gameId) => api.post('/aivai/step', { game_id: gameId }),
  getAIvsAIState: (gameId) => api.get('/aivai/state', { params: { game_id: gameId } }),
  getPerformanceHistory: () => api.get('/performance/history'),
  runExperiment: (gameId, depths) =>
    api.post('/performance/experiment', { game_id: gameId, depths }),
  health: () => api.get('/health'),
};

export default gameApi;
