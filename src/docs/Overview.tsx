import { ArrowRight, ArrowUpRight, Plus, Check } from 'lucide-react'
import { Badge } from '../system/ui'
import './overview.css'

function Plates() {
  return (
    <svg className="plates" viewBox="0 0 460 310" aria-hidden="true">
      <defs>
        <linearGradient id="charcoal" x2=".9" y2=".4">
          <stop stopColor="#52545b" />
          <stop offset="1" stopColor="#222327" />
        </linearGradient>
        <linearGradient id="porcelain" x2="1" y2=".25">
          <stop stopColor="#f3f3f3" />
          <stop offset=".58" stopColor="white" />
          <stop offset="1" stopColor="#ebebee" />
        </linearGradient>
        <linearGradient id="vermilion" x2=".45" y2="1">
          <stop stopColor="#ff7546" />
          <stop offset=".48" stopColor="#ff562c" />
          <stop offset="1" stopColor="#ff3e14" />
        </linearGradient>
        {[
          ['charcoal', '#212127', '#34353b', '#15151a', '#19191e'],
          ['porcelain', '#c3c4ca', '#f2f2f4', '#d9dadf', '#bfc0c7'],
          ['vermilion', '#ed340c', '#ff5220', '#dc2804', '#f63704'],
        ].map(([name, a, b, c, d]) => (
          <linearGradient key={name} id={name + '-rim'}>
            <stop stopColor={a} />
            <stop offset=".475" stopColor={b} />
            <stop offset=".54" stopColor={c} />
            <stop offset="1" stopColor={d} />
          </linearGradient>
        ))}
        <path
          id="face"
          d="M-131 -10 -20 -67 Q0 -77 20 -67 L131 -10 Q151 0 131 10 L20 67 Q0 77 -20 67 L-131 10 Q-151 0 -131 -10Z"
        />
        <path
          id="rim"
          d="M-141 0V13 Q-141 18 -131 23 L-20 80 Q0 90 20 80 L131 23 Q141 18 141 13 V0Z"
        />
        <filter id="blur" x="-60%" y="-60%" width="220%" height="240%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <clipPath id="plate-clip">
          <use href="#face" />
        </clipPath>
      </defs>
      <g stroke="currentColor" strokeWidth="1" fill="none" className="guides">
        <path
          strokeDasharray="4 5"
          d="M-60 18 520 316M-60 316 520 18M-60 150 520 448M-60 448 520 150M-60 -112 520 186M-60 186 520 -112"
        />
        {[
          [42, 70],
          [418, 70],
          [42, 264],
          [418, 264],
          [90, 90],
          [370, 90],
        ].map(([x, y]) => (
          <path key={x + '-' + y} d={`M${x - 5} ${y}h10m-5 -5v10`} strokeWidth="1.5" />
        ))}
      </g>
      <use
        href="#face"
        transform="translate(230 240)"
        fill="#12151d"
        opacity=".27"
        filter="url(#blur)"
      />
      {['charcoal', 'porcelain', 'vermilion'].map((name, i) => (
        <g key={name} transform={`translate(230 ${213 - i * 61})`}>
          <g className={'layer ' + name}>
            <use href="#rim" fill={`url(#${name}-rim)`} />
            <use
              href="#face"
              fill={`url(#${name})`}
              stroke={['#ffffff44', '#fff', '#ffffff50'][i]}
            />
            {i < 2 && (
              <g clipPath="url(#plate-clip)">
                <use
                  href="#face"
                  y="-34"
                  fill={i ? '#c3502d' : '#090b11'}
                  opacity={i ? '.28' : '.92'}
                  filter="url(#blur)"
                />
              </g>
            )}
            {i === 2 && (
              <g transform="matrix(2.45 1.25 -2.45 1.25 1 -36)" fill="white">
                <path d="M1 11 7 2h29l-6 9zM1 22l6-9h21l-6 9zM1 33l6-9h11l-6 9z" />
              </g>
            )}
          </g>
        </g>
      ))}
    </svg>
  )
}

function FoundationArt() {
  return (
    <div className="type-art">
      <span>Aa</span>
      <div>
        {['#ffdfcf', '#ffad89', '#ff784f', '#ff4921', '#c53111'].map((color) => (
          <i key={color} style={{ background: color }} />
        ))}
      </div>
    </div>
  )
}
function ComponentArt() {
  return (
    <div className="button-art">
      <span className="btn primary">
        <Plus />
        Button
      </span>
      <span className="switch" aria-checked="true" role="switch" />
      <Badge tone="success">Active</Badge>
      <span className="mini-check">
        <Check size={16} />
      </span>
    </div>
  )
}
function LayoutArt() {
  return (
    <svg className="layout-art" width="278" viewBox="0 0 278 150" fill="none">
      <rect
        x="1"
        y="1"
        width="276"
        height="158"
        rx="10"
        fill="var(--surface)"
        stroke="var(--border)"
      />
      <path d="M58 1v149M59 25h218" stroke="var(--line)" />
      <circle cx="16" cy="14" r="4" fill="var(--accent)" />
      <rect x="24" y="11" width="20" height="6" rx="2" fill="var(--ink)" />
      <rect x="71" y="11" width="44" height="5" rx="2" fill="var(--border)" />
      <circle cx="261" cy="13" r="5" fill="var(--border)" />
      {[29, 45, 61, 77, 93, 109].map((y, i) => (
        <g key={y}>
          {!i && <rect x="7" y={y - 4} width="44" height="13" rx="3" fill="var(--selected)" />}
          <rect
            x="12"
            y={y}
            width="5"
            height="5"
            rx="1"
            fill={i ? 'var(--border)' : 'var(--accent)'}
          />
          <rect
            x="21"
            y={y + 1}
            width={i % 2 ? 18 : 24}
            height="3"
            rx="1.5"
            fill={i ? 'var(--border)' : 'var(--accent)'}
          />
        </g>
      ))}
      {[70, 137, 204].map((x) => (
        <g key={x}>
          <rect
            x={x}
            y="36"
            width="60"
            height="29"
            rx="4"
            fill="var(--subtle)"
            stroke="var(--line)"
          />
          <rect x={x + 6} y="42" width="29" height="4" rx="2" fill="var(--border)" />
          <rect x={x + 6} y="51" width="19" height="7" rx="2" fill="var(--ink)" />
        </g>
      ))}
      <rect x="70" y="74" width="127" height="66" rx="4" stroke="var(--line)" />
      <rect x="204" y="74" width="60" height="66" rx="4" stroke="var(--line)" />
      <path d="M78 94h111m-111 14h111m-111 14h111" stroke="var(--line)" />
      <path d="M78 122l15-9 11 3 17-14 14 5 21-17 12 8 19-12v45H78Z" fill="url(#chart)" />
      <linearGradient id="chart" x2="0" y2="1">
        <stop stopColor="#ff6437" stopOpacity=".35" />
        <stop offset="1" stopColor="#ff6437" stopOpacity=".02" />
      </linearGradient>
      <path
        d="M78 122l15-9 11 3 17-14 14 5 21-17 12 8 19-12"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {[24, 37, 18, 30, 46].map((h, i) => (
        <rect
          key={i}
          x={213 + i * 9}
          y={131 - h}
          width="6"
          height={h}
          rx="2"
          fill={i === 4 ? 'var(--accent)' : 'var(--border)'}
        />
      ))}
    </svg>
  )
}
function MotionArt() {
  return (
    <svg width="300" viewBox="0 0 300 132" className="motion-art">
      <path
        d="M26 104C142 104 140 28 274 28"
        fill="none"
        stroke="var(--accent)"
        strokeDasharray="4 5"
        strokeWidth="1.6"
      />
      {[
        [26, 104],
        [72, 99],
        [111, 85],
        [145, 65],
        [178, 48],
        [216, 35],
        [274, 28],
      ].map(([cx, cy], i) => (
        <circle
          cx={cx}
          cy={cy}
          key={cx}
          r="22"
          fill="var(--accent)"
          opacity={[0.07, 0.12, 0.2, 0.31, 0.48, 0.68, 1][i]}
        />
      ))}
    </svg>
  )
}
const cards = [
  ['Foundations', 'Colors, typography, spacing, and icons.', FoundationArt],
  ['Components', 'Reusable controls for everyday tasks.', ComponentArt],
  ['Layouts', 'Page templates for business workflows.', LayoutArt],
  ['Motion', 'Feedback, transitions, and timing.', MotionArt],
] as const
export function Overview() {
  return (
    <>
      <section className="hero">
        <Plates />
        <div className="hero-copy">
          <h1>Forma Design System</h1>
          <p>
            Foundations, components, and patterns for building consistent business applications.
          </p>
          <div className="wrap">
            <a className="btn primary" href="#components">
              Explore components <ArrowRight />
            </a>
            <a className="btn secondary" href="#layouts">
              View layouts
            </a>
          </div>
        </div>
      </section>
      <h2 className="library-title">System library</h2>
      <div className="library-grid">
        {cards.map(([title, desc, Art]) => (
          <a key={title} className="library-card" href={'#' + title.toLowerCase()}>
            <div className="art" aria-hidden="true">
              <Art />
            </div>
            <div className="caption">
              <div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
              <ArrowUpRight size={20} />
            </div>
          </a>
        ))}
      </div>
    </>
  )
}
