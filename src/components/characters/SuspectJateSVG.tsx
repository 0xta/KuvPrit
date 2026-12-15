"use client";

import React from "react";
import { ActionFXOverlaySVG, getActionWrapperClass } from "./ActionFXOverlaySVG";
import type { SuspectSVGProps } from "./SuspectPeteSVG";

/**
 * พี่เจต (Jate — ซีเนียร์ขอบตาดำ จอมปั่นหน้าตาย)
 * Mint/navy hoodie, chunky headphones around neck, sleepy eyes with dark under-eye circles, dark coffee mug.
 */
export function SuspectJateSVG({
  action,
  isTalking = false,
  endState = null,
  className = "w-full h-full",
}: SuspectSVGProps) {
  const wrapClass = getActionWrapperClass(action);

  const renderEyes = () => {
    switch (action) {
      case "SWEAT_WATERFALL":
        return (
          <g id="eyes">
            {/* Cute dark under-eye circles */}
            <path d="M 73 111 Q 84 116 95 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 125 111 Q 136 116 147 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <ellipse cx="84" cy="101" rx="12" ry="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <ellipse cx="136" cy="101" rx="12" ry="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="84" cy="102" r="4" fill="#0F172A" />
            <circle cx="136" cy="102" r="4" fill="#0F172A" />
          </g>
        );

      case "SHIFTY_EYES":
        return (
          <g id="eyes">
            <path d="M 73 111 Q 84 116 95 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 125 111 Q 136 116 147 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 71 98 L 97 98 Q 95 110 84 110 Q 73 110 71 98 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <path d="M 123 98 L 149 98 Q 147 110 136 110 Q 125 110 123 98 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <g className="anim-kub-shifty">
              <circle cx="84" cy="103" r="4.5" fill="#0F172A" />
              <circle cx="136" cy="103" r="4.5" fill="#0F172A" />
            </g>
          </g>
        );

      case "FAKE_WHISTLE":
        return (
          <g id="eyes">
            <path d="M 73 111 Q 84 116 95 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
            <path d="M 125 111 Q 136 116 147 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
            <ellipse cx="84" cy="100" rx="12" ry="9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <ellipse cx="136" cy="100" rx="12" ry="9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <circle cx="89" cy="95" r="4.5" fill="#0F172A" />
            <circle cx="141" cy="95" r="4.5" fill="#0F172A" />
          </g>
        );

      case "HIDE_BEHIND_BACK":
        return (
          <g id="eyes">
            <path d="M 73 111 Q 84 116 95 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 125 111 Q 136 116 147 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 71 97 L 97 97 Q 95 109 84 109 Q 73 109 71 97 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <path d="M 123 97 L 149 97 Q 147 109 136 109 Q 125 109 123 97 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <circle cx="89" cy="102" r="4.5" fill="#0F172A" />
            <circle cx="141" cy="102" r="4.5" fill="#0F172A" />
          </g>
        );

      case "CHUG_DRINK_SHAKE":
        return (
          <g id="eyes">
            <path d="M 73 96 L 91 102 L 73 108" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 147 96 L 129 102 L 147 108" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case "POINT_BLAME":
        return (
          <g id="eyes">
            <path d="M 73 111 Q 84 116 95 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 125 111 Q 136 116 147 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 71 97 L 97 99 Q 94 109 84 109 Q 73 109 71 97 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <path d="M 123 99 L 149 97 Q 147 109 136 109 Q 126 109 123 99 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <circle cx="89" cy="103" r="4.5" fill="#0F172A" />
            <circle cx="141" cy="103" r="4.5" fill="#0F172A" />
          </g>
        );

      case "FAKE_SLEEP_PEEK":
        return (
          <g id="eyes">
            {/* Jate's signature move: left eye closed snoozing, right eye slyly peeking */}
            <path d="M 73 111 Q 84 116 95 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.75" />
            <path d="M 125 111 Q 136 116 147 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.75" />
            <path d="M 72 103 Q 84 112 96 103" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 101 Q 136 93 148 101 Q 136 109 124 101 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <circle cx="136" cy="101" r="4.5" fill="#0F172A" />
            <circle cx="137.5" cy="99.5" r="1.4" fill="#FFFFFF" />
          </g>
        );

      case "OVERACT_SHOCK":
        return (
          <g id="eyes">
            <ellipse cx="84" cy="99" rx="15" ry="17" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
            <ellipse cx="136" cy="99" rx="15" ry="17" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
            <circle cx="84" cy="99" r="3.5" fill="#0F172A" />
            <circle cx="136" cy="99" r="3.5" fill="#0F172A" />
          </g>
        );

      case "SMUG_TEASE":
        return (
          <g id="eyes">
            <path d="M 73 111 Q 84 116 95 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 125 111 Q 136 116 147 111" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <path d="M 70 98 L 98 99 Q 94 109 84 109 Q 74 109 70 98 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <path d="M 122 99 L 150 98 Q 146 109 136 109 Q 126 109 122 99 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <circle cx="86" cy="102" r="4.2" fill="#0F172A" />
            <circle cx="138" cy="102" r="4.2" fill="#0F172A" />
          </g>
        );

      case "SYSTEM_GLITCH":
        return (
          <g id="eyes">
            <circle cx="84" cy="100" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="136" cy="100" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <g className="anim-kub-spiral" style={{ transformOrigin: "84px 100px" }}>
              <path d="M 84 100 m -8 0 a 8 8 0 1 1 16 0 a 5 5 0 1 1 -10 0 a 2.5 2.5 0 1 1 5 0" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
            </g>
            <g className="anim-kub-spiral" style={{ transformOrigin: "136px 100px" }}>
              <path d="M 136 100 m -8 0 a 8 8 0 1 1 16 0 a 5 5 0 1 1 -10 0 a 2.5 2.5 0 1 1 5 0" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
            </g>
          </g>
        );

      case "PUPPY_PLEAD":
        return (
          <g id="eyes">
            <circle cx="84" cy="100" r="14.5" fill="#0F172A" />
            <circle cx="136" cy="100" r="14.5" fill="#0F172A" />
            <circle cx="79" cy="95" r="4.8" fill="#FFFFFF" />
            <circle cx="89" cy="104" r="2.6" fill="#FFFFFF" />
            <circle cx="82" cy="106" r="1.8" fill="#BAE6FD" />
            <circle cx="131" cy="95" r="4.8" fill="#FFFFFF" />
            <circle cx="141" cy="104" r="2.6" fill="#FFFFFF" />
            <circle cx="134" cy="106" r="1.8" fill="#BAE6FD" />
          </g>
        );

      case "PANIC_TABLE_SLAM":
        return (
          <g id="eyes">
            <path d="M 70 95 L 96 101 L 94 110 Q 82 112 72 106 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <path d="M 150 95 L 124 101 L 126 110 Q 138 112 148 106 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <circle cx="85" cy="103" r="4" fill="#0F172A" />
            <circle cx="135" cy="103" r="4" fill="#0F172A" />
          </g>
        );
    }
  };

  const renderEyebrows = () => {
    switch (action) {
      case "SMUG_TEASE":
        return (
          <g id="eyebrows">
            <path d="M 72 88 L 96 90" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 124 85 Q 137 73 150 83" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      case "PANIC_TABLE_SLAM":
      case "POINT_BLAME":
        return (
          <g id="eyebrows">
            <path d="M 70 81 L 96 91" fill="none" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
            <path d="M 150 81 L 124 91" fill="none" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case "OVERACT_SHOCK":
        return (
          <g id="eyebrows">
            <path d="M 70 72 Q 84 64 96 72" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 124 72 Q 136 64 150 72" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      case "SWEAT_WATERFALL":
      case "PUPPY_PLEAD":
        return (
          <g id="eyebrows">
            <path d="M 70 86 Q 82 80 94 78" fill="none" stroke="#1E293B" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M 150 86 Q 138 80 126 78" fill="none" stroke="#1E293B" strokeWidth="4.2" strokeLinecap="round" />
          </g>
        );
      default:
        return (
          <g id="eyebrows">
            <path d="M 72 86 L 95 86" fill="none" stroke="#1E293B" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M 125 86 L 148 86" fill="none" stroke="#1E293B" strokeWidth="4.2" strokeLinecap="round" />
          </g>
        );
    }
  };

  const renderMouth = () => {
    if (isTalking) {
      return (
        <g id="mouth">
          <ellipse
            cx="110"
            cy="126"
            rx="10"
            ry="8"
            fill="#9F1239"
            stroke="#0F172A"
            strokeWidth="3.2"
            className="anim-kub-talk"
          />
        </g>
      );
    }

    switch (action) {
      case "SMUG_TEASE":
        return (
          <g id="mouth">
            <path d="M 96 127 Q 112 133 127 120" fill="none" stroke="#0F172A" strokeWidth="3.8" strokeLinecap="round" />
          </g>
        );
      case "FAKE_WHISTLE":
        return (
          <g id="mouth">
            <circle cx="115" cy="126" r="5" fill="#FB7185" stroke="#0F172A" strokeWidth="3.2" />
          </g>
        );
      case "FAKE_SLEEP_PEEK":
        return (
          <g id="mouth">
            <ellipse cx="110" cy="128" rx="6" ry="4.5" fill="#FB7185" stroke="#0F172A" strokeWidth="3" />
          </g>
        );
      case "OVERACT_SHOCK":
        return (
          <g id="mouth">
            <ellipse cx="110" cy="130" rx="12" ry="16" fill="#9F1239" stroke="#0F172A" strokeWidth="3.6" />
          </g>
        );
      case "PANIC_TABLE_SLAM":
      case "POINT_BLAME":
        return (
          <g id="mouth">
            <path d="M 94 122 Q 110 119 126 122 Q 124 138 110 138 Q 96 138 94 122 Z" fill="#9F1239" stroke="#0F172A" strokeWidth="3.4" />
            <line x1="99" y1="125" x2="121" y2="125" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case "SYSTEM_GLITCH":
        return (
          <g id="mouth">
            <path d="M 94 128 L 101 122 L 107 130 L 113 122 L 119 130 L 126 124" fill="none" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case "PUPPY_PLEAD":
        return (
          <g id="mouth">
            <path d="M 100 130 Q 110 123 120 130" fill="none" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" />
          </g>
        );
      case "CHUG_DRINK_SHAKE":
        return (
          <g id="mouth">
            <circle cx="110" cy="126" r="5" fill="#9F1239" stroke="#0F172A" strokeWidth="3" />
          </g>
        );
      default:
        return (
          <g id="mouth">
            <path d="M 97 127 Q 104 123 110 127 Q 116 131 123 127" fill="none" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" />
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
              {/* Hands tucked behind hoodie */}
              <path d="M 64 166 Q 50 184 64 202" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 64 166 Q 50 184 64 202" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
              <path d="M 156 166 Q 170 184 156 202" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 156 166 Q 170 184 156 202" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
            </g>
            <g id="props" />
          </>
        );

      case "CHUG_DRINK_SHAKE":
        return (
          <>
            <g id="arms">
              <path d="M 66 168 Q 56 150 88 150" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 66 168 Q 56 150 88 150" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
              <path d="M 154 168 Q 164 150 132 150" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 154 168 Q 164 150 132 150" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
            </g>
            <g id="props">
              {/* Dark Navy Tech Mug tilted up chugging */}
              <rect x="92" y="136" width="36" height="36" rx="6" fill="#1E293B" stroke="#0F172A" strokeWidth="3.2" />
              <path d="M 128 144 Q 140 144 140 154 Q 140 164 128 164" fill="none" stroke="#0F172A" strokeWidth="4" />
              <text x="110" y="159" textAnchor="middle" fontSize="11" fontWeight="800" fill="#34D399">
                {"</>"}
              </text>
              <circle cx="92" cy="156" r="8" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3" />
              <circle cx="128" cy="156" r="8" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3" />
            </g>
          </>
        );

      case "POINT_BLAME":
        return (
          <>
            <g id="arms">
              <path d="M 66 168 Q 52 184 62 200" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 66 168 Q 52 184 62 200" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
              <g className="anim-kub-point">
                <path d="M 152 166 L 190 154" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
                <path d="M 152 166 L 190 154" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
                <circle cx="194" cy="152" r="8.5" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3" />
                <line x1="198" y1="151" x2="211" y2="148" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="198" y1="151" x2="210" y2="148" stroke="#F9D8B8" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </g>
            <g id="props" />
          </>
        );

      case "OVERACT_SHOCK":
        return (
          <>
            <g id="arms">
              <path d="M 66 168 Q 42 148 64 122" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 66 168 Q 42 148 64 122" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
              <path d="M 154 168 Q 178 148 156 122" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 154 168 Q 178 148 156 122" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
              <ellipse cx="64" cy="118" rx="9" ry="11" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3" />
              <ellipse cx="156" cy="118" rx="9" ry="11" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3" />
            </g>
            <g id="props" />
          </>
        );

      case "SMUG_TEASE":
        return (
          <>
            <g id="arms">
              <path d="M 64 170 Q 92 186 136 178" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 64 170 Q 92 186 136 178" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
              <path d="M 156 170 Q 128 186 84 180" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 156 170 Q 128 186 84 180" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
            </g>
            <g id="props" />
          </>
        );

      case "PUPPY_PLEAD":
        return (
          <>
            <g id="arms">
              <path d="M 68 170 Q 76 186 102 180" fill="none" stroke="#0F172A" strokeWidth="15" strokeLinecap="round" />
              <path d="M 68 170 Q 76 186 102 180" fill="none" stroke="#34D399" strokeWidth="9" strokeLinecap="round" />
              <path d="M 152 170 Q 144 186 118 180" fill="none" stroke="#0F172A" strokeWidth="15" strokeLinecap="round" />
              <path d="M 152 170 Q 144 186 118 180" fill="none" stroke="#34D399" strokeWidth="9" strokeLinecap="round" />
              <ellipse cx="105" cy="178" rx="8" ry="10" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3" transform="rotate(-10 105 178)" />
              <ellipse cx="115" cy="178" rx="8" ry="10" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3" transform="rotate(10 115 178)" />
            </g>
            <g id="props" />
          </>
        );

      case "PANIC_TABLE_SLAM":
        return (
          <>
            <g id="arms">
              <path d="M 64 166 L 50 204" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 64 166 L 50 204" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
              <path d="M 156 166 L 170 204" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 156 166 L 170 204" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
              <rect x="36" y="198" width="24" height="16" rx="7" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3.2" />
              <rect x="160" y="198" width="24" height="16" rx="7" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3.2" />
            </g>
            <g id="props" />
          </>
        );

      default:
        return (
          <>
            <g id="arms">
              {/* Left hand casually in hoodie pocket */}
              <path d="M 64 168 Q 52 186 78 198" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 64 168 Q 52 186 78 198" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
              <path d="M 154 168 Q 168 182 162 194" fill="none" stroke="#0F172A" strokeWidth="16" strokeLinecap="round" />
              <path d="M 154 168 Q 168 182 162 194" fill="none" stroke="#34D399" strokeWidth="10" strokeLinecap="round" />
            </g>
            <g id="props">
              {/* Signature dark code mug */}
              <rect x="158" y="176" width="28" height="28" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
              <path d="M 186 182 Q 195 182 195 190 Q 195 198 186 198" fill="none" stroke="#0F172A" strokeWidth="3.5" />
              <text x="172" y="194" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#34D399">
                {"</>"}
              </text>
              <circle cx="159" cy="192" r="8" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3" />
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
      aria-label={`พี่เจต ท่าทาง ${action}`}
    >
      <ellipse cx="110" cy="226" rx="66" ry="10" fill="#0F172A" opacity="0.14" />

      <g className={wrapClass} style={{ transformOrigin: "110px 150px" }}>
        <g id="body">
          {/* Hoodie Hood Behind Neck */}
          <path
            d="M 58 152 Q 110 132 162 152 L 156 172 L 64 172 Z"
            fill="#1E3A5F"
            stroke="#0F172A"
            strokeWidth="4"
            strokeLinejoin="round"
          />

          {/* Cozy Mint Hoodie Body */}
          <path
            d="M 60 164 Q 64 148 110 148 Q 156 148 160 164 L 166 218 Q 110 225 54 218 Z"
            fill="#34D399"
            stroke="#0F172A"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Kangaroo pocket + drawstrings */}
          <path d="M 80 192 L 140 192 L 145 214 L 75 214 Z" fill="#10B981" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          <line x1="98" y1="158" x2="96" y2="180" stroke="#FEF6E4" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="122" y1="158" x2="124" y2="180" stroke="#FEF6E4" strokeWidth="3.2" strokeLinecap="round" />

          {/* Chunky Navy Headphones around Neck */}
          <path d="M 74 150 Q 110 166 146 150" fill="none" stroke="#0F172A" strokeWidth="6.5" strokeLinecap="round" />
          <rect x="64" y="140" width="18" height="24" rx="7" fill="#1E293B" stroke="#0F172A" strokeWidth="3.2" />
          <rect x="138" y="140" width="18" height="24" rx="7" fill="#1E293B" stroke="#0F172A" strokeWidth="3.2" />
          <rect x="69" y="146" width="5" height="12" rx="2" fill="#38BDF8" />
          <rect x="146" y="146" width="5" height="12" rx="2" fill="#38BDF8" />

          {/* Ears */}
          <circle cx="52" cy="104" r="10" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="168" cy="104" r="10" fill="#F9D8B8" stroke="#0F172A" strokeWidth="3.5" />

          {/* Chibi Head */}
          <rect x="54" y="48" width="112" height="98" rx="44" fill="#F9D8B8" stroke="#0F172A" strokeWidth="4" />

          {/* Soft Blush when angry/pleading */}
          {(action === "PANIC_TABLE_SLAM" || action === "PUPPY_PLEAD") && (
            <>
              <ellipse cx="70" cy="118" rx="9" ry="5.5" fill="#FB7185" opacity="0.8" />
              <ellipse cx="150" cy="118" rx="9" ry="5.5" fill="#FB7185" opacity="0.8" />
            </>
          )}

          {/* Messy Senior Navy Hair */}
          <path
            d="M 50 96 Q 46 48 84 36 Q 112 28 142 38 Q 174 50 170 96 Q 158 76 144 82 L 136 66 L 118 84 L 106 66 L 88 84 L 74 70 Q 62 78 50 96 Z"
            fill="#1E293B"
            stroke="#0F172A"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Stray sleepy cowlick */}
          <path d="M 108 34 Q 118 16 130 28" fill="none" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
        </g>

        {renderEyebrows()}
        {renderEyes()}
        {renderMouth()}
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
          <rect x="66" y="90" width="38" height="18" rx="4" fill="#0F172A" />
          <rect x="116" y="90" width="38" height="18" rx="4" fill="#0F172A" />
          <line x1="104" y1="97" x2="116" y2="97" stroke="#0F172A" strokeWidth="4" />
          <line x1="72" y1="95" x2="82" y2="95" stroke="#34D399" strokeWidth="2.5" />
          <line x1="122" y1="95" x2="132" y2="95" stroke="#34D399" strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}
