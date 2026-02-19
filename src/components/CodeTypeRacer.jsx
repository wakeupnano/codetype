import { useState, useEffect, useRef, useCallback, useReducer } from "react";

// Data
import { CODE_SNIPPETS, BRACKET_PAIRS, LANGUAGES, DIFFICULTIES } from "../data";

// State
import {
  STATUS, MODE, getTimeLimit, calcWpm, calcAccuracy,
  gameReducer, INITIAL_GAME_STATE,
} from "../gameState";

// Hooks
import { useGameTimer, useCountdown, useCursorBlink, useSpaceToStart } from "../hooks/useGame";
import { useSound } from "../hooks/useSound";

// Components
import StatsDisplay from "./StatsDisplay";
import SettingsPanel from "./SettingsPanel";
import CodeArea from "./CodeArea";
import ResultsScreen from "./ResultsScreen";

// Styles
import "../styles/CodeTypeRacer.css";

// ============================================================================
// CodeTypeRacer — main orchestrator
// ============================================================================

export default function CodeTypeRacer() {
  // --- Game state (reducer) -------------------------------------------------
  const [game, dispatch] = useReducer(gameReducer, INITIAL_GAME_STATE);

  // --- UI state (independent of game logic) ---------------------------------
  const [snippetIndex, setSnippetIndex] = useState(0);
  const [filterLang, setFilterLang] = useState("all");
  const [filterDifficulty, setFilterDifficulty] = useState("all");
  const [tabSize, setTabSize] = useState(4);
  const [autoTab, setAutoTab] = useState(false);
  const [autoBracket, setAutoBracket] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  // --- Refs -----------------------------------------------------------------
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const [isFocused, setIsFocused] = useState(true);
  const prevErrorsRef = useRef(0);

  // --- Derived values -------------------------------------------------------
  const snippet = CODE_SNIPPETS[snippetIndex];
  const targetText = snippet.code;
  const timeLimit = getTimeLimit(targetText);
  const remaining = Math.max(0, timeLimit - game.elapsed / 1000);
  const wpm = calcWpm(game.typed.length, game.elapsed);
  const accuracy = calcAccuracy(game.totalKeystrokes, game.errors);
  const progress = Math.round((game.typed.length / targetText.length) * 100);
  const timerPct = game.status === STATUS.RUNNING ? (remaining / timeLimit) * 100 : 100;
  const timerColor = remaining <= 10 ? "#ff4466" : remaining <= 20 ? "#fb923c" : "#06b6d4";
  const isDone = game.status === STATUS.DONE || game.status === STATUS.TIMEOUT;

  // --- Hooks ----------------------------------------------------------------
  const cursorVisible = useCursorBlink();
  useSpaceToStart(game.status, dispatch);
  useCountdown(game.status, game.countdown, dispatch);
  useGameTimer(game.status, game.startTime, timeLimit, dispatch);
  const { playType, playError, playCountdown, playComplete, playFail } = useSound(soundEnabled);

  // Sound: countdown beeps
  useEffect(() => {
    if (game.status === STATUS.COUNTDOWN && game.countdown > 0) {
      playCountdown();
    }
    if (game.status === STATUS.COUNTDOWN && game.countdown === 0) {
      playComplete();
    }
  }, [game.status, game.countdown, playCountdown, playComplete]);

  // Sound: completion / failure / timeout
  useEffect(() => {
    if (game.status === STATUS.DONE && !game.failed) playComplete();
    if (game.status === STATUS.DONE && game.failed) playFail();
    if (game.status === STATUS.TIMEOUT) playFail();
  }, [game.status, game.failed, playComplete, playFail]);

  // Focus input when game starts running
  useEffect(() => {
    if (game.status === STATUS.RUNNING) inputRef.current?.focus();
  }, [game.status]);

  // Auto-scroll to active line
  useEffect(() => {
    if (game.status === STATUS.RUNNING && containerRef.current) {
      const el = containerRef.current.querySelector("[data-active-line]");
      if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [game.typed, game.status]);

  // Track error count for sound triggering
  useEffect(() => {
    prevErrorsRef.current = game.errors;
  }, [game.errors]);

  // --- Mode setter ----------------------------------------------------------
  const setGameMode = useCallback((mode) => {
    dispatch({ type: "SET_MODE", mode });
  }, []);

  const handleBlur = useCallback(() => {
    if (game.status === STATUS.RUNNING) setIsFocused(false);
  }, [game.status]);

  const handleFocus = useCallback(() => setIsFocused(true), []);

  // Track positions where auto-bracket has placed a closer that should be auto-skipped
  const pendingClosersRef = useRef(new Set());

  // Reset pending closers when game resets
  useEffect(() => {
    if (game.status === STATUS.WAITING) pendingClosersRef.current = new Set();
  }, [game.status]);

  // Auto-skip: if we land on a position with a pending closer, auto-type it
  useEffect(() => {
    if (game.status !== STATUS.RUNNING || !autoBracket) return;
    const pos = game.typed.length;
    if (pendingClosersRef.current.has(pos)) {
      pendingClosersRef.current.delete(pos);
      const ch = targetText[pos];
      if (ch) {
        dispatch({ type: "TYPE", insertText: ch, targetText });
        playType();
      }
    }
  }, [game.typed.length, game.status, autoBracket, targetText, dispatch, playType]);

  // --- Keyboard handler -----------------------------------------------------
  const handleKeyDown = useCallback((e) => {
    if (game.status !== STATUS.RUNNING) return;

    if (e.key === "Tab") {
      e.preventDefault();
      if (autoTab) {
        // Smart tab: consume exactly the spaces the target expects here
        const pos = game.typed.length;
        let count = 0;
        while (pos + count < targetText.length && targetText[pos + count] === " ") count++;
        if (count > 0) {
          dispatch({ type: "TYPE", insertText: " ".repeat(count), targetText });
          playType();
          return;
        }
      }
      dispatch({ type: "TYPE", insertText: " ".repeat(tabSize), targetText });
      playType();
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      dispatch({ type: "BACKSPACE" });
      playType();
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      const pos = game.typed.length;
      let insert = "\n";
      if (autoTab && pos < targetText.length && targetText[pos] === "\n") {
        let look = pos + 1;
        while (look < targetText.length && targetText[look] === " ") {
          insert += " ";
          look++;
        }
      }
      const willError = pos < targetText.length && targetText[pos] !== "\n";
      dispatch({ type: "TYPE", insertText: insert, targetText });
      willError ? playError() : playType();
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      const insert = e.key;
      const pos = game.typed.length;

      // Auto-bracket: when typing an opener, find the matching closer in target and schedule it
      if (autoBracket && BRACKET_PAIRS[e.key] && pos < targetText.length && targetText[pos] === e.key) {
        const opener = e.key;
        const closer = BRACKET_PAIRS[opener];
        if (opener !== closer) {
          // For asymmetric pairs like (), [], {} — find matching closer with nesting
          let depth = 0;
          for (let i = pos; i < targetText.length; i++) {
            if (targetText[i] === opener) depth++;
            else if (targetText[i] === closer) {
              depth--;
              if (depth === 0) {
                pendingClosersRef.current.add(i);
                break;
              }
            }
          }
        } else {
          // For symmetric pairs like "", '', `` — find the next occurrence
          for (let i = pos + 1; i < targetText.length; i++) {
            if (targetText[i] === closer) {
              pendingClosersRef.current.add(i);
              break;
            }
          }
        }
      }

      const willError = pos < targetText.length && targetText[pos] !== insert;
      dispatch({ type: "TYPE", insertText: insert, targetText });
      willError ? playError() : playType();
    }
  }, [game.status, game.typed, targetText, tabSize, autoTab, autoBracket, playType, playError]);

  // --- Navigation -----------------------------------------------------------
  const getFiltered = useCallback(() =>
    CODE_SNIPPETS.filter((s) => {
      if (filterLang !== "all" && s.lang !== filterLang) return false;
      if (filterDifficulty !== "all" && s.difficulty.toLowerCase() !== filterDifficulty) return false;
      return true;
    }), [filterLang, filterDifficulty]);

  const doReset = useCallback(() => dispatch({ type: "RESET" }), []);

  const doNext = useCallback(() => {
    const f = getFiltered();
    if (!f.length) return;
    const ci = f.indexOf(CODE_SNIPPETS[snippetIndex]);
    setSnippetIndex(CODE_SNIPPETS.indexOf(f[(ci + 1) % f.length]));
    dispatch({ type: "RESET" });
  }, [getFiltered, snippetIndex]);

  const doRandom = useCallback(() => {
    const f = getFiltered();
    if (!f.length) return;
    let next;
    do { next = f[Math.floor(Math.random() * f.length)]; }
    while (next === CODE_SNIPPETS[snippetIndex] && f.length > 1);
    setSnippetIndex(CODE_SNIPPETS.indexOf(next));
    dispatch({ type: "RESET" });
  }, [getFiltered, snippetIndex]);

  const applyFilter = useCallback((lang, diff) => {
    const f = CODE_SNIPPETS.filter((s) => {
      if (lang !== "all" && s.lang !== lang) return false;
      if (diff !== "all" && s.difficulty.toLowerCase() !== diff) return false;
      return true;
    });
    if (f.length > 0) {
      setSnippetIndex(CODE_SNIPPETS.indexOf(f[0]));
      dispatch({ type: "RESET" });
    }
  }, []);

  // --- Render ---------------------------------------------------------------
  return (
    <div className="ct-root">
      <div className="ct-wrapper">

        {/* Header */}
        <div className="ct-header">
          <div className="ct-logo">
            <div className="ct-logo-icon">{`>`}_</div>
            <div className="ct-logo-text">code<span>type</span></div>
          </div>
          <div className="ct-header-right">
            {game.mode === MODE.SUDDEN_DEATH && (
              <span className="ct-mode-badge">☠ SUDDEN DEATH</span>
            )}
            <button
              className={`ct-gear ${showSettings ? "open" : ""}`}
              onClick={() => setShowSettings(!showSettings)}
            >
              ⚙
            </button>
          </div>
        </div>

        {/* Settings */}
        {showSettings && (
          <SettingsPanel
            tabSize={tabSize}
            setTabSize={setTabSize}
            autoTab={autoTab}
            setAutoTab={setAutoTab}
            autoBracket={autoBracket}
            setAutoBracket={setAutoBracket}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            gameMode={game.mode}
            setGameMode={setGameMode}
            onReset={doReset}
          />
        )}

        {/* Filters */}
        <div className="ct-filters">
          {LANGUAGES.map((l) => (
            <button
              key={l}
              className={`ct-filter ${filterLang === l ? "active" : ""}`}
              onClick={() => { setFilterLang(l); applyFilter(l, filterDifficulty); }}
            >
              {l}
            </button>
          ))}
          <div className="ct-filter-sep" />
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              className={`ct-filter ${filterDifficulty === d ? "active" : ""}`}
              onClick={() => { setFilterDifficulty(d); applyFilter(filterLang, d); }}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Snippet label */}
        <div className="ct-snippet-label">
          <span className={`ct-lang-tag ct-lang-${snippet.lang}`}>{snippet.lang}</span>
          <span className={`ct-diff-tag ct-diff-${snippet.difficulty.toLowerCase()}`}>{snippet.difficulty}</span>
          {snippet.label}
        </div>

        {/* Stats */}
        <StatsDisplay
          wpm={wpm}
          accuracy={accuracy}
          errors={game.errors}
          remaining={remaining}
          timeLimit={timeLimit}
          isRunning={game.status === STATUS.RUNNING}
          timerColor={timerColor}
        />

        {/* Progress bars */}
        <div className="ct-progress-track">
          <div className="ct-progress-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
        <div className="ct-timer-track">
          <div className="ct-timer-fill" style={{ width: `${timerPct}%`, background: timerColor }} />
        </div>

        {/* Main area */}
        {isDone ? (
          <ResultsScreen
            status={game.status}
            failed={game.failed}
            snippet={snippet}
            wpm={wpm}
            accuracy={accuracy}
            errors={game.errors}
            elapsed={game.elapsed}
            progress={progress}
            onReset={doReset}
            onNext={doNext}
            onRandom={doRandom}
          />
        ) : (
          <CodeArea
            targetText={targetText}
            lang={snippet.lang}
            typed={game.typed}
            cursorVisible={cursorVisible}
            status={game.status}
            countdown={game.countdown}
            isFocused={isFocused}
            containerRef={containerRef}
            inputRef={inputRef}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            onFocus={handleFocus}
          />
        )}

        {/* Hints */}
        {game.status === STATUS.RUNNING && (
          <div className="ct-hint">
            <span className="ct-kbd">Tab</span> = {autoTab ? "auto-indent" : `${tabSize} spaces`} ·{" "}
            <span className="ct-kbd">Enter</span> = {autoTab ? "newline + indent" : "newline"}
            {autoBracket && " · auto-bracket on"}
            {" · "}{Math.ceil(remaining)}s remaining
          </div>
        )}

        {/* Actions */}
        {!isDone && (
          <div className="ct-actions" style={{ marginTop: 12 }}>
            <button className="ct-btn" onClick={doReset}>↻ Reset</button>
            <button className="ct-btn" onClick={doNext}>→ Skip</button>
            <button className="ct-btn" onClick={doRandom}>⟳ Random</button>
          </div>
        )}

      </div>
    </div>
  );
}
