import { STATUS, getStars } from "../gameState";

/**
 * End-of-game results: stars, stats, and navigation buttons.
 * Shows "Sudden Death" failure state when applicable.
 */
export default function ResultsScreen({
  status,
  failed,
  snippet,
  wpm,
  accuracy,
  errors,
  elapsed,
  progress,
  onReset,
  onNext,
  onRandom,
}) {
  const isSuccess = status === STATUS.DONE && !failed;
  const stars = isSuccess ? getStars(wpm, accuracy) : 0;

  const title = failed
    ? "☠ Sudden Death"
    : status === STATUS.TIMEOUT
    ? "Code Incomplete"
    : "Code Complete";

  return (
    <div className={`ct-results ${failed ? "ct-results-failed" : ""}`}>
      {status === STATUS.TIMEOUT && (
        <div className="ct-timeout-banner">⏱ Time's up!</div>
      )}
      {failed && (
        <div className="ct-fail-banner">One mistake. Game over.</div>
      )}

      <div className="ct-results-title">{title}</div>
      <div className="ct-results-subtitle">{snippet.label}</div>

      <div className="ct-stars-row">
        {[1, 2, 3].map((s) => (
          <span
            key={s}
            className={`ct-star ${s <= stars ? "filled" : "empty"}`}
          >
            ★
          </span>
        ))}
      </div>

      <div className="ct-results-stats">
        <div className="ct-rstat">
          <div className="ct-rstat-val" style={{ color: "#06b6d4" }}>{wpm}</div>
          <div className="ct-rstat-lbl">WPM</div>
        </div>
        <div className="ct-rstat">
          <div className="ct-rstat-val" style={{ color: "#34d399" }}>{accuracy}%</div>
          <div className="ct-rstat-lbl">Accuracy</div>
        </div>
        <div className="ct-rstat">
          <div className="ct-rstat-val" style={{ color: "#ff4466" }}>{errors}</div>
          <div className="ct-rstat-lbl">Errors</div>
        </div>
        <div className="ct-rstat">
          <div className="ct-rstat-val" style={{ color: "#7a7a8e" }}>
            {(elapsed / 1000).toFixed(1)}s
          </div>
          <div className="ct-rstat-lbl">Time</div>
        </div>
        {(status === STATUS.TIMEOUT || failed) && (
          <div className="ct-rstat">
            <div className="ct-rstat-val" style={{ color: "#fb923c" }}>{progress}%</div>
            <div className="ct-rstat-lbl">Progress</div>
          </div>
        )}
      </div>

      <div className="ct-actions" style={{ justifyContent: "center" }}>
        <button className="ct-btn ct-btn-primary" onClick={onReset}>↻ Retry</button>
        <button className="ct-btn ct-btn-primary" onClick={onNext}>→ Next</button>
        <button className="ct-btn" onClick={onRandom}>⟳ Random</button>
      </div>
    </div>
  );
}
