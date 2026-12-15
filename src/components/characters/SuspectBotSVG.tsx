"use client";

import React from "react";
import { ActionFXOverlaySVG, getActionWrapperClass } from "./ActionFXOverlaySVG";
import type { SuspectSVGProps } from "./SuspectPeteSVG";

/**
 * ป้าบอท V.2 (Auntie Bot — หุ่นยนต์แม่บ้านปากร้าย จอมโบ้ย)
 * Pastel pink & sky-blue spherical robot, glowing heart antenna, maid ribbon bow,
 * dark-navy digital visor face displaying crisp LED expressions for all 12 actions, oil-can prop.
 */
export function SuspectBotSVG({
  action,
  isTalking = false,
  endState = null,
  className = "w-full h-full",
}: SuspectSVGProps) {
  const wrapClass = getActionWrapperClass(action);
  const antennaColor =
    action === "PANIC_TABLE_SLAM" || action === "SYSTEM_GLITCH"
      ? "#EF4444"
      : action === "SMUG_TEASE"
        ? "#FACC15"
        : "#EC4899";

  const renderDigitalEyes = () => {
    switch (action) {
      case "SWEAT_WATERFALL":
        return (
          <g id="eyes">
            <circle cx="86" cy="99" r="10" fill="none" stroke="#38BDF8" strokeWidth="4" />
            <circle cx="134" cy="99" r="10" fill="none" stroke="#38BDF8" strokeWidth="4" />
            <circle cx="86" cy="100" r="3.5" fill="#E0F2FE" />
            <circle cx="134" cy="100" r="3.5" fill="#E0F2FE" />
          </g>
        );

      case "SHIFTY_EYES":
        return (
          <g id="eyes">
            <rect x="72" y="90" width="28" height="18" rx="9" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
            <rect x="120" y="90" width="28" height="18" rx="9" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
            <g className="anim-kub-shifty">
              <circle cx="86" cy="99" r="5.5" fill="#38BDF8" />
              <circle cx="134" cy="99" r="5.5" fill="#38BDF8" />
            </g>
          </g>
        );

      case "FAKE_WHISTLE":
        return (
          <g id="eyes">
            <path d="M 76 102 Q 86 90 96 102" fill="none" stroke="#F472B6" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M 124 102 Q 134 90 144 102" fill="none" stroke="#F472B6" strokeWidth="4.2" strokeLinecap="round" />
          </g>
        );

      case "HIDE_BEHIND_BACK":
        return (
          <g id="eyes">
            <rect x="74" y="93" width="24" height="13" rx="6" fill="#38BDF8" />
            <rect x="122" y="93" width="24" height="13" rx="6" fill="#38BDF8" />
            <circle cx="91" cy="99" r="4" fill="#0F172A" />
            <circle cx="139" cy="99" r="4" fill="#0F172A" />
          </g>
        );

      case "CHUG_DRINK_SHAKE":
        return (
          <g id="eyes">
            <path d="M 76 93 L 94 99 L 76 105" fill="none" stroke="#FDE047" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 144 93 L 126 99 L 144 105" fill="none" stroke="#FDE047" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case "POINT_BLAME":
        return (
          <g id="eyes">
            <path d="M 74 93 L 98 100 L 76 106 Z" fill="#FACC15" />
            <path d="M 146 93 L 122 100 L 144 106 Z" fill="#FACC15" />
          </g>
        );

      case "FAKE_SLEEP_PEEK":
        return (
          <g id="eyes">
            {/* Left LED asleep line, right LED peeking eye */}
            <line x1="74" y1="101" x2="96" y2="101" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
            <ellipse cx="134" cy="100" rx="11" ry="7" fill="#38BDF8" />
            <circle cx="134" cy="100" r="3.8" fill="#0F172A" />
          </g>
        );

      case "OVERACT_SHOCK":
        return (
          <g id="eyes">
            <circle cx="86" cy="98" r="13" fill="#FFFFFF" stroke="#F472B6" strokeWidth="3.5" />
            <circle cx="134" cy="98" r="13" fill="#FFFFFF" stroke="#F472B6" strokeWidth="3.5" />
            <circle cx="86" cy="98" r="3.5" fill="#0F172A" />
            <circle cx="134" cy="98" r="3.5" fill="#0F172A" />
          </g>
        );

      case "SMUG_TEASE":
        return (
          <g id="eyes">
            <path d="M 74 98 L 98 98 Q 95 107 86 107 Q 77 107 74 98 Z" fill="#F472B6" />
            <path d="M 122 98 L 146 98 Q 143 107 134 107 Q 125 107 122 98 Z" fill="#F472B6" />
            <circle cx="88" cy="101" r="3" fill="#FFFFFF" />
            <circle cx="136" cy="101" r="3" fill="#FFFFFF" />
          </g>
        );

      case "SYSTEM_GLITCH":
        return (
          <g id="eyes">
            <g className="anim-kub-spiral" style={{ transformOrigin: "86px 99px" }}>
              <path d="M 86 99 m -9 0 a 9 9 0 1 1 18 0 a 5.5 5.5 0 1 1 -11 0 a 2.5 2.5 0 1 1 5 0" fill="none" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
            </g>
            <g className="anim-kub-spiral" style={{ transformOrigin: "134px 99px" }}>
              <path d="M 134 99 m -9 0 a 9 9 0 1 1 18 0 a 5.5 5.5 0 1 1 -11 0 a 2.5 2.5 0 1 1 5 0" fill="none" stroke="#F472B6" strokeWidth="3.2" strokeLinecap="round" />
            </g>
          </g>
        );

      case "PUPPY_PLEAD":
        return (
          <g id="eyes">
            <circle cx="86" cy="99" r="12.5" fill="#7DD3FC" />
            <circle cx="134" cy="99" r="12.5" fill="#7DD3FC" />
            <circle cx="82" cy="94" r="4.5" fill="#FFFFFF" />
            <circle cx="91" cy="103" r="2.4" fill="#FFFFFF" />
            <circle cx="130" cy="94" r="4.5" fill="#FFFFFF" />
            <circle cx="139" cy="103" r="2.4" fill="#FFFFFF" />
          </g>
        );

      case "PANIC_TABLE_SLAM":
        return (
          <g id="eyes">
            {/* Glowing red LED angry visor eyes */}
            <path d="M 72 92 L 98 100 L 96 108 L 74 104 Z" fill="#EF4444" />
            <path d="M 148 92 L 122 100 L 124 108 L 146 104 Z" fill="#EF4444" />
          </g>
        );
    }
  };

  const renderDigitalEyebrows = () => {
    switch (action) {
      case "POINT_BLAME":
      case "PANIC_TABLE_SLAM":
        return (
          <g id="eyebrows">
            <line x1="72" y1="84" x2="98" y2="91" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
            <line x1="148" y1="84" x2="122" y2="91" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case "SMUG_TEASE":
        return (
          <g id="eyebrows">
            <line x1="74" y1="88" x2="96" y2="89" stroke="#F9A8D4" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 122 87 Q 134 78 148 84" fill="none" stroke="#F9A8D4" strokeWidth="3.8" strokeLinecap="round" />
          </g>
        );
      case "SWEAT_WATERFALL":
      case "PUPPY_PLEAD":
        return (
          <g id="eyebrows">
            <line x1="74" y1="86" x2="94" y2="81" stroke="#7DD3FC" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="146" y1="86" x2="126" y2="81" stroke="#7DD3FC" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case "OVERACT_SHOCK":
        return (
          <g id="eyebrows">
            <path d="M 74 82 Q 86 76 96 82" fill="none" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 124 82 Q 134 76 146 82" fill="none" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      default:
        return (
          <g id="eyebrows">
            <line x1="76" y1="84" x2="94" y2="84" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
            <line x1="126" y1="84" x2="144" y2="84" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          </g>
        );
    }
  };

  const renderDigitalMouth = () => {
    if (isTalking) {
      return (
        <g id="mouth">
          {/* Animated digital equalizer speaking mouth */}
          <g className="anim-kub-talk">
            <rect x="94" y="116" width="32" height="12" rx="6" fill="#38BDF8" />
            <rect x="100" y="119" width="20" height="6" rx="3" fill="#E0F2FE" />
          </g>
        </g>
      );
    }

    switch (action) {
      case "FAKE_WHISTLE":
        return (
          <g id="mouth">
            <circle cx="114" cy="121" r="5" fill="none" stroke="#F472B6" strokeWidth="3.5" />
          </g>
        );
      case "OVERACT_SHOCK":
        return (
          <g id="mouth">
            <ellipse cx="110" cy="122" rx="11" ry="10" fill="none" stroke="#F472B6" strokeWidth="3.8" />
          </g>
        );
      case "SMUG_TEASE":
        return (
          <g id="mouth">
            <path d="M 96 121 Q 112 128 126 116" fill="none" stroke="#F472B6" strokeWidth="3.8" strokeLinecap="round" />
          </g>
        );
      case "SYSTEM_GLITCH":
        return (
          <g id="mouth">
            <path d="M 90 123 L 98 116 L 106 125 L 114 116 L 122 125 L 130 118" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case "PANIC_TABLE_SLAM":
      case "POINT_BLAME":
        return (
          <g id="mouth">
            <rect x="92" y="115" width="36" height="13" rx="4" fill="#EF4444" />
            <line x1="96" y1="121.5" x2="124" y2="121.5" stroke="#FEF08A" strokeWidth="2.5" strokeDasharray="4 3" />
          </g>
        );
      case "PUPPY_PLEAD":
        return (
          <g id="mouth">
            <path d="M 100 124 Q 110 116 120 124" fill="none" stroke="#7DD3FC" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case "FAKE_SLEEP_PEEK":
        return (
          <g id="mouth">
            <ellipse cx="110" cy="122" rx="6" ry="4" fill="none" stroke="#94A3B8" strokeWidth="3" />
          </g>
        );
      default:
        return (
          <g id="mouth">
            <path d="M 96 121 Q 103 116 110 121 Q 117 126 124 121" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
    }
  };

  const renderArmsAndProps = () => {
    switch (action) {
      case "HIDE_BEHIND_BACK":
        return (
          <>
            <g id="arms">
              <path d="M 60 162 Q 44 176 58 192" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 60 162 Q 44 176 58 192" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
              <path d="M 160 162 Q 176 176 162 192" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 160 162 Q 176 176 162 192" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
            </g>
            <g id="props" />
          </>
        );

      case "CHUG_DRINK_SHAKE":
        return (
          <>
            <g id="arms">
              <path d="M 62 162 Q 56 144 88 144" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 62 162 Q 56 144 88 144" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
              <path d="M 158 162 Q 164 144 132 144" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 158 162 Q 164 144 132 144" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
            </g>
            <g id="props">
              {/* Motor Oil Energy Can chugging! */}
              <rect x="94" y="138" width="32" height="40" rx="6" fill="#FACC15" stroke="#0F172A" strokeWidth="3.2" />
              <rect x="94" y="150" width="32" height="14" fill="#0F172A" />
              <text x="110" y="161" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#FACC15">
                OIL
              </text>
              <line x1="110" y1="124" x2="110" y2="138" stroke="#F472B6" strokeWidth="4" strokeLinecap="round" />
              <circle cx="92" cy="156" r="8" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3" />
              <circle cx="128" cy="156" r="8" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3" />
            </g>
          </>
        );

      case "POINT_BLAME":
        return (
          <>
            <g id="arms">
              <path d="M 62 162 Q 48 180 58 194" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 62 162 Q 48 180 58 194" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
              {/* Extendable robo-arm jabbing */}
              <g className="anim-kub-point">
                <path d="M 156 160 L 194 148" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
                <path d="M 156 160 L 194 148" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
                <circle cx="196" cy="147" r="8" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3" />
                <line x1="201" y1="146" x2="213" y2="143" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="201" y1="146" x2="212" y2="143" stroke="#F9A8D4" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </g>
            <g id="props" />
          </>
        );

      case "OVERACT_SHOCK":
        return (
          <>
            <g id="arms">
              <path d="M 62 162 Q 38 144 58 118" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 62 162 Q 38 144 58 118" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
              <path d="M 158 162 Q 182 144 162 118" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 158 162 Q 182 144 162 118" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
              <circle cx="58" cy="116" r="9" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3" />
              <circle cx="162" cy="116" r="9" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3" />
            </g>
            <g id="props" />
          </>
        );

      case "SMUG_TEASE":
        return (
          <>
            <g id="arms">
              <path d="M 62 164 Q 94 182 136 174" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 62 164 Q 94 182 136 174" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
              <path d="M 158 164 Q 126 182 84 176" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 158 164 Q 126 182 84 176" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
            </g>
            <g id="props" />
          </>
        );

      case "PUPPY_PLEAD":
        return (
          <>
            <g id="arms">
              <path d="M 66 164 Q 76 182 102 176" fill="none" stroke="#0F172A" strokeWidth="13" strokeLinecap="round" />
              <path d="M 66 164 Q 76 182 102 176" fill="none" stroke="#7DD3FC" strokeWidth="7.5" strokeLinecap="round" />
              <path d="M 154 164 Q 144 182 118 176" fill="none" stroke="#0F172A" strokeWidth="13" strokeLinecap="round" />
              <path d="M 154 164 Q 144 182 118 176" fill="none" stroke="#7DD3FC" strokeWidth="7.5" strokeLinecap="round" />
              <circle cx="105" cy="175" r="8" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3" />
              <circle cx="115" cy="175" r="8" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3" />
            </g>
            <g id="props" />
          </>
        );

      case "PANIC_TABLE_SLAM":
        return (
          <>
            <g id="arms">
              <path d="M 62 160 L 48 202" fill="none" stroke="#0F172A" strokeWidth="15" strokeLinecap="round" />
              <path d="M 62 160 L 48 202" fill="none" stroke="#7DD3FC" strokeWidth="9" strokeLinecap="round" />
              <path d="M 158 160 L 172 202" fill="none" stroke="#0F172A" strokeWidth="15" strokeLinecap="round" />
              <path d="M 158 160 L 172 202" fill="none" stroke="#7DD3FC" strokeWidth="9" strokeLinecap="round" />
              <rect x="36" y="196" width="24" height="16" rx="7" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3.2" />
              <rect x="160" y="196" width="24" height="16" rx="7" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3.2" />
            </g>
            <g id="props" />
          </>
        );

      default:
        return (
          <>
            <g id="arms">
              <path d="M 60 164 Q 44 178 56 194" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 60 164 Q 44 178 56 194" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
              <circle cx="56" cy="196" r="8" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3" />
              <path d="M 160 164 Q 174 176 168 188" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 160 164 Q 174 176 168 188" fill="none" stroke="#7DD3FC" strokeWidth="8" strokeLinecap="round" />
            </g>
            <g id="props">
              {/* Cute feather duster / oil can prop */}
              <rect x="164" y="170" width="24" height="30" rx="5" fill="#FACC15" stroke="#0F172A" strokeWidth="3" />
              <rect x="164" y="180" width="24" height="11" fill="#0F172A" />
              <text x="176" y="189" textAnchor="middle" fontSize="8" fontWeight="900" fill="#FACC15">
                OIL
              </text>
              <circle cx="164" cy="186" r="7.5" fill="#F9A8D4" stroke="#0F172A" strokeWidth="3" />
            </g>
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 220 240"
      className={className}
      role="img"
      aria-label={`ป้าบอท V.2 ท่าทาง ${action}`}
    >
      <ellipse cx="110" cy="226" rx="60" ry="10" fill="#0F172A" opacity="0.14" />

      <g className={wrapClass} style={{ transformOrigin: "110px 145px" }}>
        <g id="body">
          {/* Heart Antenna on Top */}
          <line x1="110" y1="54" x2="110" y2="34" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
          <path
            d="M 110 37 C 110 37 96 27 96 19 C 96 14 101 11 105 14 C 108 16 110 19 110 19 C 110 19 112 16 115 14 C 119 11 124 14 124 19 C 124 27 110 37 110 37 Z"
            fill={antennaColor}
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Cute Bottom Wheel Base */}
          <rect x="92" y="208" width="36" height="14" rx="7" fill="#334155" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="102" cy="215" r="3" fill="#94A3B8" />
          <circle cx="118" cy="215" r="3" fill="#94A3B8" />

          {/* Spherical Pastel Pink & Sky-Blue Robot Body */}
          <path
            d="M 62 152 Q 60 212 110 214 Q 160 212 158 152 Z"
            fill="#BAE6FD"
            stroke="#0F172A"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* White Maid Frill Apron */}
          <path
            d="M 76 154 L 144 154 L 148 198 Q 134 206 126 198 Q 118 206 110 198 Q 102 206 94 198 Q 86 206 72 198 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* V.2 Chest Badge */}
          <rect x="93" y="165" width="34" height="16" rx="6" fill="#F9A8D4" stroke="#0F172A" strokeWidth="2.5" />
          <text x="110" y="177" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0F172A">
            V.2
          </text>

          {/* Round Pastel Pink Head Shell */}
          <rect x="48" y="52" width="124" height="102" rx="46" fill="#FBCFE8" stroke="#0F172A" strokeWidth="4" />

          {/* Side Ear Pods */}
          <rect x="38" y="88" width="12" height="30" rx="6" fill="#7DD3FC" stroke="#0F172A" strokeWidth="3.5" />
          <rect x="170" y="88" width="12" height="30" rx="6" fill="#7DD3FC" stroke="#0F172A" strokeWidth="3.5" />

          {/* Maid Headband Frill & Bow */}
          <path
            d="M 68 56 Q 82 44 96 54 Q 110 42 124 54 Q 138 44 152 56"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Pink Ribbon Bow on Top-Right */}
          <g transform="translate(148, 56) rotate(18)">
            <ellipse cx="-10" cy="0" rx="10" ry="7" fill="#F472B6" stroke="#0F172A" strokeWidth="2.8" />
            <ellipse cx="10" cy="0" rx="10" ry="7" fill="#F472B6" stroke="#0F172A" strokeWidth="2.8" />
            <circle cx="0" cy="0" r="5" fill="#FDE047" stroke="#0F172A" strokeWidth="2.5" />
          </g>

          {/* Dark-Navy Digital Face Visor Screen */}
          <rect x="62" y="70" width="96" height="68" rx="26" fill="#0F172A" stroke="#334155" strokeWidth="3" />
          {/* Subtle LED Screen Glare */}
          <path d="M 74 79 Q 84 74 96 76" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.25" />

          {/* Digital Pink Cheeks */}
          <ellipse cx="75" cy="116" rx="6" ry="3.5" fill="#F472B6" opacity="0.7" />
          <ellipse cx="145" cy="116" rx="6" ry="3.5" fill="#F472B6" opacity="0.7" />
        </g>

        {renderDigitalEyebrows()}
        {renderDigitalEyes()}
        {renderDigitalMouth()}
        {renderArmsAndProps()}
      </g>

      <ActionFXOverlaySVG action={action} />

      {endState === "caught" && (
        <g id="end-overlay">
          <rect x="30" y="182" width="160" height="32" rx="8" fill="#EF4444" stroke="#0F172A" strokeWidth="3.5" transform="rotate(-5 110 198)" />
          <text x="110" y="204" textAnchor="middle" fontSize="16" fontWeight="900" fill="#FFFFFF" transform="rotate(-5 110 198)">
            BUSTED! โดนรวบ!
          </text>
        </g>
      )}
      {endState === "smug_win" && (
        <g id="end-overlay">
          <rect x="68" y="89" width="36" height="18" rx="4" fill="#FACC15" stroke="#0F172A" strokeWidth="3" />
          <rect x="116" y="89" width="36" height="18" rx="4" fill="#FACC15" stroke="#0F172A" strokeWidth="3" />
          <line x1="104" y1="97" x2="116" y2="97" stroke="#0F172A" strokeWidth="4" />
        </g>
      )}
    </svg>
  );
}
