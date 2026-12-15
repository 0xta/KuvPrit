"use client";

import React from "react";
import type { CharacterAction } from "./characterActions";

interface ActionFXOverlaySVGProps {
  action: CharacterAction;
}

/**
 * Shared manga FX overlay layer rendered inside <svg viewBox="0 0 220 240">.
 * Every single one of the 12 CharacterAction states produces distinct visual effects.
 */
export function ActionFXOverlaySVG({ action }: ActionFXOverlaySVGProps) {
  switch (action) {
    case "SWEAT_WATERFALL":
      return (
        <g id="fx-overlay">
          {/* 5 staggered cyan sweat teardrops streaming down both sides */}
          {[
            { cx: 46, cy: 52, delay: "0s", s: 1 },
            { cx: 36, cy: 76, delay: "0.28s", s: 0.85 },
            { cx: 174, cy: 50, delay: "0.14s", s: 1.05 },
            { cx: 184, cy: 78, delay: "0.45s", s: 0.9 },
            { cx: 56, cy: 88, delay: "0.62s", s: 0.8 },
          ].map((d, i) => (
            <g
              key={i}
              className="anim-kub-sweat"
              style={{ animationDelay: d.delay }}
            >
              <path
                d={`M ${d.cx} ${d.cy} C ${d.cx - 6 * d.s} ${d.cy + 10 * d.s}, ${d.cx - 7 * d.s} ${d.cy + 16 * d.s}, ${d.cx} ${d.cy + 17 * d.s} C ${d.cx + 7 * d.s} ${d.cy + 16 * d.s}, ${d.cx + 6 * d.s} ${d.cy + 10 * d.s}, ${d.cx} ${d.cy} Z`}
                fill="#38BDF8"
                stroke="#0F172A"
                strokeWidth="2.5"
              />
              <circle cx={d.cx - 1.5} cy={d.cy + 11 * d.s} r={1.7 * d.s} fill="#FFFFFF" />
            </g>
          ))}
        </g>
      );

    case "SHIFTY_EYES":
      return (
        <g id="fx-overlay">
          {/* Side-to-side glance arrows & nervous ticks */}
          <g className="anim-kub-shifty">
            <path
              d="M 28 96 L 16 102 L 28 108"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 192 96 L 204 102 L 192 108"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <path
            d="M 38 44 L 46 52 M 46 44 L 38 52"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M 176 42 L 184 50 M 184 42 L 176 50"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.45"
          />
        </g>
      );

    case "FAKE_WHISTLE":
      return (
        <g id="fx-overlay">
          {/* Floating musical notes ♪ ♫ */}
          <g className="anim-kub-note" style={{ animationDelay: "0s" }}>
            <text
              x="156"
              y="72"
              fontSize="26"
              fontWeight="800"
              fill="#EC4899"
              stroke="#0F172A"
              strokeWidth="1.2"
            >
              ♪
            </text>
          </g>
          <g className="anim-kub-note" style={{ animationDelay: "0.55s" }}>
            <text
              x="174"
              y="54"
              fontSize="24"
              fontWeight="800"
              fill="#8B5CF6"
              stroke="#0F172A"
              strokeWidth="1.2"
            >
              ♫
            </text>
          </g>
          <g className="anim-kub-note" style={{ animationDelay: "1.05s" }}>
            <text
              x="144"
              y="48"
              fontSize="20"
              fontWeight="800"
              fill="#06B6D4"
              stroke="#0F172A"
              strokeWidth="1"
            >
              ♪
            </text>
          </g>
        </g>
      );

    case "HIDE_BEHIND_BACK":
      return (
        <g id="fx-overlay">
          {/* Mystery dark object silhouette peeking from behind the suspect */}
          <g className="anim-kub-peek">
            <rect
              x="166"
              y="148"
              width="34"
              height="38"
              rx="8"
              fill="#1E293B"
              stroke="#0F172A"
              strokeWidth="3"
              transform="rotate(14 183 167)"
            />
            <text
              x="175"
              y="175"
              fontSize="22"
              fontWeight="900"
              fill="#FDE047"
            >
              ?
            </text>
          </g>
          {/* Nervous sweat drop */}
          <path
            d="M 44 62 C 39 70, 39 75, 44 76 C 49 75, 49 70, 44 62 Z"
            fill="#38BDF8"
            stroke="#0F172A"
            strokeWidth="2.5"
          />
        </g>
      );

    case "CHUG_DRINK_SHAKE":
      return (
        <g id="fx-overlay">
          {/* Kinetic shake arcs & gulp droplets */}
          <path
            d="M 30 130 Q 22 146 30 162"
            fill="none"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 20 136 Q 14 146 20 156"
            fill="none"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M 190 130 Q 198 146 190 162"
            fill="none"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="166" cy="118" r="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" className="anim-kub-sweat" />
          <circle cx="52" cy="114" r="3.5" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" className="anim-kub-sweat" style={{ animationDelay: "0.3s" }} />
        </g>
      );

    case "POINT_BLAME":
      return (
        <g id="fx-overlay">
          {/* Bold popping exclamation badge ❗ */}
          <g
            className="anim-kub-exclaim"
            style={{ transformOrigin: "176px 46px" }}
          >
            <circle
              cx="176"
              cy="46"
              r="20"
              fill="#FACC15"
              stroke="#0F172A"
              strokeWidth="3.5"
            />
            <rect x="172.5" y="33" width="7" height="15" rx="3" fill="#EF4444" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="176" cy="54" r="3.8" fill="#EF4444" stroke="#0F172A" strokeWidth="1.5" />
          </g>
          {/* Pointing motion speedlines */}
          <path
            d="M 192 142 L 214 142 M 196 152 L 216 152 M 192 162 L 212 162"
            stroke="#EF4444"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>
      );

    case "FAKE_SLEEP_PEEK":
      return (
        <g id="fx-overlay">
          {/* Expanding snot/sleep bubble near nose */}
          <g
            className="anim-kub-bubble"
            style={{ transformOrigin: "118px 118px" }}
          >
            <circle
              cx="128"
              cy="120"
              r="11"
              fill="#E0F2FE"
              fillOpacity="0.88"
              stroke="#0284C7"
              strokeWidth="2.5"
            />
            <circle cx="124" cy="116" r="3" fill="#FFFFFF" />
          </g>
          {/* Floating Zzz letters */}
          <g className="anim-kub-zzz" style={{ animationDelay: "0s" }}>
            <text x="152" y="64" fontSize="22" fontWeight="900" fill="#6366F1" stroke="#0F172A" strokeWidth="1">
              Z
            </text>
          </g>
          <g className="anim-kub-zzz" style={{ animationDelay: "0.65s" }}>
            <text x="172" y="48" fontSize="18" fontWeight="900" fill="#818CF8" stroke="#0F172A" strokeWidth="1">
              z
            </text>
          </g>
          <g className="anim-kub-zzz" style={{ animationDelay: "1.25s" }}>
            <text x="186" y="34" fontSize="14" fontWeight="900" fill="#A5B4FC" stroke="#0F172A" strokeWidth="0.8">
              z
            </text>
          </g>
        </g>
      );

    case "OVERACT_SHOCK":
      return (
        <g id="fx-overlay">
          {/* Jagged manga shock rays around the head */}
          <path
            d="M 32 54 L 14 38 M 24 84 L 8 80 M 188 54 L 206 38 M 196 84 L 212 80 M 110 20 L 110 6 M 64 26 L 54 12 M 156 26 L 166 12"
            stroke="#EF4444"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 36 42 L 26 28 M 184 42 L 194 28"
            stroke="#FACC15"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
      );

    case "SMUG_TEASE":
      return (
        <g id="fx-overlay">
          {/* Twinkling 4-point golden stars ✨ */}
          {[
            { x: 38, y: 52, s: 1, delay: "0s" },
            { x: 182, y: 46, s: 1.15, delay: "0.35s" },
            { x: 190, y: 98, s: 0.8, delay: "0.65s" },
          ].map((st, idx) => (
            <g
              key={idx}
              className="anim-kub-sparkle"
              style={{
                transformOrigin: `${st.x}px ${st.y}px`,
                animationDelay: st.delay,
              }}
            >
              <path
                d={`M ${st.x} ${st.y - 12 * st.s} Q ${st.x} ${st.y} ${st.x + 12 * st.s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y + 12 * st.s} Q ${st.x} ${st.y} ${st.x - 12 * st.s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y - 12 * st.s} Z`}
                fill="#FDE047"
                stroke="#0F172A"
                strokeWidth="2"
              />
            </g>
          ))}
        </g>
      );

    case "SYSTEM_GLITCH":
      return (
        <g id="fx-overlay">
          {/* Rising cartoon smoke puffs from head */}
          <g className="anim-kub-smoke" style={{ animationDelay: "0s" }}>
            <circle cx="88" cy="30" r="10" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="98" cy="24" r="8" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2.5" />
          </g>
          <g className="anim-kub-smoke" style={{ animationDelay: "0.55s" }}>
            <circle cx="132" cy="28" r="9" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="142" cy="22" r="7" fill="#F1F5F9" stroke="#0F172A" strokeWidth="2" />
          </g>
          {/* Electric lightning zaps & RGB glitch scan bars */}
          <path
            d="M 28 74 L 40 62 L 34 78 L 46 68"
            fill="none"
            stroke="#FACC15"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 192 70 L 180 58 L 186 74 L 174 64"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="22" y="102" width="28" height="4" fill="#38BDF8" opacity="0.85" />
          <rect x="172" y="114" width="30" height="4" fill="#F472B6" opacity="0.85" />
        </g>
      );

    case "PUPPY_PLEAD":
      return (
        <g id="fx-overlay">
          {/* Shimmering puppy tear pools + cute sparkles */}
          <g className="anim-kub-tear" style={{ transformOrigin: "72px 118px" }}>
            <path
              d="M 66 116 Q 74 128 80 116 Z"
              fill="#7DD3FC"
              stroke="#0284C7"
              strokeWidth="1.8"
            />
          </g>
          <g className="anim-kub-tear" style={{ transformOrigin: "146px 118px", animationDelay: "0.2s" }}>
            <path
              d="M 140 116 Q 148 128 154 116 Z"
              fill="#7DD3FC"
              stroke="#0284C7"
              strokeWidth="1.8"
            />
          </g>
          <g className="anim-kub-sparkle" style={{ transformOrigin: "40px 66px" }}>
            <path
              d="M 40 58 L 43 64 L 49 66 L 43 68 L 40 74 L 37 68 L 31 66 L 37 64 Z"
              fill="#F9A8D4"
              stroke="#0F172A"
              strokeWidth="1.8"
            />
          </g>
          <g className="anim-kub-sparkle" style={{ transformOrigin: "180px 66px", animationDelay: "0.4s" }}>
            <path
              d="M 180 58 L 183 64 L 189 66 L 183 68 L 180 74 L 177 68 L 171 66 L 177 64 Z"
              fill="#FDE047"
              stroke="#0F172A"
              strokeWidth="1.8"
            />
          </g>
        </g>
      );

    case "PANIC_TABLE_SLAM":
      return (
        <g id="fx-overlay">
          {/* Manga anger vein 💢 */}
          <g transform="translate(166, 40)">
            <path
              d="M 2 10 Q 8 10 8 2 M 18 10 Q 12 10 12 2 M 2 14 Q 8 14 8 22 M 18 14 Q 12 14 12 22"
              fill="none"
              stroke="#EF4444"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
          {/* Radial speedlines */}
          <path
            d="M 8 28 L 36 52 M 212 28 L 184 52 M 6 122 L 30 124 M 214 122 L 190 124"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Table slam impact burst at bottom */}
          <path
            d="M 36 224 L 54 208 L 68 222 L 110 212 L 152 222 L 166 208 L 184 224"
            fill="none"
            stroke="#FACC15"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 36 224 L 54 208 L 68 222 L 110 212 L 152 222 L 166 208 L 184 224"
            fill="none"
            stroke="#EF4444"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
  }
}

export function getActionWrapperClass(action: CharacterAction): string {
  switch (action) {
    case "SWEAT_WATERFALL":
      return "anim-kub-jitter";
    case "SHIFTY_EYES":
      return "anim-kub-idle";
    case "FAKE_WHISTLE":
      return "anim-kub-whistle";
    case "HIDE_BEHIND_BACK":
      return "anim-kub-hide";
    case "CHUG_DRINK_SHAKE":
      return "anim-kub-chug";
    case "POINT_BLAME":
      return "anim-kub-idle";
    case "FAKE_SLEEP_PEEK":
      return "anim-kub-sleep";
    case "OVERACT_SHOCK":
      return "anim-kub-shock";
    case "SMUG_TEASE":
      return "anim-kub-smug";
    case "SYSTEM_GLITCH":
      return "anim-kub-glitch";
    case "PUPPY_PLEAD":
      return "anim-kub-puppy";
    case "PANIC_TABLE_SLAM":
      return "anim-kub-slam";
  }
}
