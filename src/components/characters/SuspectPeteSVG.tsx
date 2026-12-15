"use client";

import React from "react";
import type { CharacterAction } from "./characterActions";
import { ActionFXOverlaySVG, getActionWrapperClass } from "./ActionFXOverlaySVG";

export interface SuspectSVGProps {
  action: CharacterAction;
  isTalking?: boolean;
  endState?: "caught" | "smug_win" | null;
  className?: string;
}

/**
 * น้องพีท (Pete — อินเทิร์นขี้ลน เก็บทรงไม่อยู่เบอร์หนึ่ง)
 * Spiky brown hair, crooked lanyard ID badge, white shirt + sky tie, iced coffee prop.
 */
export function SuspectPeteSVG({
  action,
  isTalking = false,
  endState = null,
  className = "w-full h-full",
}: SuspectSVGProps) {
  const wrapClass = getActionWrapperClass(action);
  const blushOpacity =
    action === "PANIC_TABLE_SLAM" || action === "PUPPY_PLEAD" || action === "OVERACT_SHOCK"
      ? 0.95
      : 0.65;

  const renderEyes = () => {
    switch (action) {
      case "SWEAT_WATERFALL":
        return (
          <g id="eyes">
            <circle cx="84" cy="100" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="136" cy="100" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="84" cy="101" r="4.5" fill="#0F172A" />
            <circle cx="136" cy="101" r="4.5" fill="#0F172A" />
            <circle cx="86" cy="99" r="1.5" fill="#FFFFFF" />
            <circle cx="138" cy="99" r="1.5" fill="#FFFFFF" />
          </g>
        );

      case "SHIFTY_EYES":
        return (
          <g id="eyes">
            <ellipse cx="84" cy="100" rx="13" ry="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <ellipse cx="136" cy="100" rx="13" ry="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <g className="anim-kub-shifty">
              <circle cx="84" cy="100" r="5.5" fill="#0F172A" />
              <circle cx="136" cy="100" r="5.5" fill="#0F172A" />
              <circle cx="86" cy="98" r="2" fill="#FFFFFF" />
              <circle cx="138" cy="98" r="2" fill="#FFFFFF" />
            </g>
          </g>
        );

      case "FAKE_WHISTLE":
        return (
          <g id="eyes">
            <circle cx="84" cy="100" r="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="136" cy="100" r="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            {/* Looking innocently up at ceiling */}
            <circle cx="88" cy="93" r="5" fill="#0F172A" />
            <circle cx="140" cy="93" r="5" fill="#0F172A" />
            <circle cx="90" cy="91" r="1.8" fill="#FFFFFF" />
            <circle cx="142" cy="91" r="1.8" fill="#FFFFFF" />
          </g>
        );

      case "HIDE_BEHIND_BACK":
        return (
          <g id="eyes">
            <ellipse cx="84" cy="100" rx="12" ry="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <ellipse cx="136" cy="100" rx="12" ry="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="90" cy="100" r="5" fill="#0F172A" />
            <circle cx="142" cy="100" r="5" fill="#0F172A" />
            <circle cx="91.5" cy="98" r="1.8" fill="#FFFFFF" />
            <circle cx="143.5" cy="98" r="1.8" fill="#FFFFFF" />
          </g>
        );

      case "CHUG_DRINK_SHAKE":
        return (
          <g id="eyes">
            {/* Tightly squeezed > < eyes while chugging */}
            <path d="M 73 95 L 91 101 L 73 107" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 147 95 L 129 101 L 147 107" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case "POINT_BLAME":
        return (
          <g id="eyes">
            <ellipse cx="84" cy="100" rx="12" ry="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <ellipse cx="136" cy="100" rx="12" ry="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="89" cy="100" r="5.5" fill="#0F172A" />
            <circle cx="141" cy="100" r="5.5" fill="#0F172A" />
            <circle cx="90.5" cy="98" r="2" fill="#FFFFFF" />
            <circle cx="142.5" cy="98" r="2" fill="#FFFFFF" />
          </g>
        );

      case "FAKE_SLEEP_PEEK":
        return (
          <g id="eyes">
            {/* Left eye shut snoozing */}
            <path d="M 72 102 Q 84 111 96 102" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            {/* Right eye secretly peeking open! */}
            <path d="M 124 102 Q 136 92 148 102 Q 136 109 124 102 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
            <circle cx="136" cy="101" r="4.5" fill="#0F172A" />
            <circle cx="137.5" cy="99.5" r="1.5" fill="#FFFFFF" />
          </g>
        );

      case "OVERACT_SHOCK":
        return (
          <g id="eyes">
            {/* Huge popping oval eyes */}
            <ellipse cx="84" cy="98" rx="16" ry="18" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
            <ellipse cx="136" cy="98" rx="16" ry="18" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
            <circle cx="84" cy="98" r="3.5" fill="#0F172A" />
            <circle cx="136" cy="98" r="3.5" fill="#0F172A" />
          </g>
        );

      case "SMUG_TEASE":
        return (
          <g id="eyes">
            {/* Half-lidded sly eyes */}
            <path d="M 72 100 Q 84 112 96 100 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <path d="M 124 100 Q 136 112 148 100 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <circle cx="86" cy="103" r="4" fill="#0F172A" />
            <circle cx="138" cy="103" r="4" fill="#0F172A" />
            <line x1="70" y1="100" x2="98" y2="100" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            <line x1="122" y1="100" x2="150" y2="100" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case "SYSTEM_GLITCH":
        return (
          <g id="eyes">
            <circle cx="84" cy="100" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="136" cy="100" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
            {/* Spinning spiral @_@ eyes */}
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
            {/* Giant glistening 3-sparkle puppy eyes */}
            <circle cx="84" cy="100" r="15" fill="#0F172A" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="136" cy="100" r="15" fill="#0F172A" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="79" cy="94" r="5" fill="#FFFFFF" />
            <circle cx="89" cy="104" r="2.8" fill="#FFFFFF" />
            <circle cx="82" cy="106" r="1.8" fill="#BAE6FD" />
            <circle cx="131" cy="94" r="5" fill="#FFFFFF" />
            <circle cx="141" cy="104" r="2.8" fill="#FFFFFF" />
            <circle cx="134" cy="106" r="1.8" fill="#BAE6FD" />
          </g>
        );

      case "PANIC_TABLE_SLAM":
        return (
          <g id="eyes">
            {/* Fierce angry shouting eyes */}
            <path d="M 71 95 L 96 101 L 94 110 Q 82 112 72 106 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <path d="M 149 95 L 124 101 L 126 110 Q 138 112 148 106 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
            <circle cx="85" cy="103" r="4.2" fill="#0F172A" />
            <circle cx="135" cy="103" r="4.2" fill="#0F172A" />
          </g>
        );
    }
  };

  const renderEyebrows = () => {
    switch (action) {
      case "SWEAT_WATERFALL":
      case "PUPPY_PLEAD":
        return (
          <g id="eyebrows">
            <path d="M 70 84 Q 82 78 94 76" fill="none" stroke="#451A03" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M 150 84 Q 138 78 126 76" fill="none" stroke="#451A03" strokeWidth="4.2" strokeLinecap="round" />
          </g>
        );
      case "POINT_BLAME":
      case "PANIC_TABLE_SLAM":
        return (
          <g id="eyebrows">
            <path d="M 70 80 L 96 90" fill="none" stroke="#451A03" strokeWidth="5" strokeLinecap="round" />
            <path d="M 150 80 L 124 90" fill="none" stroke="#451A03" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case "SMUG_TEASE":
        return (
          <g id="eyebrows">
            <path d="M 72 86 L 94 89" fill="none" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 124 85 Q 136 74 149 82" fill="none" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      case "OVERACT_SHOCK":
        return (
          <g id="eyebrows">
            <path d="M 70 72 Q 84 64 96 72" fill="none" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 124 72 Q 136 64 150 72" fill="none" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      case "FAKE_WHISTLE":
      case "FAKE_SLEEP_PEEK":
        return (
          <g id="eyebrows">
            <path d="M 72 82 Q 84 78 94 82" fill="none" stroke="#451A03" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M 126 82 Q 136 78 148 82" fill="none" stroke="#451A03" strokeWidth="3.8" strokeLinecap="round" />
          </g>
        );
      default:
        return (
          <g id="eyebrows">
            <path d="M 72 82 Q 84 77 95 83" fill="none" stroke="#451A03" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M 125 83 Q 136 77 148 82" fill="none" stroke="#451A03" strokeWidth="4.2" strokeLinecap="round" />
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
            rx="11"
            ry="9"
            fill="#9F1239"
            stroke="#0F172A"
            strokeWidth="3.2"
            className="anim-kub-talk"
          />
          <path d="M 103 130 Q 110 125 117 130" fill="#FB7185" />
        </g>
      );
    }

    switch (action) {
      case "SWEAT_WATERFALL":
      case "SHIFTY_EYES":
      case "HIDE_BEHIND_BACK":
        return (
          <g id="mouth">
            <path
              d="M 96 126 Q 103 121 110 126 Q 117 131 124 126"
              fill="none"
              stroke="#0F172A"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        );
      case "FAKE_WHISTLE":
        return (
          <g id="mouth">
            <circle cx="114" cy="126" r="5.5" fill="#FB7185" stroke="#0F172A" strokeWidth="3.2" />
          </g>
        );
      case "CHUG_DRINK_SHAKE":
        return (
          <g id="mouth">
            <circle cx="110" cy="126" r="5" fill="#9F1239" stroke="#0F172A" strokeWidth="3" />
          </g>
        );
      case "FAKE_SLEEP_PEEK":
        return (
          <g id="mouth">
            <ellipse cx="110" cy="127" rx="6" ry="5" fill="#FB7185" stroke="#0F172A" strokeWidth="3" />
          </g>
        );
      case "OVERACT_SHOCK":
        return (
          <g id="mouth">
            <ellipse cx="110" cy="130" rx="13" ry="17" fill="#9F1239" stroke="#0F172A" strokeWidth="3.8" />
            <ellipse cx="110" cy="139" rx="7" ry="5" fill="#FB7185" />
          </g>
        );
      case "SMUG_TEASE":
        return (
          <g id="mouth">
            <path d="M 98 127 Q 112 132 125 121" fill="none" stroke="#0F172A" strokeWidth="3.8" strokeLinecap="round" />
          </g>
        );
      case "SYSTEM_GLITCH":
        return (
          <g id="mouth">
            <path d="M 94 128 L 100 122 L 106 130 L 112 122 L 118 130 L 126 124" fill="none" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case "PUPPY_PLEAD":
        return (
          <g id="mouth">
            <path d="M 100 130 Q 110 122 120 130" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case "POINT_BLAME":
      case "PANIC_TABLE_SLAM":
        return (
          <g id="mouth">
            <path d="M 94 122 Q 110 118 126 122 Q 124 139 110 139 Q 96 139 94 122 Z" fill="#9F1239" stroke="#0F172A" strokeWidth="3.5" />
            <path d="M 99 124 L 121 124" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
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
              {/* Both arms pulled behind torso */}
              <path d="M 68 164 Q 52 178 66 196" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 68 164 Q 52 178 66 196" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
              <path d="M 152 164 Q 168 178 154 196" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 152 164 Q 168 178 154 196" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
            </g>
            <g id="props" />
          </>
        );

      case "CHUG_DRINK_SHAKE":
        return (
          <>
            <g id="arms">
              <path d="M 68 166 Q 58 148 88 146" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 68 166 Q 58 148 88 146" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
              <path d="M 152 166 Q 162 148 132 146" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 152 166 Q 162 148 132 146" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
            </g>
            <g id="props">
              {/* Iced coffee lifted right to mouth! */}
              <line x1="110" y1="126" x2="112" y2="146" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M 94 146 L 126 146 L 122 184 L 98 184 Z" fill="#FDE68A" stroke="#0F172A" strokeWidth="3.2" />
              <path d="M 96 158 L 124 158 L 122 184 L 98 184 Z" fill="#B45309" stroke="#0F172A" strokeWidth="2.5" />
              <rect x="91" y="141" width="38" height="7" rx="3" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2.8" />
              <circle cx="91" cy="160" r="8" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3" />
              <circle cx="129" cy="160" r="8" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3" />
            </g>
          </>
        );

      case "POINT_BLAME":
        return (
          <>
            <g id="arms">
              <path d="M 68 166 Q 50 182 62 198" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 68 166 Q 50 182 62 198" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
              {/* Jabbing pointing arm */}
              <g className="anim-kub-point">
                <path d="M 148 164 L 188 152" fill="none" stroke="#0F172A" strokeWidth="15" strokeLinecap="round" />
                <path d="M 148 164 L 188 152" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
                <circle cx="192" cy="151" r="8.5" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3" />
                <line x1="196" y1="150" x2="210" y2="147" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="196" y1="150" x2="209" y2="147" stroke="#FDE1C3" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </g>
            <g id="props" />
          </>
        );

      case "OVERACT_SHOCK":
        return (
          <>
            <g id="arms">
              {/* Both hands pressed against cheeks! */}
              <path d="M 68 166 Q 44 148 64 122" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 68 166 Q 44 148 64 122" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
              <path d="M 152 166 Q 176 148 156 122" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 152 166 Q 176 148 156 122" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
              <ellipse cx="64" cy="118" rx="9" ry="11" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3" />
              <ellipse cx="156" cy="118" rx="9" ry="11" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3" />
            </g>
            <g id="props" />
          </>
        );

      case "SMUG_TEASE":
        return (
          <>
            <g id="arms">
              {/* Crossed arms smugly */}
              <path d="M 66 168 Q 92 184 134 176" fill="none" stroke="#0F172A" strokeWidth="15" strokeLinecap="round" />
              <path d="M 66 168 Q 92 184 134 176" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
              <path d="M 154 168 Q 126 184 86 178" fill="none" stroke="#0F172A" strokeWidth="15" strokeLinecap="round" />
              <path d="M 154 168 Q 126 184 86 178" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
            </g>
            <g id="props" />
          </>
        );

      case "PUPPY_PLEAD":
        return (
          <>
            <g id="arms">
              {/* Hands clasped pleading at chest */}
              <path d="M 70 168 Q 78 184 102 178" fill="none" stroke="#0F172A" strokeWidth="13" strokeLinecap="round" />
              <path d="M 70 168 Q 78 184 102 178" fill="none" stroke="#FFFFFF" strokeWidth="7.5" strokeLinecap="round" />
              <path d="M 150 168 Q 142 184 118 178" fill="none" stroke="#0F172A" strokeWidth="13" strokeLinecap="round" />
              <path d="M 150 168 Q 142 184 118 178" fill="none" stroke="#FFFFFF" strokeWidth="7.5" strokeLinecap="round" />
              <ellipse cx="105" cy="176" rx="8" ry="10" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3" transform="rotate(-12 105 176)" />
              <ellipse cx="115" cy="176" rx="8" ry="10" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3" transform="rotate(12 115 176)" />
            </g>
            <g id="props" />
          </>
        );

      case "PANIC_TABLE_SLAM":
        return (
          <>
            <g id="arms">
              {/* Both fists slamming bottom table edge */}
              <path d="M 66 164 L 52 204" fill="none" stroke="#0F172A" strokeWidth="15" strokeLinecap="round" />
              <path d="M 66 164 L 52 204" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
              <path d="M 154 164 L 168 204" fill="none" stroke="#0F172A" strokeWidth="15" strokeLinecap="round" />
              <path d="M 154 164 L 168 204" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
              <rect x="38" y="198" width="24" height="16" rx="7" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3.2" />
              <rect x="158" y="198" width="24" height="16" rx="7" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3.2" />
            </g>
            <g id="props" />
          </>
        );

      default:
        return (
          <>
            <g id="arms">
              <path d="M 66 166 Q 50 184 62 200" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 66 166 Q 50 184 62 200" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
              <circle cx="62" cy="202" r="8" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3" />
              <path d="M 152 166 Q 168 180 162 192" fill="none" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
              <path d="M 152 166 Q 168 180 162 192" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
            </g>
            <g id="props">
              {/* Signature iced coffee cup in right hand */}
              <line x1="173" y1="158" x2="177" y2="174" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
              <path d="M 161 174 L 187 174 L 183 206 L 165 206 Z" fill="#FDE68A" stroke="#0F172A" strokeWidth="3" />
              <path d="M 163 185 L 185 185 L 183 206 L 165 206 Z" fill="#B45309" stroke="#0F172A" strokeWidth="2.2" />
              <rect x="158" y="169" width="32" height="6" rx="3" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2.6" />
              <circle cx="161" cy="191" r="8" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3" />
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
      aria-label={`น้องพีท ท่าทาง ${action}`}
    >
      {/* Ground shadow */}
      <ellipse cx="110" cy="226" rx="64" ry="10" fill="#0F172A" opacity="0.14" />

      <g className={wrapClass} style={{ transformOrigin: "110px 150px" }}>
        <g id="body">
          {/* Shirt & Torso */}
          <path
            d="M 64 162 Q 66 146 110 146 Q 154 146 156 162 L 162 216 Q 110 224 58 216 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Sky-blue collar & tie */}
          <path d="M 92 146 L 110 164 L 128 146" fill="#E0F2FE" stroke="#0F172A" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 105 158 L 115 158 L 118 192 L 110 201 L 102 192 Z" fill="#38BDF8" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          {/* Crooked Intern Lanyard + ID Card */}
          <path d="M 88 148 L 124 184 M 130 148 L 126 184" fill="none" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
          <g transform="rotate(14 126 194)">
            <rect x="112" y="182" width="26" height="20" rx="4" fill="#FEF08A" stroke="#0F172A" strokeWidth="2.8" />
            <rect x="116" y="187" width="8" height="8" rx="2" fill="#38BDF8" />
            <line x1="127" y1="189" x2="134" y2="189" stroke="#0F172A" strokeWidth="2" />
            <line x1="127" y1="194" x2="134" y2="194" stroke="#0F172A" strokeWidth="2" />
          </g>

          {/* Neck */}
          <rect x="98" y="136" width="24" height="16" rx="6" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3.2" />

          {/* Ears */}
          <circle cx="52" cy="104" r="10" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="168" cy="104" r="10" fill="#FDE1C3" stroke="#0F172A" strokeWidth="3.5" />

          {/* Chibi Head */}
          <rect x="54" y="48" width="112" height="98" rx="44" fill="#FDE1C3" stroke="#0F172A" strokeWidth="4" />

          {/* Rosy Cheeks */}
          <ellipse cx="70" cy="116" rx="10" ry="6" fill="#FB7185" opacity={blushOpacity} />
          <ellipse cx="150" cy="116" rx="10" ry="6" fill="#FB7185" opacity={blushOpacity} />

          {/* Spiky Intern Hair */}
          <path
            d="M 52 92 Q 48 54 74 44 L 84 26 L 98 40 L 114 22 L 126 39 L 144 28 L 146 46 Q 172 56 168 92 Q 160 72 146 72 L 136 62 L 122 74 L 108 60 L 94 74 L 80 62 Q 64 70 52 92 Z"
            fill="#5C3A21"
            stroke="#0F172A"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </g>

        {renderEyebrows()}
        {renderEyes()}
        {renderMouth()}
        {renderArmsAndProps()}
      </g>

      <ActionFXOverlaySVG action={action} />

      {/* End-of-game Caught / Smug Win badge overlay */}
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
          <line x1="72" y1="95" x2="82" y2="95" stroke="#FFFFFF" strokeWidth="2.5" />
          <line x1="122" y1="95" x2="132" y2="95" stroke="#FFFFFF" strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}
