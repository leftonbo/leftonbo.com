export function WispStage() {
  return (
    <svg className="heater-art" viewBox="0 0 480 292" aria-hidden="true">
      <defs>
        <radialGradient id="wisp-orb" cx=".35" cy=".33" r=".65">
          <stop stopColor="var(--orb-light)" />
          <stop offset=".8" stopColor="var(--orb)" />
          <stop offset="1" stopColor="var(--orb-edge)" />
        </radialGradient>
        <linearGradient id="wisp-blast">
          <stop stopColor="#fffac0" />
          <stop offset=".6" stopColor="#ffad46" />
          <stop offset="1" stopColor="#ff532a" stopOpacity="0" />
        </linearGradient>
        <path id="wisp-spark" d="M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10" />
      </defs>
      <g fill="none" stroke="var(--orb)" opacity=".55">
        <ellipse cx="274" cy="244" rx="122" ry="18" opacity=".28" />
        <ellipse cx="274" cy="244" rx="95" ry="12" />
        <ellipse cx="274" cy="244" rx="65" ry="7" strokeWidth="3" opacity=".35" />
        <path
          d="M90 142a209 139 0 0 1 371 -19"
          strokeDasharray="2 11"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <g fill="var(--color-spark)">
        <use href="#wisp-spark" transform="translate(152 93)" />
        <use href="#wisp-spark" transform="translate(409 162) scale(1.3)" />
        <use href="#wisp-spark" transform="translate(363 61) scale(.75)" />
        <use href="#wisp-spark" transform="translate(179 213) scale(.65)" />
      </g>
      <g className="heater-orb">
        <g fill="var(--orb)">
          <circle cx="262" cy="48" r="12" opacity=".65" />
          <circle cx="297" cy="24" r="6" opacity=".82" />
          <circle cx="235" cy="27" r="4" />
          <circle cx="322" cy="66" r="5" />
        </g>
        <circle cx="274" cy="138" r="72" fill="url(#wisp-orb)" />
        <path
          d="M224 104Q235 86 254 82"
          fill="none"
          stroke="#fff"
          opacity=".44"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <g className="heater-stars" fill="#fffdec">
          <use href="#wisp-spark" transform="translate(248 143) scale(2.4 2.6)" />
          <use href="#wisp-spark" transform="translate(292 143) scale(2.4 2.6)" />
        </g>
        <g className="heater-eyes" fill="#fff">
          <ellipse cx="248" cy="143" rx="10" ry="24" />
          <ellipse cx="288" cy="143" rx="10" ry="24" />
        </g>
        <path
          className="heater-smile"
          d="M236 151q12 -34 24 0m16 0q12 -34 24 0"
          stroke="#fff"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <g transform="translate(62 216) rotate(-20)">
        <g className="heater-jet" fill="url(#wisp-blast)">
          <path d="M78 -12Q128 -14 170 -52L147 -22L203 -32L166 0L210 28L149 21L177 52Q128 19 78 12Z" />
          <path d="M79 -9L160 -3L132 4L171 14L79 9Z" />
        </g>
        <g className="heater-gun" stroke="#291822" strokeWidth="4" strokeLinejoin="round">
          <path d="M-28 8L19 9L5 63Q2 70 -8 68L-33 64Q-42 63 -39 55Z" fill="#ac5142" />
          <path d="M-26 30L-4 34M-29 42L-7 46M-32 54L-10 58" opacity=".6" />
          <path d="M15 15H34V28Q34 42 20 42H9" fill="none" />
          <path d="M34 -20H79V20H34" fill="#9c8690" />
          <path d="M40 -13H75" stroke="#fff2ce" strokeWidth="5" />
          <rect x="71" y="-22" width="14" height="44" rx="4" fill="#ffad49" />
          <path
            d="M-24 -33H33Q47 -33 47 -22V22H-24Q-47 22 -47 -6Q-47 -33 -24 -33Z"
            fill="#e66642"
          />
          <path d="M-41 5H43V20H-24Q-37 20 -41 5Z" fill="#b9493e" stroke="none" />
          <path d="M-28 -24H32" stroke="#ffa66b" strokeWidth="6" strokeLinecap="round" />
          <path d="M-30 -10V1M-21 -10V1M-12 -10V1" strokeLinecap="round" />
          <circle cx="20" cy="-3" r="16" fill="#fff1ce" />
          <path d="M20 -14L28 -3L20 8L12 -3Z" stroke="none" fill="#df4e37" />
        </g>
      </g>
    </svg>
  )
}
