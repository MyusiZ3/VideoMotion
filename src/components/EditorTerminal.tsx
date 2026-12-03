import type React from "react";
import {
  CHORUS_DROP_SEC,
  CLIMAX_SEC,
  ILLUMINATE_SEC,
  TERMINAL_ARRIVAL_SEC,
  smoothRamp,
} from "../data/multoCodeTimeline";
import { MONO_FONT, UI_FONT } from "../fonts";

export const TERMINAL_HEIGHT = 222;
const TRANSCRIPT_WIDTH = 428;

const COMMIT = {
  command: 'git commit -m "echoes of multo"',
  start: TERMINAL_ARRIVAL_SEC + 0.02,
  end: TERMINAL_ARRIVAL_SEC + 0.44,
};
const PUSH = {
  command: "git push origin main",
  start: COMMIT.end + 0.12,
  end: COMMIT.end + 0.45,
};

const TerminalCommand: React.FC<{
  readonly cue: typeof COMMIT;
  readonly timeSec: number;
  readonly accent: string;
}> = ({ cue, timeSec, accent }) => {
  if (timeSec < cue.start) return null;
  const progress = Math.min(1, (timeSec - cue.start) / (cue.end - cue.start));

  return (
    <div style={{ color: "#f3f6ff" }}>
      <span style={{ color: accent, marginRight: 12 }}>›</span>
      {cue.command.slice(0, Math.floor(progress * cue.command.length))}
      {progress < 1 && <span style={{ color: accent }}>▏</span>}
    </div>
  );
};

export const EditorTerminal: React.FC<{
  readonly editorTitle: string;
  readonly timeSec: number;
  readonly accent: string;
}> = ({ editorTitle, timeSec, accent }) => {
  const status =
    timeSec >= CLIMAX_SEC
      ? "process haunted — damdamin.ko active"
      : timeSec >= ILLUMINATE_SEC
        ? "signal: pasindi ng ilaw..."
        : timeSec >= CHORUS_DROP_SEC
          ? "loop locked (chorus)"
          : "compiling memories...";
  const commitOutput = smoothRamp(
    COMMIT.end + 0.03,
    PUSH.start + 0.07,
    timeSec,
  );
  const pushOutput = smoothRamp(PUSH.end + 0.05, PUSH.end + 0.22, timeSec);

  return (
    <div
      style={{
        height: TERMINAL_HEIGHT,
        boxSizing: "border-box",
        backgroundColor: "#0b0f19",
        borderTop: "1px solid #303346",
        fontFamily: UI_FONT,
      }}
    >
      <div style={{ borderBottom: "1px solid #272a39" }}>
        <div
          style={{
            display: "flex",
            gap: 22,
            alignItems: "stretch",
            height: 45,
            width: TRANSCRIPT_WIDTH,
            margin: "0 auto",
            color: "#8b92ab",
            fontSize: 18,
          }}
        >
          <span
            style={{
              display: "grid",
              placeItems: "center",
              color: "#e4e9fa",
              boxShadow: `inset 0 -2px ${accent}`,
            }}
          >
            Terminal
          </span>
          <span style={{ display: "grid", placeItems: "center" }}>Output</span>
        </div>
      </div>

      {timeSec < COMMIT.start ? (
        <div
          style={{
            padding: "19px 26px",
            fontFamily: MONO_FONT,
            fontSize: 22,
            color: "#b9c3d8",
            opacity: 1 - smoothRamp(46.07, COMMIT.start, timeSec),
          }}
        >
          <span style={{ color: accent, marginRight: 14 }}>›</span>
          <span style={{ color: "#e4e9fa", marginRight: 18 }}>
            {editorTitle}
          </span>
          {status}
        </div>
      ) : (
        <div
          style={{
            width: TRANSCRIPT_WIDTH,
            maxWidth: "calc(100% - 52px)",
            margin: "12px auto 0",
            fontFamily: MONO_FONT,
            fontSize: 22,
            fontWeight: 600,
            lineHeight: "31px",
            fontVariantLigatures: "none",
            whiteSpace: "pre",
          }}
        >
          <TerminalCommand cue={COMMIT} timeSec={timeSec} accent={accent} />
          <div
            style={{ marginLeft: 26, color: "#c3cce2", opacity: commitOutput }}
          >
            [main 2a7c1ef] echoes of multo
          </div>
          <TerminalCommand cue={PUSH} timeSec={timeSec} accent={accent} />
          <div
            style={{ marginLeft: 26, color: "#b4f4d0", opacity: pushOutput }}
          >
            ✓ main → origin/main
          </div>
        </div>
      )}
    </div>
  );
};
