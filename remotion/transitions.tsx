import React from "react";
import { AbsoluteFill } from "remotion";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { EASE, clamp01, lerp } from "./motion";
import { colors } from "./theme";
import { Logo } from "./components/Logo";
import { pageToScreen } from "./components/BrowserFrame";
import { center, targets } from "./data/demoScenario";

type EmptyProps = Record<string, unknown>;

/** Soft horizontal slide with gentle opacity & scale polish (ease-in-out). */
const SoftSlideComponent: React.FC<TransitionPresentationComponentProps<EmptyProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const p = EASE.inOut(clamp01(presentationProgress));
  if (presentationDirection === "exiting") {
    return (
      <AbsoluteFill
        style={{
          transform: `translateX(${-p * 100}%) scale(${1 - p * 0.04})`,
          opacity: 1 - p * 0.35,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${(1 - p) * 100}%) scale(${0.96 + p * 0.04})`,
        opacity: 0.65 + p * 0.35,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const softSlide = (): TransitionPresentation<EmptyProps> => ({
  component: SoftSlideComponent,
  props: {},
});

/** Fade through the calm #F8FAFC canvas: outgoing fades out in first half, incoming fades in second half. */
const FadeThroughComponent: React.FC<TransitionPresentationComponentProps<EmptyProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const p = EASE.inOut(clamp01(presentationProgress));
  if (presentationDirection === "exiting") {
    const o = clamp01(1 - p * 1.9);
    return (
      <AbsoluteFill style={{ opacity: o, transform: `scale(${1 - p * 0.025})` }}>
        {children}
      </AbsoluteFill>
    );
  }
  const o = clamp01((p - 0.38) / 0.62);
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${0.985 + o * 0.015})` }}>
      {children}
    </AbsoluteFill>
  );
};

export const fadeThroughCanvas = (): TransitionPresentation<EmptyProps> => ({
  component: FadeThroughComponent,
  props: {},
});

/**
 * Shared-element morph from Scene 1's centered ShifaCare logo/wordmark scaling cleanly
 * into Scene 2's login header logo tile.
 */
const LogoMorphComponent: React.FC<TransitionPresentationComponentProps<EmptyProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const p = EASE.inOut(clamp01(presentationProgress));
  if (presentationDirection === "exiting") {
    const o = clamp01(1 - p * 2.1);
    return (
      <AbsoluteFill style={{ opacity: o, transform: `scale(${1 - p * 0.08})` }}>
        {children}
      </AbsoluteFill>
    );
  }

  const dest = pageToScreen(center(targets.loginLogo));
  const startX = 960;
  const startY = 540;
  const curX = lerp(startX, dest.x + 70, p);
  const curY = lerp(startY, dest.y, p);
  const curScale = lerp(1, 0.28, p);
  const ghostO = p < 0.85 ? clamp01(Math.sin(p * Math.PI) * 1.6) : 0;
  const sceneIn = clamp01((p - 0.25) / 0.75);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: sceneIn }}>{children}</AbsoluteFill>
      {ghostO > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: curX,
            top: curY,
            transform: `translate(-50%, -50%) scale(${curScale})`,
            opacity: ghostO,
            pointerEvents: "none",
            background: colors.canvas,
            padding: "8px 16px",
            borderRadius: 20,
          }}
        >
          <Logo frame={999} size={140} wordmark sub={false} done />
        </div>
      )}
    </AbsoluteFill>
  );
};

export const logoMorph = (): TransitionPresentation<EmptyProps> => ({
  component: LogoMorphComponent,
  props: {},
});
