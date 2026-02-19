import { memo } from "react";
import { MODE } from "../gameState";

/**
 * Collapsible settings: tab width, auto-tab, auto-bracket, sound, game mode.
 */
const SettingsPanel = memo(function SettingsPanel({
  tabSize,
  setTabSize,
  autoTab,
  setAutoTab,
  autoBracket,
  setAutoBracket,
  soundEnabled,
  setSoundEnabled,
  gameMode,
  setGameMode,
  onReset,
}) {
  return (
    <div className="ct-settings-panel">
      <div className="ct-setting-group">
        <div className="ct-setting-label">Tab Width</div>
        <div className="ct-setting-control">
          {[2, 4, 8].map((n) => (
            <button
              key={n}
              className={`ct-tab-btn ${tabSize === n ? "active" : ""}`}
              onClick={() => { setTabSize(n); onReset(); }}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="ct-setting-group">
        <div className="ct-setting-label">Auto-Indent</div>
        <div className="ct-setting-control">
          <div
            className={`ct-toggle-track ${autoTab ? "on" : ""}`}
            onClick={() => { setAutoTab(!autoTab); onReset(); }}
          >
            <div className="ct-toggle-knob" />
          </div>
          <span style={{ fontSize: 12, color: autoTab ? "#06b6d4" : "#4a4a5e" }}>
            {autoTab ? "On" : "Off"}
          </span>
        </div>
      </div>

      <div className="ct-setting-group">
        <div className="ct-setting-label">Auto-Bracket</div>
        <div className="ct-setting-control">
          <div
            className={`ct-toggle-track ${autoBracket ? "on" : ""}`}
            onClick={() => { setAutoBracket(!autoBracket); onReset(); }}
          >
            <div className="ct-toggle-knob" />
          </div>
          <span style={{ fontSize: 12, color: autoBracket ? "#06b6d4" : "#4a4a5e" }}>
            {autoBracket ? "On" : "Off"}
          </span>
        </div>
      </div>

      <div className="ct-setting-group">
        <div className="ct-setting-label">Sound</div>
        <div className="ct-setting-control">
          <div
            className={`ct-toggle-track ${soundEnabled ? "on" : ""}`}
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            <div className="ct-toggle-knob" />
          </div>
          <span style={{ fontSize: 12, color: soundEnabled ? "#06b6d4" : "#4a4a5e" }}>
            {soundEnabled ? "On" : "Off"}
          </span>
        </div>
      </div>

      <div className="ct-setting-group">
        <div className="ct-setting-label">Mode</div>
        <div className="ct-setting-control">
          <button
            className={`ct-tab-btn ${gameMode === MODE.NORMAL ? "active" : ""}`}
            onClick={() => { setGameMode(MODE.NORMAL); onReset(); }}
          >
            Normal
          </button>
          <button
            className={`ct-tab-btn ct-sudden-death-btn ${gameMode === MODE.SUDDEN_DEATH ? "active" : ""}`}
            onClick={() => { setGameMode(MODE.SUDDEN_DEATH); onReset(); }}
          >
            ☠ Sudden Death
          </button>
        </div>
      </div>
    </div>
  );
});

export default SettingsPanel;
