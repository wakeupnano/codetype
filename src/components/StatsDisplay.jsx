import { memo } from "react";

/**
 * Live stats bar: WPM, accuracy, errors, and countdown timer.
 */
const StatsDisplay = memo(function StatsDisplay({
  wpm,
  accuracy,
  errors,
  remaining,
  timeLimit,
  isRunning,
  timerColor,
}) {
  return (
    <div className="ct-stats-bar">
      <div className="ct-stat">
        <div className="ct-stat-value ct-wpm">{wpm}</div>
        <div className="ct-stat-label">WPM</div>
      </div>
      <div className="ct-stat">
        <div className="ct-stat-value ct-acc">{accuracy}%</div>
        <div className="ct-stat-label">Accuracy</div>
      </div>
      <div className="ct-stat">
        <div className="ct-stat-value ct-err">{errors}</div>
        <div className="ct-stat-label">Errors</div>
      </div>
      <div className="ct-stat-timer">
        <div className="ct-stat-value" style={{ color: timerColor, fontSize: 22 }}>
          {isRunning ? `${Math.ceil(remaining)}s` : `${timeLimit}s`}
        </div>
        <div className="ct-stat-label">Remaining</div>
      </div>
    </div>
  );
});

export default StatsDisplay;
