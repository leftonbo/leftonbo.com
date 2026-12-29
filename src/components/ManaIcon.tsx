import { useId } from 'react'

type SymbolName =
  'mana' | 'infiroad' | 'tonbo-battlefield-the-two-bases' | 'biter-spectre' | 'massive-medal-pusher'

export function ManaIcon({ name = 'mana' }: { name?: SymbolName }) {
  const rainbow = useId()
  return (
    <svg
      aria-hidden="true"
      className="mana-icon"
      viewBox="0 0 64 64"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {name === 'mana' && (
        <>
          <path d="M32 2Q34 12 46 25C78 64 3 79 10 39Q11 30 21 21Q29 12 32 2" fill="#65cfff" />
          <path d="M13 37Q8 66 43 58Q65 49 46 26Q50 51 26 50Q15 49 13 37" fill="#3070ed" />
          <path d="M31 22Q33 34 43 37Q33 39 31 51Q28 39 18 37Q28 34 31 22" fill="#f2fcff" />
        </>
      )}
      {name === 'infiroad' && (
        <>
          <path
            fill="#fffadc"
            d="M30 28C6 -3 -8 16 19 34C-5 37 7 57 28 40M34 28C58 -3 72 16 45 34C69 37 57 57 36 40"
          />
          <path d="M32 24L15 52L28 49L33 60L38 49L50 52Z" fill="#ffcb41" />
          <path d="M21 20Q11 18 13 6Q23 6 25 16M42 18Q45 5 52 5Q54 17 42 18" fill="#ffe258" />
          <circle cx="32" cy="26" r="15" fill="#ffdf53" />
          <path stroke="#773927" strokeWidth="4" d="M26 25v4m12 -4v4" />
        </>
      )}
      {name === 'tonbo-battlefield-the-two-bases' && (
        <>
          <path fill="#30b4b0" d="M13 19L29 5L42 21L29 55L17 48L20 35" />
          <path fill="#82ffdf" d="M43 32L60 15L56 31L61 48Z" />
          <path fill="#50ead4" d="M1 32L19 15L36 18L49 32L32 49L15 46Z" />
          <path fill="#ccfff2" d="M1 32L19 15L36 18L29 30Z" />
          <path fill="#249eae" d="M15 46L29 30L49 32L32 49Z" />
          <path fill="#a4ffeb" d="M29 30L41 25L36 38Z" />
          <circle cx="17" cy="30" r="4" fill="#24243f" />
        </>
      )}
      {name === 'biter-spectre' && (
        <>
          <path
            fill="#110e18"
            stroke="#c8a0dc"
            strokeWidth="2.5"
            d="M5 50Q9 46 9 30C9 -3 54 -4 55 30Q55 45 60 50L49 47L45 57L34 51L25 59L18 50L8 55Z"
          />
          <g fill="#fff226" transform="rotate(6 32 22)">
            <ellipse cx="22" cy="22" rx="4.5" ry="9" />
            <ellipse cx="42" cy="22" rx="4.5" ry="9" />
          </g>
          <path
            fill="#b84fc4"
            d="M12 35L20 32L27 37L34 33L41 38L51 34Q49 45 41 43L33 47L26 43L19 44Z"
          />
        </>
      )}
      {name === 'massive-medal-pusher' && (
        <g transform="rotate(-18 32 32)">
          <linearGradient id={rainbow} x2="1" y2="0.55">
            {['#ff86b3', '#ffb750', '#fff97c', '#78ffd2', '#7fcaff', '#dd8fff'].map((color, i) => (
              <stop key={color} offset={i / 5} stopColor={color} />
            ))}
          </linearGradient>
          <ellipse cx="30" cy="36" rx="29" ry="24" fill="#ad62af" />
          <ellipse
            cx="33"
            cy="29"
            rx="29"
            ry="24"
            fill={`url(#${rainbow})`}
            stroke="#ffe7c2"
            strokeWidth="2"
          />
          <g stroke="#49304a" strokeWidth="3">
            <ellipse cx="33" cy="29" rx="23" ry="19" />
            <path d="M26 12L22 21L33 18L36 10M43 17L53 31M19 26L25 30L19 33M47 26L41 30L47 33M28 37Q31 39 33 37Q35 39 38 37" />
          </g>
        </g>
      )}
    </svg>
  )
}
