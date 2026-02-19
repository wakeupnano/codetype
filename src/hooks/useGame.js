import { useState, useEffect } from "react";
import { STATUS } from "../gameState";

// ============================================================================
// CUSTOM HOOKS
// ============================================================================

/**
 * Manages the game clock. Dispatches TICK every 100ms while running,
 * and TIMEOUT when the time limit is reached.
 */
export function useGameTimer(status, startTime, timeLimit, dispatch) {
  useEffect(() => {
    if (status !== STATUS.RUNNING) return;
    const id = setInterval(() => {
      const el = Date.now() - startTime;
      if (el / 1000 >= timeLimit) {
        dispatch({ type: "TIMEOUT", elapsed: timeLimit * 1000 });
      } else {
        dispatch({ type: "TICK", elapsed: el });
      }
    }, 100);
    return () => clearInterval(id);
  }, [status, startTime, timeLimit, dispatch]);
}

/**
 * 3-2-1 countdown after user presses space.
 * Dispatches COUNTDOWN_TICK each step, then START_RUNNING when it hits 0.
 */
export function useCountdown(status, countdown, dispatch) {
  useEffect(() => {
    if (status !== STATUS.COUNTDOWN) return;
    if (countdown <= 0) {
      dispatch({ type: "START_RUNNING" });
      return;
    }
    const id = setTimeout(() => dispatch({ type: "COUNTDOWN_TICK" }), 700);
    return () => clearTimeout(id);
  }, [status, countdown, dispatch]);
}

/**
 * Blinking cursor effect — toggles a boolean every 530ms.
 */
export function useCursorBlink() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setVisible((v) => !v), 530);
    return () => clearInterval(id);
  }, []);
  return visible;
}

/**
 * Listens for spacebar press in the WAITING state to kick off the countdown.
 */
export function useSpaceToStart(status, dispatch) {
  useEffect(() => {
    if (status !== STATUS.WAITING) return;
    const handler = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        dispatch({ type: "START_COUNTDOWN" });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [status, dispatch]);
}
