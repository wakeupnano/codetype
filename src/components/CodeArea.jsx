import { memo, useMemo } from "react";
import { STATUS } from "../gameState";
import { tokenize } from "../tokenizer";

// ============================================================================
// CodeLine — memoized single line with syntax highlighting for pending chars
// ============================================================================

const CodeLine = memo(function CodeLine({
  line,
  lineIdx,
  lineStart,
  typedLength,
  typed,
  cursorVisible,
  totalLines,
  tokenColors,
}) {
  const isActiveLine =
    typedLength >= lineStart && typedLength <= lineStart + line.length + 1;

  const chars = [];
  for (let ci = 0; ci < line.length; ci++) {
    const globalIdx = lineStart + ci;
    const char = line[ci];
    let cls = "ct-char";
    const isCursor = globalIdx === typedLength;

    if (globalIdx < typedLength) {
      // Already typed: correct or incorrect
      cls += typed[globalIdx] === char ? " correct" : " incorrect";
    } else if (globalIdx === typedLength) {
      // Current position: show syntax color as hint
      const tk = tokenColors[globalIdx];
      cls += tk ? ` current ${tk}` : " current";
    } else {
      // Pending: use syntax highlighting color
      const tk = tokenColors[globalIdx];
      cls += tk ? ` pending ${tk}` : " pending";
    }

    chars.push(
      <span key={ci} className={cls}>
        {isCursor && (
          <span
            className="ct-cursor"
            style={{ opacity: cursorVisible ? 1 : 0 }}
          />
        )}
        {char === " " ? "\u00A0" : char}
      </span>
    );
  }

  const showEndCursor =
    typedLength === lineStart + line.length && lineIdx < totalLines - 1;

  return (
    <div
      className={`ct-code-line ${isActiveLine ? "ct-active-line" : ""}`}
      {...(isActiveLine ? { "data-active-line": true } : {})}
    >
      <span className="ct-line-num">{lineIdx + 1}</span>
      <span className="ct-line-content">
        {chars}
        {showEndCursor && (
          <span className="ct-char current">
            <span
              className="ct-cursor"
              style={{ opacity: cursorVisible ? 1 : 0 }}
            />
            {"\u00A0"}
          </span>
        )}
      </span>
    </div>
  );
});

// ============================================================================
// Overlays
// ============================================================================

function StartOverlay() {
  return (
    <div className="ct-overlay">
      <div className="ct-start-prompt">
        <div className="ct-space-key">SPACE</div>
        <div className="ct-start-text">press space to start</div>
      </div>
    </div>
  );
}

function CountdownOverlay({ countdown }) {
  return (
    <div className="ct-overlay">
      {countdown > 0 ? (
        <div className="ct-countdown-number" key={countdown}>
          {countdown}
        </div>
      ) : (
        <div className="ct-countdown-go" key="go">
          GO!
        </div>
      )}
    </div>
  );
}

// ============================================================================
// CodeArea — the main typing area with overlays
// ============================================================================

export default function CodeArea({
  targetText,
  lang,
  typed,
  cursorVisible,
  status,
  countdown,
  isFocused,
  containerRef,
  inputRef,
  onKeyDown,
  onBlur,
  onFocus,
}) {
  const lines = useMemo(() => targetText.split("\n"), [targetText]);

  const lineStarts = useMemo(() => {
    const starts = [];
    let idx = 0;
    for (let i = 0; i < lines.length; i++) {
      starts.push(idx);
      idx += lines[i].length + (i < lines.length - 1 ? 1 : 0);
    }
    return starts;
  }, [lines]);

  // Pre-compute syntax token colors for the entire snippet
  const tokenColors = useMemo(() => tokenize(targetText, lang), [targetText, lang]);

  const isBlurred = status === STATUS.WAITING || status === STATUS.COUNTDOWN;

  return (
    <div className="ct-code-wrapper">
      <div
        className={`ct-code-container ${isBlurred ? "ct-blurred" : ""}`}
        ref={containerRef}
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          className="ct-hidden-input"
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          onFocus={onFocus}
          autoFocus
          readOnly
          tabIndex={0}
        />
        {lines.map((line, i) => (
          <CodeLine
            key={i}
            line={line}
            lineIdx={i}
            lineStart={lineStarts[i]}
            typedLength={typed.length}
            typed={typed}
            cursorVisible={cursorVisible}
            totalLines={lines.length}
            tokenColors={tokenColors}
          />
        ))}
      </div>

      {status === STATUS.WAITING && <StartOverlay />}
      {status === STATUS.COUNTDOWN && <CountdownOverlay countdown={countdown} />}
      {status === STATUS.RUNNING && !isFocused && (
        <div className="ct-overlay ct-paused-overlay" onClick={() => inputRef.current?.focus()}>
          <div className="ct-paused-text">Click to continue typing</div>
        </div>
      )}
    </div>
  );
}
