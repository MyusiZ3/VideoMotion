import type React from "react";
import { AbsoluteFill, interpolateColors, useVideoConfig } from "remotion";
import { evaluateCameraPose } from "../data/cameraRig";
import {
  CHORUS_DROP_SEC,
  CLIP_DURATION_SEC,
  CLIMAX_SEC,
  CODE_LINES,
  ILLUMINATE_SEC,
  getBeatPulse,
  getTypingSnapshot,
  smoothRamp,
} from "../data/multoCodeTimeline";
import { MONO_FONT, UI_FONT } from "../fonts";
import {
  CODE_CHAR_WIDTH,
  CODE_LINE_HEIGHT,
  CodeLineRow,
  GUTTER_WIDTH,
} from "./CodeLineRow";
import { EditorParticles } from "./EditorParticles";
import { EditorTerminal, TERMINAL_HEIGHT } from "./EditorTerminal";

type Props = {
  readonly frame: number;
  readonly editorTitle: string;
};

const EDITOR_WIDTH = 1940;
const EXPLORER_WIDTH = 148;
const AGENT_WIDTH = 176;
const TITLE_HEIGHT = 50;
const TAB_HEIGHT = 54;
const CODE_TOP_PADDING = 28;
const CODE_BOTTOM_PADDING = 42;
const CODE_TOP = TITLE_HEIGHT + TAB_HEIGHT + CODE_TOP_PADDING;
const TERMINAL_TOP =
  CODE_TOP + CODE_LINES.length * CODE_LINE_HEIGHT + CODE_BOTTOM_PADDING;
const EDITOR_HEIGHT = TERMINAL_TOP + TERMINAL_HEIGHT;
const EDITOR_DEPTH = 28;
const TERMINAL_CENTER = {
  x: (EXPLORER_WIDTH + EDITOR_WIDTH - AGENT_WIDTH) / 2,
  y: TERMINAL_TOP + TERMINAL_HEIGHT / 2,
};
const CHROME_BORDER = "1px solid #2b3043";
const BRAND = "ArchMotion";

export const CodeEditorStage: React.FC<Props> = ({ frame, editorTitle }) => {
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const snap = getTypingSnapshot(t);
  const cam = evaluateCameraPose({
    timeSec: t,
    charWidth: CODE_CHAR_WIDTH,
    lineHeight: CODE_LINE_HEIGHT,
    gutterWidth: EXPLORER_WIDTH + GUTTER_WIDTH,
    codeTop: CODE_TOP,
    terminalCenter: TERMINAL_CENTER,
  });

  const outroFade = 1 - smoothRamp(48.1, CLIP_DURATION_SEC, t);
  const chorus = smoothRamp(CHORUS_DROP_SEC - 0.25, CHORUS_DROP_SEC + 0.72, t);
  const lamp =
    smoothRamp(ILLUMINATE_SEC + 0.85, ILLUMINATE_SEC + 1.7, t) *
    (1 - smoothRamp(CLIMAX_SEC - 0.4, CLIMAX_SEC + 0.45, t));
  const climax = smoothRamp(CLIMAX_SEC - 0.3, CLIMAX_SEC + 0.85, t);
  const beat = getBeatPulse(t) * (0.35 + 0.65 * chorus);
  const roomLight = interpolateColors(
    chorus + climax,
    [0, 1, 2],
    ["#19263a", "#222953", "#451e3d"],
  );
  const accent = interpolateColors(
    chorus + climax,
    [0, 1, 2],
    ["#9ab2fa", "#a3aaff", "#e5a0be"],
  );
  const opticalY = height * (0.46 + 0.03 * cam.terminalFocus);
  const oblique = Math.max(
    smoothRamp(18, 56, Math.abs(cam.rotY)),
    smoothRamp(14, 44, cam.rotX),
  );
  const perspective = 1400 - 75 * oblique;
  const editorX = -cam.camX;
  const editorY = -cam.camY;
  const particleMotion = {
    timeSec: t,
    width,
    height,
    cameraYaw: cam.rotY,
    cameraPitch: cam.rotX,
    lamp,
    beat,
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#030409",
        overflow: "hidden",
        opacity: outroFade,
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(85% 60% at ${50 + cam.rotY * 1.1}% 43%, ${roomLight}, transparent 76%)`,
          opacity: 0.46 + 0.1 * beat,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(90% 57% at 65% 43%, #744a2b, transparent 75%)",
          opacity: lamp * (0.46 + beat * 0.1),
        }}
      />

      <EditorParticles layer="around" {...particleMotion} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: `${perspective}px`,
          perspectiveOrigin: `${width / 2}px ${opticalY}px`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: width / 2,
            top: opticalY,
            width: 0,
            height: 0,
            transformStyle: "preserve-3d",
            transform: `scale(${cam.zoom}) rotateX(${cam.rotX}deg) rotateY(${cam.rotY}deg) rotateZ(${cam.rotZ}deg)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: EDITOR_WIDTH,
              height: EDITOR_HEIGHT,
              transform: `translate3d(${editorX}px, ${editorY}px, ${-EDITOR_DEPTH}px)`,
              borderRadius: 8,
              backgroundColor: "#0c0e1a",
            }}
          />
          {[0, EDITOR_WIDTH].map((edge) => (
            <div
              key={edge}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: EDITOR_DEPTH,
                height: EDITOR_HEIGHT,
                transformOrigin: "0 0",
                transform: `translate3d(${editorX + edge}px, ${editorY}px, 0px) rotateY(90deg)`,
                background:
                  "linear-gradient(90deg, #414b6a, #202638 30%, #0e1120)",
              }}
            />
          ))}
          {[0, EDITOR_HEIGHT].map((edge) => (
            <div
              key={edge}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: EDITOR_WIDTH,
                height: EDITOR_DEPTH,
                transformOrigin: "0 0",
                transform: `translate3d(${editorX}px, ${editorY + edge}px, 0px) rotateX(-90deg)`,
                background:
                  "linear-gradient(180deg, #3d4661, #1c2233 36%, #0e1120)",
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: EDITOR_WIDTH,
              transform: `translate3d(${editorX}px, ${editorY}px, 0px)`,
              backgroundColor: "#121522",
              borderRadius: 8,
              overflow: "hidden",
              outline: CHROME_BORDER,
              boxShadow: "0 34px 100px rgba(0, 0, 0, 0.75)",
              color: "#c5cce4",
              fontFamily: UI_FONT,
            }}
          >
            <div
              style={{
                height: TITLE_HEIGHT,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 22px",
                backgroundColor: "#1a1d2b",
                borderBottom: CHROME_BORDER,
                fontSize: 19,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                <span
                  style={{
                    width: 17,
                    height: 17,
                    borderRadius: 4,
                    background:
                      "linear-gradient(135deg, #8ea8f7, #a7a5ff 50%, #de97c8)",
                  }}
                />
                <span style={{ fontWeight: 600 }}>{BRAND}</span>
              </div>
              <span
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 18,
                  color: "#9eaacb",
                }}
              >
                main
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: `${EXPLORER_WIDTH}px minmax(0, 1fr) ${AGENT_WIDTH}px`,
              }}
            >
              <div
                style={{
                  backgroundColor: "#171a28",
                  borderRight: CHROME_BORDER,
                  padding: "20px 13px",
                  fontSize: 17,
                }}
              >
                <div
                  style={{
                    color: "#a3acc9",
                    fontWeight: 600,
                    marginBottom: 24,
                  }}
                >
                  Explorer
                </div>
                <div style={{ marginBottom: 10 }}>⌄ src</div>
                <div
                  style={{
                    padding: "8px",
                    borderRadius: 4,
                    backgroundColor: "#262d45",
                    color: "#e0e6fc",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <span
                    style={{
                      color: "#8db8fa",
                      marginRight: 7,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    TS
                  </span>
                  {editorTitle}
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    height: TAB_HEIGHT,
                    boxSizing: "border-box",
                    display: "flex",
                    gap: 18,
                    alignItems: "stretch",
                    backgroundColor: "#191c2b",
                    borderBottom: CHROME_BORDER,
                    fontSize: 20,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "0 19px",
                      backgroundColor: "#121522",
                      borderRight: CHROME_BORDER,
                      boxShadow: `inset 0 2px ${accent}`,
                      fontWeight: 600,
                      color: "#e4e9fb",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span
                      style={{
                        color: "#8db8fa",
                        fontSize: 15,
                        fontWeight: 700,
                      }}
                    >
                      TS
                    </span>
                    {editorTitle}
                  </div>
                  <span style={{ alignSelf: "center", color: "#8791ad" }}>
                    damdamin.ts
                  </span>
                </div>

                <div
                  style={{
                    paddingTop: CODE_TOP_PADDING,
                    paddingBottom: CODE_BOTTOM_PADDING,
                    overflow: "hidden",
                  }}
                >
                  {CODE_LINES.map((line, idx) => (
                    <CodeLineRow
                      key={line.id}
                      line={line}
                      visibleChars={snap.visibleCharsPerLine[idx] ?? 0}
                      isActive={idx === snap.caretLineIndex}
                      isTyping={snap.isTyping && idx === snap.caretLineIndex}
                      focusDistance={Math.abs(idx - cam.focusLine)}
                      focusDepth={cam.focusDepth}
                      timeSec={t}
                    />
                  ))}
                </div>

                <EditorTerminal
                  editorTitle={editorTitle}
                  timeSec={t}
                  accent={accent}
                />
              </div>

              <div
                style={{
                  background: "linear-gradient(170deg, #1b1e2f, #141724 70%)",
                  borderLeft: CHROME_BORDER,
                  padding: "20px 14px",
                  fontSize: 17,
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                  }}
                >
                  <span style={{ color: accent, fontSize: 19 }}>✦</span>
                  Agent
                </div>
                <div
                  style={{
                    marginTop: 24,
                    padding: 10,
                    backgroundColor: "#23283c",
                    border: CHROME_BORDER,
                    borderRadius: 5,
                  }}
                >
                  <div
                    style={{ marginBottom: 5, color: "#a9b2d0", fontSize: 15 }}
                  >
                    Context
                  </div>
                  <div
                    style={{
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {editorTitle}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(64% 45% at 74% 41%, #e9a059, transparent 70%)",
          opacity: lamp * 0.12,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
      <EditorParticles layer="front" {...particleMotion} />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(86% 73% at 50% 47%, transparent 40%, rgba(2, 3, 7, 0.72) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
