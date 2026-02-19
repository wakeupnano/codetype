// ============================================================================
// GAME STATE — constants, reducer, and pure helper functions
// ============================================================================

export const STATUS = {
  WAITING: "waiting",
  COUNTDOWN: "countdown",
  RUNNING: "running",
  DONE: "done",
  TIMEOUT: "timeout",
};

export const MODE = {
  NORMAL: "normal",
  SUDDEN_DEATH: "sudden_death",
};

// --- Pure helpers -----------------------------------------------------------

export function getTimeLimit(text) {
  return Math.max(30, Math.min(180, Math.round(text.length * 0.5)));
}

export function getStars(wpm, accuracy) {
  let score = 0;
  score += wpm >= 60 ? 50 : wpm >= 45 ? 40 : wpm >= 30 ? 28 : wpm >= 20 ? 16 : 8;
  score += accuracy >= 98 ? 50 : accuracy >= 95 ? 42 : accuracy >= 90 ? 32 : accuracy >= 80 ? 20 : 8;
  return score >= 80 ? 3 : score >= 55 ? 2 : 1;
}

export function calcWpm(charCount, elapsedMs) {
  return elapsedMs > 0 ? Math.round((charCount / 5 / (elapsedMs / 1000)) * 60) : 0;
}

export function calcAccuracy(keystrokes, errors) {
  return keystrokes > 0
    ? Math.round(((keystrokes - errors) / keystrokes) * 100)
    : 100;
}

// --- Reducer ----------------------------------------------------------------

export const INITIAL_GAME_STATE = {
  status: STATUS.WAITING,
  countdown: 3,
  typed: "",
  startTime: null,
  elapsed: 0,
  errors: 0,
  totalKeystrokes: 0,
  mode: MODE.NORMAL,
  failed: false,
};

export function gameReducer(state, action) {
  switch (action.type) {
    case "SET_MODE":
      return { ...state, mode: action.mode };

    case "START_COUNTDOWN":
      return { ...state, status: STATUS.COUNTDOWN, countdown: 3 };

    case "COUNTDOWN_TICK":
      return { ...state, countdown: state.countdown - 1 };

    case "START_RUNNING":
      return { ...state, status: STATUS.RUNNING, startTime: Date.now() };

    case "TYPE": {
      const { insertText, targetText } = action;
      const newTyped = state.typed + insertText;
      let newErrors = state.errors;
      let hadError = false;
      for (let i = 0; i < insertText.length; i++) {
        const idx = state.typed.length + i;
        if (idx < targetText.length && targetText[idx] !== insertText[i]) {
          newErrors++;
          hadError = true;
        }
      }

      // Sudden death: any new error = instant game over
      if (state.mode === MODE.SUDDEN_DEATH && hadError) {
        return {
          ...state,
          typed: newTyped,
          errors: newErrors,
          totalKeystrokes: state.totalKeystrokes + insertText.length,
          status: STATUS.DONE,
          failed: true,
          elapsed: Date.now() - state.startTime,
        };
      }

      const isDone = newTyped.length >= targetText.length;
      return {
        ...state,
        typed: newTyped,
        errors: newErrors,
        totalKeystrokes: state.totalKeystrokes + insertText.length,
        status: isDone ? STATUS.DONE : state.status,
        elapsed: isDone ? Date.now() - state.startTime : state.elapsed,
      };
    }

    case "BACKSPACE":
      return { ...state, typed: state.typed.slice(0, -1) };

    case "TICK":
      return { ...state, elapsed: action.elapsed };

    case "TIMEOUT":
      return { ...state, status: STATUS.TIMEOUT, elapsed: action.elapsed };

    case "RESET":
      return { ...INITIAL_GAME_STATE, mode: state.mode };

    default:
      return state;
  }
}
