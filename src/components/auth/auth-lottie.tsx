"use client";

import { Building, CheckCircle2, Key, ShieldCheck, Users } from "lucide-react";
import dynamic from "next/dynamic";
import {
  Aurora,
  EyebrowPill,
  GlassCard,
  GradientText,
  StatusDot,
} from "performative-ui";
import { useEffect, useMemo, useState } from "react";
import type { AuthLottieProps } from "@/interfaces";

const Lottie = dynamic(() => import("lottie-react").then((mod) => mod.Lottie), {
  ssr: false,
});

function createTransform() {
  return {
    ty: "tr",
    p: { a: 0, k: [0, 0] },
    a: { a: 0, k: [0, 0] },
    s: { a: 0, k: [100, 100] },
    r: { a: 0, k: 0 },
    o: { a: 0, k: 100 },
    sk: { a: 0, k: 0 },
    sa: { a: 0, k: 0 },
    nm: "Transform",
  };
}

const TEAL_BRIGHT = [0.176, 0.831, 0.749, 1];
const TEAL_DEEP = [0.059, 0.463, 0.431, 1];
const TEAL_SURFACE = [0.075, 0.306, 0.29, 1];
const AMBER_WARM = [0.961, 0.62, 0.043, 1];
const ALABASTER = [0.98, 0.976, 0.965, 1];

// Valid Lottie v5.7.4 animation for Login (Smart Home & Verified Access)
export const loginLottieData = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 120,
  w: 500,
  h: 500,
  nm: "UrbanMatch Login Animation",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Outer Dashed Ring",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: { a: 0, k: 90 },
        r: {
          a: 1,
          k: [
            {
              t: 0,
              s: [0],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            { t: 120, s: [360] },
          ],
        },
        p: { a: 0, k: [250, 250, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Outer Ring Group",
          it: [
            {
              d: 1,
              ty: "el",
              s: { a: 0, k: [360, 360] },
              p: { a: 0, k: [0, 0] },
              nm: "Outer Ring",
            },
            {
              ty: "st",
              c: { a: 0, k: [...TEAL_BRIGHT] },
              o: { a: 0, k: 55 },
              w: { a: 0, k: 3 },
              lc: 2,
              lj: 2,
              ml: 4,
              bm: 0,
              d: [
                { n: "d", nm: "dash", v: { a: 0, k: 18 } },
                { n: "g", nm: "gap", v: { a: 0, k: 14 } },
                { n: "o", nm: "offset", v: { a: 0, k: 0 } },
              ],
              nm: "Dashed Teal Stroke",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Amber Breathing Halo",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [250, 250, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            {
              t: 0,
              s: [94, 94, 100],
              i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] },
              o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] },
            },
            {
              t: 60,
              s: [104, 104, 100],
              i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] },
              o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] },
            },
            { t: 120, s: [94, 94, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Halo Disc Group",
          it: [
            {
              d: 1,
              ty: "el",
              s: { a: 0, k: [286, 286] },
              p: { a: 0, k: [0, 0] },
              nm: "Inner Backdrop",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...TEAL_SURFACE] },
              o: { a: 0, k: 42 },
              r: 1,
              bm: 0,
              nm: "Teal Backdrop Fill",
            },
            {
              ty: "st",
              c: { a: 0, k: [...AMBER_WARM] },
              o: { a: 0, k: 50 },
              w: { a: 0, k: 2 },
              lc: 2,
              lj: 2,
              ml: 4,
              bm: 0,
              nm: "Amber Halo Stroke",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Modern Home & Windows",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            {
              t: 0,
              s: [250, 246, 0],
              to: [0, 0, 0],
              ti: [0, 0, 0],
              i: { x: 0.42, y: 1 },
              o: { x: 0.58, y: 0 },
            },
            {
              t: 60,
              s: [250, 260, 0],
              to: [0, 0, 0],
              ti: [0, 0, 0],
              i: { x: 0.42, y: 1 },
              o: { x: 0.58, y: 0 },
            },
            { t: 120, s: [250, 246, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "gr",
          nm: "House Body",
          it: [
            {
              d: 1,
              ty: "rc",
              s: { a: 0, k: [148, 122] },
              p: { a: 0, k: [0, 28] },
              r: { a: 0, k: 16 },
              nm: "Building Body",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...TEAL_DEEP] },
              o: { a: 0, k: 95 },
              r: 1,
              bm: 0,
              nm: "Body Fill",
            },
            {
              ty: "st",
              c: { a: 0, k: [...TEAL_BRIGHT] },
              o: { a: 0, k: 95 },
              w: { a: 0, k: 4 },
              lc: 2,
              lj: 2,
              ml: 4,
              bm: 0,
              nm: "Body Stroke",
            },
            createTransform(),
          ],
        },
        {
          ty: "gr",
          nm: "Pitched Roof",
          it: [
            {
              d: 1,
              ty: "sh",
              ks: {
                a: 0,
                k: {
                  i: [
                    [0, 0],
                    [0, 0],
                    [0, 0],
                  ],
                  o: [
                    [0, 0],
                    [0, 0],
                    [0, 0],
                  ],
                  v: [
                    [0, -96],
                    [94, -22],
                    [-94, -22],
                  ],
                  c: true,
                },
              },
              nm: "Roof Path",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...AMBER_WARM] },
              o: { a: 0, k: 92 },
              r: 1,
              bm: 0,
              nm: "Roof Fill",
            },
            {
              ty: "st",
              c: { a: 0, k: [...ALABASTER] },
              o: { a: 0, k: 85 },
              w: { a: 0, k: 4 },
              lc: 2,
              lj: 2,
              ml: 4,
              bm: 0,
              nm: "Roof Stroke",
            },
            createTransform(),
          ],
        },
        {
          ty: "gr",
          nm: "Upper Windows",
          it: [
            {
              d: 1,
              ty: "rc",
              s: { a: 0, k: [32, 26] },
              p: { a: 0, k: [-36, 4] },
              r: { a: 0, k: 6 },
              nm: "Window Left",
            },
            {
              d: 1,
              ty: "rc",
              s: { a: 0, k: [32, 26] },
              p: { a: 0, k: [36, 4] },
              r: { a: 0, k: 6 },
              nm: "Window Right",
            },
            {
              d: 1,
              ty: "rc",
              s: { a: 0, k: [24, 24] },
              p: { a: 0, k: [-36, 44] },
              r: { a: 0, k: 6 },
              nm: "Window Bottom Left",
            },
            {
              d: 1,
              ty: "rc",
              s: { a: 0, k: [24, 24] },
              p: { a: 0, k: [36, 44] },
              r: { a: 0, k: 6 },
              nm: "Window Bottom Right",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...AMBER_WARM] },
              o: { a: 0, k: 95 },
              r: 1,
              bm: 0,
              nm: "Warm Light Fill",
            },
            createTransform(),
          ],
        },
        {
          ty: "gr",
          nm: "Entry Door",
          it: [
            {
              d: 1,
              ty: "rc",
              s: { a: 0, k: [30, 52] },
              p: { a: 0, k: [0, 62] },
              r: { a: 0, k: 12 },
              nm: "Door Rect",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...ALABASTER] },
              o: { a: 0, k: 92 },
              r: 1,
              bm: 0,
              nm: "Door Fill",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 4,
      ty: 4,
      nm: "Roofline Sparkle Top Left",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: {
          a: 1,
          k: [
            {
              t: 0,
              s: [35],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            {
              t: 60,
              s: [100],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            { t: 120, s: [35] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [142, 152, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            {
              t: 0,
              s: [75, 75, 100],
              i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] },
              o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] },
            },
            {
              t: 60,
              s: [115, 115, 100],
              i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] },
              o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] },
            },
            { t: 120, s: [75, 75, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Sparkle Left",
          it: [
            {
              ty: "sr",
              sy: 1,
              d: 1,
              pt: { a: 0, k: 4 },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 0 },
              ir: { a: 0, k: 6 },
              is: { a: 0, k: 0 },
              or: { a: 0, k: 16 },
              os: { a: 0, k: 0 },
              nm: "Star",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...TEAL_BRIGHT] },
              o: { a: 0, k: 100 },
              r: 1,
              bm: 0,
              nm: "Star Fill",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 5,
      ty: 4,
      nm: "Roofline Sparkle Top Right",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: {
          a: 1,
          k: [
            {
              t: 0,
              s: [100],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            {
              t: 60,
              s: [40],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            { t: 120, s: [100] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [362, 168, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            {
              t: 0,
              s: [110, 110, 100],
              i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] },
              o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] },
            },
            {
              t: 60,
              s: [70, 70, 100],
              i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] },
              o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] },
            },
            { t: 120, s: [110, 110, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Sparkle Right",
          it: [
            {
              ty: "sr",
              sy: 1,
              d: 1,
              pt: { a: 0, k: 4 },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 0 },
              ir: { a: 0, k: 5 },
              is: { a: 0, k: 0 },
              or: { a: 0, k: 14 },
              os: { a: 0, k: 0 },
              nm: "Star",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...AMBER_WARM] },
              o: { a: 0, k: 100 },
              r: 1,
              bm: 0,
              nm: "Star Fill",
            },
            createTransform(),
          ],
        },
      ],
    },
  ],
};

// Valid Lottie v5.7.4 animation for Registration (Roommate Compatibility Match)
export const registerLottieData = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 120,
  w: 500,
  h: 500,
  nm: "UrbanMatch Register Animation",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Counter Rotating Compass Ring",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: { a: 0, k: 90 },
        r: {
          a: 1,
          k: [
            {
              t: 0,
              s: [0],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            { t: 120, s: [-360] },
          ],
        },
        p: { a: 0, k: [250, 250, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Compass Ring Group",
          it: [
            {
              d: 1,
              ty: "el",
              s: { a: 0, k: [364, 364] },
              p: { a: 0, k: [0, 0] },
              nm: "Outer Compass Ring",
            },
            {
              ty: "st",
              c: { a: 0, k: [...TEAL_BRIGHT] },
              o: { a: 0, k: 50 },
              w: { a: 0, k: 3 },
              lc: 2,
              lj: 2,
              ml: 4,
              bm: 0,
              d: [
                { n: "d", nm: "dash", v: { a: 0, k: 14 } },
                { n: "g", nm: "gap", v: { a: 0, k: 14 } },
                { n: "o", nm: "offset", v: { a: 0, k: 0 } },
              ],
              nm: "Dashed Ring Stroke",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Left Compatibility Orbit",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            {
              t: 0,
              s: [204, 250, 0],
              to: [0, 0, 0],
              ti: [0, 0, 0],
              i: { x: 0.42, y: 1 },
              o: { x: 0.58, y: 0 },
            },
            {
              t: 60,
              s: [222, 250, 0],
              to: [0, 0, 0],
              ti: [0, 0, 0],
              i: { x: 0.42, y: 1 },
              o: { x: 0.58, y: 0 },
            },
            { t: 120, s: [204, 250, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Teal Match Ring",
          it: [
            {
              d: 1,
              ty: "el",
              s: { a: 0, k: [176, 176] },
              p: { a: 0, k: [0, 0] },
              nm: "Teal Circle",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...TEAL_SURFACE] },
              o: { a: 0, k: 50 },
              r: 1,
              bm: 0,
              nm: "Teal Fill",
            },
            {
              ty: "st",
              c: { a: 0, k: [...TEAL_BRIGHT] },
              o: { a: 0, k: 90 },
              w: { a: 0, k: 4 },
              lc: 2,
              lj: 2,
              ml: 4,
              bm: 0,
              nm: "Teal Stroke",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Right Compatibility Orbit",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            {
              t: 0,
              s: [296, 250, 0],
              to: [0, 0, 0],
              ti: [0, 0, 0],
              i: { x: 0.42, y: 1 },
              o: { x: 0.58, y: 0 },
            },
            {
              t: 60,
              s: [278, 250, 0],
              to: [0, 0, 0],
              ti: [0, 0, 0],
              i: { x: 0.42, y: 1 },
              o: { x: 0.58, y: 0 },
            },
            { t: 120, s: [296, 250, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Amber Match Ring",
          it: [
            {
              d: 1,
              ty: "el",
              s: { a: 0, k: [176, 176] },
              p: { a: 0, k: [0, 0] },
              nm: "Amber Circle",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...AMBER_WARM] },
              o: { a: 0, k: 16 },
              r: 1,
              bm: 0,
              nm: "Amber Fill",
            },
            {
              ty: "st",
              c: { a: 0, k: [...AMBER_WARM] },
              o: { a: 0, k: 90 },
              w: { a: 0, k: 4 },
              lc: 2,
              lj: 2,
              ml: 4,
              bm: 0,
              nm: "Amber Stroke",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 4,
      ty: 4,
      nm: "Center Match Emblem",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            {
              t: 0,
              s: [250, 245, 0],
              to: [0, 0, 0],
              ti: [0, 0, 0],
              i: { x: 0.42, y: 1 },
              o: { x: 0.58, y: 0 },
            },
            {
              t: 60,
              s: [250, 255, 0],
              to: [0, 0, 0],
              ti: [0, 0, 0],
              i: { x: 0.42, y: 1 },
              o: { x: 0.58, y: 0 },
            },
            { t: 120, s: [250, 245, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            {
              t: 0,
              s: [96, 96, 100],
              i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] },
              o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] },
            },
            {
              t: 60,
              s: [104, 104, 100],
              i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] },
              o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] },
            },
            { t: 120, s: [96, 96, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Center Badge Card",
          it: [
            {
              d: 1,
              ty: "rc",
              s: { a: 0, k: [96, 96] },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 26 },
              nm: "Card Frame",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...TEAL_DEEP] },
              o: { a: 0, k: 96 },
              r: 1,
              bm: 0,
              nm: "Card Fill",
            },
            {
              ty: "st",
              c: { a: 0, k: [...ALABASTER] },
              o: { a: 0, k: 85 },
              w: { a: 0, k: 3 },
              lc: 2,
              lj: 2,
              ml: 4,
              bm: 0,
              nm: "Card Border",
            },
            createTransform(),
          ],
        },
        {
          ty: "gr",
          nm: "Center Beacon",
          it: [
            {
              d: 1,
              ty: "sh",
              ks: {
                a: 0,
                k: {
                  i: [
                    [0, 0],
                    [0, 0],
                    [0, 0],
                    [0, 0],
                    [0, 0],
                  ],
                  o: [
                    [0, 0],
                    [0, 0],
                    [0, 0],
                    [0, 0],
                    [0, 0],
                  ],
                  v: [
                    [0, -24],
                    [22, -4],
                    [22, 22],
                    [-22, 22],
                    [-22, -4],
                  ],
                  c: true,
                },
              },
              nm: "Mini Home Beacon",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...AMBER_WARM] },
              o: { a: 0, k: 96 },
              r: 1,
              bm: 0,
              nm: "Beacon Fill",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 5,
      ty: 4,
      nm: "Match Sparkle Top",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: {
          a: 1,
          k: [
            {
              t: 0,
              s: [40],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            {
              t: 60,
              s: [100],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            { t: 120, s: [40] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [250, 126, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Top Star",
          it: [
            {
              ty: "sr",
              sy: 1,
              d: 1,
              pt: { a: 0, k: 4 },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 0 },
              ir: { a: 0, k: 5 },
              is: { a: 0, k: 0 },
              or: { a: 0, k: 15 },
              os: { a: 0, k: 0 },
              nm: "Star",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...AMBER_WARM] },
              o: { a: 0, k: 100 },
              r: 1,
              bm: 0,
              nm: "Star Fill",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 6,
      ty: 4,
      nm: "Match Sparkle Bottom Left",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: {
          a: 1,
          k: [
            {
              t: 0,
              s: [100],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            {
              t: 60,
              s: [35],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            { t: 120, s: [100] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [152, 344, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Bottom Left Star",
          it: [
            {
              ty: "sr",
              sy: 1,
              d: 1,
              pt: { a: 0, k: 4 },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 0 },
              ir: { a: 0, k: 4 },
              is: { a: 0, k: 0 },
              or: { a: 0, k: 12 },
              os: { a: 0, k: 0 },
              nm: "Star",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...TEAL_BRIGHT] },
              o: { a: 0, k: 100 },
              r: 1,
              bm: 0,
              nm: "Star Fill",
            },
            createTransform(),
          ],
        },
      ],
    },
    {
      ddd: 0,
      ind: 7,
      ty: 4,
      nm: "Match Sparkle Bottom Right",
      sr: 1,
      ip: 0,
      op: 120,
      st: 0,
      bm: 0,
      ao: 0,
      ks: {
        o: {
          a: 1,
          k: [
            {
              t: 0,
              s: [65],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            {
              t: 60,
              s: [100],
              i: { x: [0.42], y: [1] },
              o: { x: [0.58], y: [0] },
            },
            { t: 120, s: [65] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [348, 344, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "gr",
          nm: "Bottom Right Star",
          it: [
            {
              ty: "sr",
              sy: 1,
              d: 1,
              pt: { a: 0, k: 4 },
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 0 },
              ir: { a: 0, k: 4 },
              is: { a: 0, k: 0 },
              or: { a: 0, k: 12 },
              os: { a: 0, k: 0 },
              nm: "Star",
            },
            {
              ty: "fl",
              c: { a: 0, k: [...ALABASTER] },
              o: { a: 0, k: 90 },
              r: 1,
              bm: 0,
              nm: "Star Fill",
            },
            createTransform(),
          ],
        },
      ],
    },
  ],
};

export function AuthLottie({ type }: AuthLottieProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLogin = type === "login";
  const animationSrc = useMemo(
    () =>
      JSON.parse(
        JSON.stringify(isLogin ? loginLottieData : registerLottieData),
      ),
    [isLogin],
  );

  return (
    <div
      data-theme="dark"
      className="dark relative flex flex-col items-center justify-center p-8 lg:p-10 h-full min-h-[460px] overflow-hidden rounded-3xl bg-[#0b201e] border border-teal-500/20 text-white shadow-2xl group"
    >
      {/* Background Performative UI Aurora */}
      <Aurora
        blobs={[
          { color: "rgba(15, 118, 110, 0.42)", x: 15, y: 15, size: 50 },
          { color: "rgba(217, 119, 6, 0.22)", x: 75, y: 72, size: 46 },
        ]}
      />

      {/* Main Lottie / Animated Visual Section */}
      <div className="relative z-10 w-full max-w-xs sm:max-w-sm flex flex-col items-center">
        {mounted ? (
          <div className="w-60 h-60 sm:w-68 sm:h-68 drop-shadow-[0_20px_50px_rgba(45,212,191,0.22)] transition-transform duration-500 group-hover:scale-105">
            <Lottie
              src={animationSrc}
              loop={true}
              autoplay={true}
              className="w-full h-full"
            />
          </div>
        ) : (
          <div className="w-60 h-60 sm:w-68 sm:h-68 flex items-center justify-center rounded-2xl bg-teal-500/10 animate-pulse">
            <Building className="h-16 w-16 text-teal-400 opacity-60" />
          </div>
        )}

        {/* Floating Custom Hero Badge */}
        <EyebrowPill icon={<StatusDot />} className="mt-3 text-xs">
          {isLogin
            ? "Welcome Back to UrbanMatch"
            : "Join Verified Room Seekers"}
        </EyebrowPill>

        {/* Dynamic Descriptive Text */}
        <div className="mt-5 text-center">
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-heading">
            {isLogin ? (
              <>
                Find Your Ideal <GradientText>Living Space</GradientText>
              </>
            ) : (
              <>
                Create Your <GradientText>Roommate Profile</GradientText>
              </>
            )}
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xs">
            {isLogin
              ? "Access verified room listings, manage booking applications, and connect directly with verified hosts."
              : "Discover compatible roommates, list your properties with zero commission fees, and book room viewings."}
          </p>
        </div>

        {/* Floating Feature Badges Grid */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
          <GlassCard
            glowOnHover
            className="flex items-center gap-2.5 !p-3 !rounded-2xl"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
              {isLogin ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <Users className="h-4 w-4" />
              )}
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-white">
                {isLogin ? "Verified Hosts" : "Smart Matching"}
              </p>
              <p className="text-[10px] text-slate-300">
                {isLogin ? "100% Identity Screened" : "Compatibility Scoring"}
              </p>
            </div>
          </GlassCard>

          <GlassCard
            glowOnHover
            className="flex items-center gap-2.5 !p-3 !rounded-2xl"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
              {isLogin ? (
                <Key className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-white">
                {isLogin ? "Secure Access" : "Zero Hidden Fees"}
              </p>
              <p className="text-[10px] text-slate-300">
                {isLogin ? "HttpOnly Encrypted Session" : "Transparent Pricing"}
              </p>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
