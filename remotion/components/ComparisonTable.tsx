import React from "react";
import { FONT_FAMILY, colors, radii, shadow } from "../theme";
import { COMPARISON } from "../data/demoScenario";
import { EASE, clamp01, ramp, sp } from "../motion";
import { DrawnCheck, DrawnCross } from "./SuccessBurst";

type Props = {
  frame: number;
  x: number;
  y: number;
  /** first row reveal frame */
  rowStart?: number;
  rowStep?: number;
  columnAt?: number;
};

const LABEL_W = 380;
const COL_W = 407;
const HEAD_H = 92;
const ROW_H = 92;

/** 3-column comparison. Rows reveal one by one; crosses draw red, checks draw green; the ShifaCare column rises with a teal outline drawn as a path. */
export const ComparisonTable: React.FC<Props> = ({ frame, x, y, rowStart = 40, rowStep = 52, columnAt = 8 }) => {
  const W = LABEL_W + COL_W * 3;
  const H = HEAD_H + ROW_H * COMPARISON.rows.length;
  const colX = (i: number) => LABEL_W + COL_W * i;

  // ShifaCare column highlight
  const rise = sp(frame, columnAt, "soft");
  const hx = colX(2) + 4;
  const hy = -20 - 10 * rise;
  const hw = COL_W - 8;
  const hh = H + 40 + 20 * rise;
  const perim = 2 * (hw + hh);
  const outline = ramp(frame, columnAt + 6, columnAt + 44, EASE.inOut);

  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, height: H, fontFamily: FONT_FAMILY }}>
      {/* base card */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radii.card + 2,
          background: colors.surface,
          border: `1px solid ${colors.border}`,
          boxShadow: shadow.soft,
          opacity: clamp01(sp(frame, 0, "soft") * 1.5),
        }}
      />

      {/* ShifaCare highlight: tint + path-drawn outline */}
      <div
        style={{
          position: "absolute",
          left: hx,
          top: hy,
          width: hw,
          height: hh,
          borderRadius: 18,
          background: colors.teal,
          opacity: clamp01(rise * 1.4),
          transform: `translateY(${(1 - rise) * 30}px)`,
        }}
      >
        <svg width={hw} height={hh} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <rect
            x={1.5}
            y={1.5}
            width={hw - 3}
            height={hh - 3}
            rx={17}
            fill="none"
            stroke={colors.primary}
            strokeWidth={3}
            strokeDasharray={perim}
            strokeDashoffset={perim * (1 - outline)}
          />
        </svg>
      </div>

      {/* header row */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: HEAD_H, display: "flex", alignItems: "center" }}>
        <div style={{ width: LABEL_W, paddingLeft: 32, fontSize: 22, fontWeight: 600, color: colors.textCaption, letterSpacing: 0.2 }}>
          Feature
        </div>
        {COMPARISON.columns.map((c, i) => {
          const hp = sp(frame, 6 + i * 6, "soft");
          const isUs = i === 2;
          return (
            <div
              key={c}
              style={{
                width: COL_W,
                padding: "0 22px",
                boxSizing: "border-box",
                textAlign: "center",
                fontSize: isUs ? 32 : 22,
                fontWeight: isUs ? 800 : 700,
                color: isUs ? colors.textTeal : colors.textMuted,
                lineHeight: 1.2,
                opacity: clamp01(hp * 2),
                transform: `translateY(${(1 - hp) * 14 - (isUs ? 8 * rise : 0)}px)`,
              }}
            >
              {c}
            </div>
          );
        })}
      </div>

      {/* rows */}
      {COMPARISON.rows.map((r, ri) => {
        const rs = rowStart + ri * rowStep;
        const rp = sp(frame, rs, "soft");
        return (
          <div
            key={r.label}
            style={{
              position: "absolute",
              left: 0,
              top: HEAD_H + ri * ROW_H,
              width: W,
              height: ROW_H,
              borderTop: `1px solid ${colors.border}`,
              display: "flex",
              alignItems: "center",
              opacity: clamp01(rp * 2),
              transform: `translateY(${(1 - rp) * 22}px)`,
            }}
          >
            <div style={{ width: LABEL_W, paddingLeft: 32, fontSize: 25, fontWeight: 700, color: colors.textPrimary, lineHeight: 1.2 }}>{r.label}</div>
            {r.cells.map((cell, ci) => {
              const isUs = ci === 2;
              const mark = ramp(frame, rs + 8 + ci * 5, rs + 26 + ci * 5, EASE.out);
              return (
                <div
                  key={ci}
                  style={{
                    width: COL_W,
                    padding: "0 14px 0 20px",
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    fontSize: isUs ? 24 : 22,
                    fontWeight: isUs ? 700 : 500,
                    color: isUs ? colors.textPrimary : colors.textMuted,
                    lineHeight: 1.25,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {isUs ? <DrawnCheck progress={mark} size={32} stroke={3.2} /> : <DrawnCross progress={mark} size={26} stroke={3.2} />}
                  <span>{cell}</span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export const COMPARISON_SIZE = { w: LABEL_W + COL_W * 3, h: HEAD_H + ROW_H * COMPARISON.rows.length };
