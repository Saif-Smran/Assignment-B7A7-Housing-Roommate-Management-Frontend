import { GoogleOAuthProvider } from "@react-oauth/google";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";

vi.hoisted(() => {
  if (typeof HTMLCanvasElement !== "undefined") {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value: () => ({
        fillStyle: "",
        strokeStyle: "",
        fillRect: () => {},
        clearRect: () => {},
        getImageData: () => ({ data: new Uint8ClampedArray(4) }),
        putImageData: () => {},
        createImageData: () => [],
        setTransform: () => {},
        drawImage: () => {},
        save: () => {},
        restore: () => {},
        beginPath: () => {},
        moveTo: () => {},
        lineTo: () => {},
        closePath: () => {},
        stroke: () => {},
        translate: () => {},
        scale: () => {},
        rotate: () => {},
        arc: () => {},
        fill: () => {},
        measureText: () => ({ width: 0 }),
        transform: () => {},
        rect: () => {},
        clip: () => {},
      }),
    });
  }
});

import lottie from "lottie-web";
import {
  loginLottieData,
  registerLottieData,
} from "@/components/auth/auth-lottie";

describe("Auth Lottie JSON animations", () => {
  it.each([
    ["loginLottieData", loginLottieData],
    ["registerLottieData", registerLottieData],
  ])("%s loads and renders non-empty SVG paths in lottie-web", (_name, animationData) => {
    const container = document.createElement("div");
    document.body.appendChild(container);

    const anim = lottie.loadAnimation({
      container,
      renderer: "svg",
      loop: true,
      autoplay: false,
      animationData: JSON.parse(JSON.stringify(animationData)),
    });

    let renderError = "";
    anim.addEventListener("error", (err: unknown) => {
      if (!renderError) {
        const e = err as { nativeError?: Error; type?: string };
        renderError = `${e?.type}: ${e?.nativeError?.message}\n${e?.nativeError?.stack}`;
      }
    });

    try {
      anim.goToAndStop(30, true);
      anim.goToAndStop(60, true);
      expect(renderError).toBe("");

      const svg = container.querySelector("svg");
      expect(svg).not.toBeNull();

      const paths = svg?.querySelectorAll("path") ?? [];
      expect(paths.length).toBeGreaterThan(0);

      const hasDrawablePath = Array.from(paths).some((pathEl) =>
        Boolean(pathEl.getAttribute("d")?.trim()),
      );
      expect(hasDrawablePath).toBe(true);

      const styledNodes = svg?.querySelectorAll("g, path") ?? [];
      const hasVisibleStrokeOrFill = Array.from(styledNodes).some((node) => {
        const stroke = node.getAttribute("stroke");
        const fill = node.getAttribute("fill");
        return Boolean(
          (stroke && stroke !== "none") || (fill && fill !== "none"),
        );
      });
      expect(hasVisibleStrokeOrFill).toBe(true);
    } finally {
      anim.destroy();
      container.remove();
    }
  });
});

describe("GoogleAuthButton", () => {
  it("renders a full-width accessible Google auth button", () => {
    const handleToken = vi.fn();

    render(
      <GoogleOAuthProvider clientId="test-client-id">
        <GoogleAuthButton
          label="Continue with Google"
          onAccessToken={handleToken}
        />
      </GoogleOAuthProvider>,
    );

    const button = screen.getByRole("button", {
      name: /continue with google/i,
    });
    expect(button).toBeInTheDocument();
    expect(button.className).toContain("w-full");
  });
});
