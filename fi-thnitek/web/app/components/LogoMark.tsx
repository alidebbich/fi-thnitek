import React from 'react'

interface LogoMarkProps {
  size?: number
  backgroundColor?: string
  brandColor?: string
  accentColor?: string
  className?: string
  showBackground?: boolean
}

export default function LogoMark({
  size = 100,
  backgroundColor = '#18191C',
  brandColor = '#DE7E51',
  accentColor = '#F2D8A7',
  className = '',
  showBackground = true,
}: LogoMarkProps) {

  const GlowingNode = ({ cx, cy, isCarNode = false }: { cx: number, cy: number, isCarNode?: boolean }) => (
    <g>
      <circle cx={cx} cy={cy} r={isCarNode ? 8 : 6} fill={brandColor} opacity={0.1} />
      <circle cx={cx} cy={cy} r={isCarNode ? 5 : 4} fill={brandColor} opacity={0.3} />
      <circle cx={cx} cy={cy} r={isCarNode ? 3 : 2.5} fill={accentColor} opacity={0.6} />
      <circle cx={cx} cy={cy} r={isCarNode ? 1.5 : 1} fill="#FFFFFF" />
    </g>
  )

  const RouteLine = ({ x1, y1, x2, y2, isCar = false }: any) => (
    <line 
      x1={x1} y1={y1} x2={x2} y2={y2} 
      stroke={isCar ? brandColor : '#EAA57D'} 
      strokeWidth={isCar ? 2 : 1} 
      strokeLinecap="round" 
      opacity={isCar ? 1 : 0.4}
    />
  )

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {showBackground && (
        <circle cx={50} cy={50} r={50} fill={backgroundColor} />
      )}

      {/* --- CAR SHAPE NEGATIVE SPACE FILL --- */}
      <polygon 
        points="42,40 62,40 74,52 70,60 62,66 46,64 30,62 28,48" 
        fill={brandColor} 
        opacity={0.08} 
      />

      {/* --- MAP ROUTE LINES --- */}
      <RouteLine x1={48} y1={12} x2={62} y2={18} />
      <RouteLine x1={48} y1={12} x2={32} y2={24} />
      <RouteLine x1={62} y1={18} x2={72} y2={24} />
      <RouteLine x1={62} y1={18} x2={42} y2={40} />
      <RouteLine x1={72} y1={24} x2={62} y2={40} />
      <RouteLine x1={32} y1={24} x2={26} y2={34} />
      <RouteLine x1={26} y1={34} x2={28} y2={48} />
      <RouteLine x1={26} y1={34} x2={42} y2={40} />
      <RouteLine x1={30} y1={62} x2={22} y2={70} />
      <RouteLine x1={22} y1={70} x2={38} y2={76} />
      <RouteLine x1={62} y1={66} x2={38} y2={76} />
      <RouteLine x1={62} y1={66} x2={66} y2={80} />
      <RouteLine x1={66} y1={80} x2={56} y2={92} />
      <RouteLine x1={38} y1={76} x2={56} y2={92} />

      {/* --- CAR OUTLINE LINES --- */}
      <RouteLine x1={42} y1={40} x2={62} y2={40} isCar={true} />
      <RouteLine x1={62} y1={40} x2={74} y2={52} isCar={true} />
      <RouteLine x1={74} y1={52} x2={70} y2={60} isCar={true} />
      <RouteLine x1={70} y1={60} x2={62} y2={66} isCar={true} />
      <RouteLine x1={62} y1={66} x2={46} y2={64} isCar={true} />
      <RouteLine x1={46} y1={64} x2={30} y2={62} isCar={true} />
      <RouteLine x1={30} y1={62} x2={28} y2={48} isCar={true} />
      <RouteLine x1={28} y1={48} x2={42} y2={40} isCar={true} />

      {/* --- NODES --- */}
      <GlowingNode cx={48} cy={12} />
      <GlowingNode cx={62} cy={18} />
      <GlowingNode cx={72} cy={24} />
      <GlowingNode cx={32} cy={24} />
      <GlowingNode cx={26} cy={34} />
      <GlowingNode cx={22} cy={70} />
      <GlowingNode cx={38} cy={76} />
      <GlowingNode cx={66} cy={80} />
      <GlowingNode cx={56} cy={92} />

      {/* Car Nodes */}
      <GlowingNode cx={42} cy={40} isCarNode={true} />
      <GlowingNode cx={62} cy={40} isCarNode={true} />
      <GlowingNode cx={28} cy={48} isCarNode={true} />
      <GlowingNode cx={74} cy={52} isCarNode={true} />
      <GlowingNode cx={70} cy={60} isCarNode={true} />
      <GlowingNode cx={62} cy={66} isCarNode={true} />
      <GlowingNode cx={46} cy={64} isCarNode={true} />
      <GlowingNode cx={30} cy={62} isCarNode={true} />

    </svg>
  )
}
