/**
 * SplashScreen.tsx — Cinematic Tunisia Carpooling Animation
 *
 * Matches the reference video frame-by-frame:
 * Phase 1 (0-0.5s): Car icon appears with lens flare glow
 * Phase 2 (0.5-2.6s): Car traces Tunisia outline clockwise
 * Phase 3 (2.6-3.4s): Starburst at center + mesh appears inside
 * Phase 4 (3.4-5.0s): Network expands — city nodes + curved arcs
 * Phase 5 (5.0-7.0s): Full network + car silhouette at center
 * Phase 6 (7.0-8.0s): Everything contracts to compact logo
 * Phase 7 (8.0-9.0s): "FI THNITEK" text appears
 * Phase 8 (9.0-10.0s): "CARPOOLING TUNISIA" tagline + hold
 */

import React, { useEffect, useState } from 'react'
import { Dimensions, StyleSheet, View, Text } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withDelay,
  withSequence,
  Easing,
  interpolate,
  runOnJS,
} from 'react-native-reanimated'
import Svg, {
  Circle, Path, Line, G, Defs, RadialGradient, Stop,
  LinearGradient as SvgLinearGradient, Rect,
} from 'react-native-svg'

const { width: W, height: H } = Dimensions.get('window')
const CX = W / 2
const CY = H * 0.42
const SC = Math.min(W, H) / 720

/* ═══════════════════════════════════════════════════════
   COLORS
═══════════════════════════════════════════════════════ */
const C = {
  bg: '#111318',
  amber: '#D4943C',
  copper: '#C07C3A',
  copperD: '#8B5E2E',
  gold: '#E8A84C',
  goldL: '#F2D8A7',
  white: '#FFFFFF',
  meshFaint: 'rgba(192,124,58,0.25)',
}

/* ═══════════════════════════════════════════════════════
   TUNISIA OUTLINE (centered, clockwise from NW)
═══════════════════════════════════════════════════════ */
const TUNISIA_RAW = [
  { x: -80, y: -230 }, { x: -45, y: -242 }, { x: -10, y: -248 }, { x: 20, y: -244 }, { x: 45, y: -235 },
  { x: 58, y: -222 }, { x: 55, y: -202 }, { x: 62, y: -188 }, { x: 88, y: -178 }, { x: 98, y: -160 },
  { x: 82, y: -142 }, { x: 78, y: -118 }, { x: 82, y: -80 }, { x: 78, y: -42 }, { x: 72, y: 0 },
  { x: 68, y: 38 }, { x: 78, y: 78 }, { x: 88, y: 98 }, { x: 82, y: 118 }, { x: 68, y: 138 },
  { x: 52, y: 158 }, { x: 38, y: 182 }, { x: 18, y: 208 }, { x: -12, y: 218 }, { x: -42, y: 198 },
  { x: -62, y: 168 }, { x: -78, y: 128 }, { x: -88, y: 78 }, { x: -92, y: 28 }, { x: -92, y: -32 },
  { x: -88, y: -82 }, { x: -82, y: -138 }, { x: -78, y: -182 }, { x: -80, y: -230 },
]

const tunisiaPoints = TUNISIA_RAW.map(p => ({
  x: CX + p.x * SC,
  y: CY + p.y * SC,
}))

// SVG path string for Tunisia outline
const tunisiaPathD = tunisiaPoints
  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
  .join(' ') + ' Z'

/* ═══════════════════════════════════════════════════════
   INTERIOR MESH
═══════════════════════════════════════════════════════ */
const MESH_NODES_RAW = [
  { x: -20, y: -205 }, { x: 28, y: -165 }, { x: -52, y: -165 }, { x: -72, y: -105 }, { x: -32, y: -105 },
  { x: 28, y: -105 }, { x: 58, y: -52 }, { x: 18, y: -45 }, { x: -62, y: -22 }, { x: -22, y: 18 },
  { x: 38, y: 28 }, { x: -42, y: 78 }, { x: 18, y: 78 }, { x: 48, y: 108 }, { x: -12, y: 128 }, { x: 18, y: 168 },
]

const MESH_EDGES = [
  [0, 1], [0, 2], [0, 4], [1, 5], [2, 3], [2, 4], [3, 4], [3, 8], [4, 5], [4, 7], [5, 6], [5, 7],
  [6, 10], [7, 9], [7, 10], [8, 9], [8, 11], [9, 10], [9, 11], [9, 12], [10, 12], [10, 13],
  [11, 12], [11, 14], [12, 13], [12, 14], [13, 15], [14, 15],
]

const meshNodes = MESH_NODES_RAW.map(p => ({ x: CX + p.x * SC, y: CY + p.y * SC }))

/* ═══════════════════════════════════════════════════════
   CITIES
═══════════════════════════════════════════════════════ */
const CITIES = [
  { name: 'Tunis', nx: CX - 10 * SC, ny: CY - 200 * SC, ex: CX - 180 * SC, ey: CY - 180 * SC },
  { name: 'Sfax', nx: CX + 48 * SC, ny: CY + 5 * SC, ex: CX + 220 * SC, ey: CY - 60 * SC },
  { name: 'Sousse', nx: CX + 62 * SC, ny: CY - 80 * SC, ex: CX + 240 * SC, ey: CY - 160 * SC },
  { name: 'Gaben', nx: CX - 55 * SC, ny: CY + 30 * SC, ex: CX - 260 * SC, ey: CY + 60 * SC },
  { name: 'Gabès', nx: CX + 58 * SC, ny: CY + 100 * SC, ex: CX + 200 * SC, ey: CY + 180 * SC },
  { name: 'Axtic', nx: CX + 35 * SC, ny: CY + 170 * SC, ex: CX + 320 * SC, ey: CY + 240 * SC },
]

/* ═══════════════════════════════════════════════════════
   SATELLITE NODES
═══════════════════════════════════════════════════════ */
const SATELLITES_RAW = [
  { x: -320, y: -220 }, { x: -280, y: 40 }, { x: -360, y: 180 }, { x: -200, y: 280 },
  { x: 280, y: -260 }, { x: 360, y: -100 }, { x: 340, y: 80 }, { x: 280, y: 260 },
  { x: -120, y: -310 }, { x: 120, y: -310 }, { x: -180, y: 300 }, { x: 180, y: 310 },
]

const satellites = SATELLITES_RAW.map(p => ({ x: CX + p.x * SC, y: CY + p.y * SC }))

/* ═══════════════════════════════════════════════════════
   ORBITAL ARC DEFINITIONS
═══════════════════════════════════════════════════════ */
const ARCS = [
  { from: 0, to: 4, curve: 200 },
  { from: 1, to: 3, curve: -180 },
  { from: 2, to: 5, curve: 220 },
  { from: 0, to: 5, curve: -250 },
  { from: 1, to: 4, curve: 160 },
  { from: 3, to: 5, curve: -200 },
]

/* ═══════════════════════════════════════════════════════
   LOGO NODE POSITIONS (compact final state)
═══════════════════════════════════════════════════════ */
const LOGO_MAP = [
  { x: -4, y: -76 }, { x: 24, y: -64 }, { x: 44, y: -52 }, { x: -36, y: -52 }, { x: -48, y: -32 },
  { x: -56, y: 40 }, { x: -24, y: 52 }, { x: 32, y: 60 }, { x: 12, y: 84 },
].map(p => ({ x: CX + p.x * SC, y: CY + p.y * SC }))

const LOGO_CAR = [
  { x: -16, y: -20 }, { x: 24, y: -20 }, { x: -44, y: -4 }, { x: 48, y: 4 },
  { x: 40, y: 20 }, { x: 24, y: 32 }, { x: -8, y: 28 }, { x: -40, y: 24 },
].map(p => ({ x: CX + p.x * SC, y: CY + p.y * SC }))

/* ═══════════════════════════════════════════════════════
   CAR SILHOUETTE (side-view)
═══════════════════════════════════════════════════════ */
const carSilPath = (() => {
  const pts = [
    { x: -60, y: 8 }, { x: -50, y: -2 }, { x: -35, y: -14 }, { x: -20, y: -20 }, { x: 0, y: -22 },
    { x: 20, y: -20 }, { x: 35, y: -14 }, { x: 50, y: -2 }, { x: 60, y: 8 }, { x: 60, y: 18 },
    { x: 50, y: 22 }, { x: 40, y: 22 }, { x: 35, y: 18 }, { x: 25, y: 18 }, { x: 20, y: 22 },
    { x: -20, y: 22 }, { x: -25, y: 18 }, { x: -35, y: 18 }, { x: -40, y: 22 }, { x: -50, y: 22 },
    { x: -60, y: 18 }, { x: -60, y: 8 },
  ].map(p => ({ x: CX + p.x * SC * 1.2, y: CY + p.y * SC * 1.2 }))
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z'
})()

/* ═══════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════ */
function lerp(a: number, b: number, t: number) { return a + (b - a) * t }
function clamp01(v: number) { return Math.max(0, Math.min(1, v)) }

function easeOutCubic(t: number) { return 1 - (1 - t) ** 3 }

/* ═══════════════════════════════════════════════════════
   COMPONENT
═══════════════════════════════════════════════════════ */
export default function SplashScreen({ navigation }: any) {
  // Phase visibility states
  const [showOutline, setShowOutline] = useState(false)
  const [showMesh, setShowMesh] = useState(false)
  const [showNetwork, setShowNetwork] = useState(false)
  const [showCarSil, setShowCarSil] = useState(false)
  const [showLogo, setShowLogo] = useState(false)
  const [showTitle, setShowTitle] = useState(false)
  const [showTagline, setShowTagline] = useState(false)
  const [networkExpand, setNetworkExpand] = useState(0)
  const [contractAmount, setContractAmount] = useState(0)

  // Animated values
  const outlineProgress = useSharedValue(0)
  const outlineOpacity = useSharedValue(0)
  const carIconOpacity = useSharedValue(0)
  const meshOpacity = useSharedValue(0)
  const networkOpacity = useSharedValue(0)
  const expandVal = useSharedValue(0)
  const carSilOpacity = useSharedValue(0)
  const contractVal = useSharedValue(0)
  const logoOpacity = useSharedValue(0)
  const titleOpacity = useSharedValue(0)
  const titleTranslateY = useSharedValue(20)
  const taglineOpacity = useSharedValue(0)
  const taglineTranslateY = useSharedValue(14)
  const fadeOutOpacity = useSharedValue(1)

  useEffect(() => {
    // Phase 1: Car icon appears (0-500ms)
    carIconOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) })

    // Phase 2: Outline draws (400-2600ms)
    setTimeout(() => setShowOutline(true), 300)
    outlineOpacity.value = withDelay(300, withTiming(1, { duration: 400 }))
    outlineProgress.value = withDelay(400, withTiming(1, {
      duration: 2200,
      easing: Easing.inOut(Easing.quad),
    }))

    // Phase 2 end: fade car icon
    carIconOpacity.value = withDelay(2800, withTiming(0, { duration: 700 }))

    // Phase 3: Mesh appears (2400-3400ms)
    setTimeout(() => setShowMesh(true), 2400)
    meshOpacity.value = withDelay(2400, withTiming(0.6, { duration: 1200 }))

    // Phase 4: Network expansion (3400-5000ms)
    setTimeout(() => {
      setShowNetwork(true)
      setNetworkExpand(1)
    }, 3400)
    networkOpacity.value = withDelay(3400, withTiming(1, { duration: 800 }))
    expandVal.value = withDelay(3400, withTiming(1, {
      duration: 1600,
      easing: Easing.out(Easing.cubic),
    }))

    // Phase 5: Car silhouette (5000-7000ms)
    setTimeout(() => setShowCarSil(true), 5000)
    carSilOpacity.value = withDelay(5000, withTiming(1, { duration: 1000 }))

    // Phase 6: Contraction (7000-8000ms)
    setTimeout(() => setContractAmount(1), 7000)
    contractVal.value = withDelay(7000, withTiming(1, {
      duration: 1200,
      easing: Easing.inOut(Easing.cubic),
    }))
    // Fade out network, mesh, outline, car sil
    meshOpacity.value = withDelay(7000, withTiming(0, { duration: 800 }))
    networkOpacity.value = withDelay(7000, withTiming(0, { duration: 1000 }))
    carSilOpacity.value = withDelay(7000, withTiming(0, { duration: 800 }))
    outlineOpacity.value = withDelay(7000, withTiming(0, { duration: 1000 }))

    // Logo appears (7800ms)
    setTimeout(() => setShowLogo(true), 7800)
    logoOpacity.value = withDelay(7800, withTiming(1, { duration: 1000 }))

    // Phase 7: Title (8200ms)
    setTimeout(() => setShowTitle(true), 8200)
    titleOpacity.value = withDelay(8200, withTiming(1, { duration: 1000 }))
    titleTranslateY.value = withDelay(8200, withTiming(0, {
      duration: 1000,
      easing: Easing.out(Easing.cubic),
    }))

    // Phase 8: Tagline (9000ms)
    setTimeout(() => setShowTagline(true), 9000)
    taglineOpacity.value = withDelay(9000, withTiming(1, { duration: 900 }))
    taglineTranslateY.value = withDelay(9000, withTiming(0, {
      duration: 900,
      easing: Easing.out(Easing.cubic),
    }))

    // Fade out + navigate (10200ms)
    fadeOutOpacity.value = withDelay(10200, withTiming(0, { duration: 800 }))
    const navTimer = setTimeout(() => {
      navigation.replace('Main')
    }, 11000)

    return () => clearTimeout(navTimer)
  }, [])

  // Animated styles
  const containerStyle = useAnimatedStyle(() => ({
    opacity: fadeOutOpacity.value,
  }))

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }))

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }))

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
  }))

  // Compute city positions based on expansion/contraction
  const getExpandedCities = () => {
    const ep = easeOutCubic(clamp01(networkExpand))
    const cp = clamp01(contractAmount)
    const blend = ep * (1 - cp)
    return CITIES.map(c => ({
      x: lerp(c.nx, c.ex, blend),
      y: lerp(c.ny, c.ey, blend),
      name: c.name,
    }))
  }

  const expandedCities = getExpandedCities()

  // Build arc paths
  const getArcPath = (fromIdx: number, toIdx: number, curve: number) => {
    const from = expandedCities[fromIdx]
    const to = expandedCities[toIdx]
    const mx = (from.x + to.x) / 2
    const my = (from.y + to.y) / 2
    const dx = to.x - from.x
    const dy = to.y - from.y
    const nx = -dy
    const ny = dx
    const len = Math.sqrt(nx * nx + ny * ny) || 1
    const ep = easeOutCubic(clamp01(networkExpand)) * (1 - clamp01(contractAmount))
    const cpx = mx + (nx / len) * curve * SC * ep * 0.4
    const cpy = my + (ny / len) * curve * SC * ep * 0.4
    return `M ${from.x} ${from.y} Q ${cpx} ${cpy} ${to.x} ${to.y}`
  }

  // Logo edges
  const logoMapEdges = [
    [0, 1], [0, 2], [1, 2], [1, 5], [2, 3], [3, 4], [4, 7], [5, 6], [5, 8], [6, 8], [7, 6], [7, 8],
  ]
  const logoCarEdges = [
    [0, 1], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 2], [2, 0],
  ]

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
        {/* Background gradient */}
        <Defs>
          <RadialGradient id="bgGrad" cx="50%" cy="42%" r="70%">
            <Stop offset="0%" stopColor="#171a20" />
            <Stop offset="40%" stopColor="#111318" />
            <Stop offset="100%" stopColor="#090b0e" />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={W} height={H} fill="url(#bgGrad)" />

        {/* ═══ PHASE 2: Tunisia outline ═══ */}
        {showOutline && (
          <G opacity={0.7}>
            {/* Full outline (copper) */}
            <Path
              d={tunisiaPathD}
              fill="none"
              stroke={C.copper}
              strokeWidth={2.5 * SC}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.7}
            />
            {/* Bright overlay */}
            <Path
              d={tunisiaPathD}
              fill="none"
              stroke={C.goldL}
              strokeWidth={1.2 * SC}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.4}
            />
          </G>
        )}

        {/* ═══ PHASE 3: Interior mesh ═══ */}
        {showMesh && (
          <G opacity={0.3}>
            {MESH_EDGES.map(([a, b], i) => (
              <Line
                key={`mesh-${i}`}
                x1={meshNodes[a].x} y1={meshNodes[a].y}
                x2={meshNodes[b].x} y2={meshNodes[b].y}
                stroke={C.meshFaint}
                strokeWidth={0.8 * SC}
              />
            ))}
            {meshNodes.map((n, i) => (
              <Circle
                key={`mnode-${i}`}
                cx={n.x} cy={n.y} r={2 * SC}
                fill={C.copper} opacity={0.3}
              />
            ))}
          </G>
        )}

        {/* ═══ PHASE 4-5: Network ═══ */}
        {showNetwork && (
          <G opacity={0.8}>
            {/* City-to-city edges */}
            {expandedCities.map((c, i) =>
              expandedCities.slice(i + 1).map((c2, j) => (
                <Line
                  key={`net-${i}-${j}`}
                  x1={c.x} y1={c.y} x2={c2.x} y2={c2.y}
                  stroke={C.amber} strokeWidth={0.8} opacity={0.15}
                />
              ))
            )}

            {/* Orbital arcs */}
            {ARCS.map((arc, i) => (
              <Path
                key={`arc-${i}`}
                d={getArcPath(arc.from, arc.to, arc.curve)}
                fill="none"
                stroke={C.amber}
                strokeWidth={1.2}
                opacity={0.2}
              />
            ))}

            {/* Satellite nodes */}
            {satellites.map((s, i) => {
              const ep = easeOutCubic(clamp01(networkExpand)) * (1 - clamp01(contractAmount))
              const sx = lerp(CX, s.x, ep)
              const sy = lerp(CY, s.y, ep)
              return (
                <G key={`sat-${i}`} opacity={clamp01(ep - 0.3) * 0.7}>
                  <Circle cx={sx} cy={sy} r={8 * SC} fill={C.amber} opacity={0.08} />
                  <Circle cx={sx} cy={sy} r={3 * SC} fill={C.goldL} opacity={0.7} />
                  <Line
                    x1={sx} y1={sy}
                    x2={expandedCities[i % CITIES.length].x}
                    y2={expandedCities[i % CITIES.length].y}
                    stroke={C.amber} strokeWidth={0.5} opacity={0.1}
                  />
                </G>
              )
            })}

            {/* City nodes with rings */}
            {expandedCities.map((c, i) => (
              <G key={`city-${i}`}>
                {/* Concentric rings */}
                <Circle cx={c.x} cy={c.y} r={18 * SC} fill="none"
                  stroke={C.amber} strokeWidth={1} opacity={0.12} />
                <Circle cx={c.x} cy={c.y} r={12 * SC} fill="none"
                  stroke={C.amber} strokeWidth={1} opacity={0.18} />
                {/* Glow */}
                <Circle cx={c.x} cy={c.y} r={8 * SC}
                  fill={C.amber} opacity={0.1} />
                {/* Core */}
                <Circle cx={c.x} cy={c.y} r={5 * SC}
                  fill={C.goldL} opacity={0.8} />
                <Circle cx={c.x} cy={c.y} r={2 * SC}
                  fill={C.white} opacity={0.9} />
              </G>
            ))}
          </G>
        )}

        {/* ═══ PHASE 5: Car silhouette ═══ */}
        {showCarSil && (
          <Path
            d={carSilPath}
            fill="none"
            stroke={C.gold}
            strokeWidth={2 * SC}
            opacity={0.8}
          />
        )}

        {/* ═══ PHASE 6: Logo (contracted) ═══ */}
        {showLogo && (
          <G opacity={1}>
            {/* Map route lines */}
            {logoMapEdges.map(([a, b], i) => (
              a < LOGO_MAP.length && b < LOGO_MAP.length ? (
                <Line
                  key={`lm-${i}`}
                  x1={LOGO_MAP[a].x} y1={LOGO_MAP[a].y}
                  x2={LOGO_MAP[b].x} y2={LOGO_MAP[b].y}
                  stroke={C.copper} strokeWidth={1.2 * SC} opacity={0.5}
                />
              ) : null
            ))}

            {/* Car outline */}
            {logoCarEdges.map(([a, b], i) => (
              a < LOGO_CAR.length && b < LOGO_CAR.length ? (
                <Line
                  key={`lc-${i}`}
                  x1={LOGO_CAR[a].x} y1={LOGO_CAR[a].y}
                  x2={LOGO_CAR[b].x} y2={LOGO_CAR[b].y}
                  stroke={C.copper} strokeWidth={2 * SC}
                />
              ) : null
            ))}

            {/* Orbital faint circles */}
            {[180, 260, 350].map((r, i) => (
              <Circle
                key={`orb-${i}`}
                cx={CX} cy={CY} r={r * SC}
                fill="none" stroke={C.copper}
                strokeWidth={0.8} opacity={0.06 - i * 0.015}
              />
            ))}

            {/* Map nodes */}
            {LOGO_MAP.map((n, i) => (
              <Circle key={`lmn-${i}`}
                cx={n.x} cy={n.y} r={3.5 * SC}
                fill={C.goldL}
              />
            ))}
            {/* Car nodes */}
            {LOGO_CAR.map((n, i) => (
              <Circle key={`lcn-${i}`}
                cx={n.x} cy={n.y} r={4 * SC}
                fill={C.copper}
              />
            ))}
          </G>
        )}
      </Svg>

      {/* ═══ City Labels (over SVG) ═══ */}
      {showNetwork && expandedCities.map((c, i) => (
        <Text
          key={`label-${i}`}
          style={[
            styles.cityLabel,
            { left: c.x + 14 * SC, top: c.y - 6 * SC },
          ]}
        >
          {c.name}
        </Text>
      ))}

      {/* ═══ PHASE 7: FI THNITEK Title ═══ */}
      {showTitle && (
        <Animated.View style={[styles.titleContainer, titleStyle]}>
          <Text style={styles.titleText}>FI THNITEK</Text>
        </Animated.View>
      )}

      {/* ═══ PHASE 8: Tagline ═══ */}
      {showTagline && (
        <Animated.View style={[styles.taglineContainer, taglineStyle]}>
          <Text style={styles.taglineText}>CARPOOLING TUNISIA</Text>
        </Animated.View>
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cityLabel: {
    position: 'absolute',
    fontSize: 11 * SC,
    fontWeight: '600',
    color: C.goldL,
    opacity: 0.7,
  },
  titleContainer: {
    position: 'absolute',
    bottom: H * 0.22,
    width: '100%',
    alignItems: 'center',
  },
  titleText: {
    fontSize: Math.min(48, W * 0.1),
    fontWeight: '900',
    letterSpacing: 6,
    color: C.copper,
    textShadowColor: 'rgba(212,148,60,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  taglineContainer: {
    position: 'absolute',
    bottom: H * 0.16,
    width: '100%',
    alignItems: 'center',
  },
  taglineText: {
    fontSize: Math.min(16, W * 0.035),
    fontWeight: '600',
    letterSpacing: 5,
    color: C.gold,
    textShadowColor: 'rgba(232,168,76,0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
})
