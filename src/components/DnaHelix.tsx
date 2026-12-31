import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function helixCurve(offset: number, turns: number, radius: number, height: number, steps = 200) {
  const points: THREE.Vector3[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = (t * turns + offset) * Math.PI * 2
    points.push(new THREE.Vector3(Math.cos(angle) * radius, (t - 0.5) * height, Math.sin(angle) * radius))
  }
  return new THREE.CatmullRomCurve3(points)
}

/** Анимированная 3D-двойная спираль ДНК с азотистыми основами */
function DnaRotation({ group, spinning }: { group: { readonly current: THREE.Group | null }, spinning: boolean }) {
  useFrame((_, delta) => {
    if (spinning && group.current) group.current.rotation.y += delta * 0.18
  })
  return null
}

export function DnaHelix({ spinning = true }: { spinning?: boolean }) {
  const group = useRef<THREE.Group>(null)
  const turns = 3.2
  const radius = 1.4
  const height = 9

  const rungs = useMemo(() => {
    const baseColors = ['#14E3C0', '#35BFFF', '#76F5DC', '#FFB45A', '#FF647C']
    const n = 16
    const data: { a: [number, number, number]; b: [number, number, number]; ca: string; cb: string }[] = []
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const angle = t * turns * Math.PI * 2
      const y = (t - 0.5) * height
      data.push({
        a: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        b: [Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius],
        ca: baseColors[i % baseColors.length],
        cb: baseColors[(i + 2) % baseColors.length],
      })
    }
    return data
  }, [turns, radius, height])


  return (
    <Canvas camera={{ position: [0, 0, 12], fov: 50 }} dpr={[1, 2]}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} />
      <directionalLight position={[-5, -3, -4]} intensity={0.5} color="#35BFFF" />
      <group ref={group}>
        <DnaRotation group={group} spinning={spinning} />
        {/* Сахарофосфатные цепи */}
        <mesh>
          <tubeGeometry args={[helixCurve(0, turns, radius, height), 200, 0.1, 8, false]} />
          <meshStandardMaterial color="#14E3C0" emissive="#14E3C0" emissiveIntensity={0.5} metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh>
          <tubeGeometry args={[helixCurve(Math.PI, turns, radius, height), 200, 0.1, 8, false]} />
          <meshStandardMaterial color="#35BFFF" emissive="#35BFFF" emissiveIntensity={0.5} metalness={0.3} roughness={0.4} />
        </mesh>

        {rungs.map((r, i) => (
          <group key={i}>
            {/* Азотистые основания */}
            <mesh position={r.a}>
              <sphereGeometry args={[0.22, 16, 16]} />
              <meshStandardMaterial color={r.ca} emissive={r.ca} emissiveIntensity={0.5} />
            </mesh>
            <mesh position={r.b}>
              <sphereGeometry args={[0.22, 16, 16]} />
              <meshStandardMaterial color={r.cb} emissive={r.cb} emissiveIntensity={0.5} />
            </mesh>
            {/* Водородные связи между основаниями */}
            <mesh
              position={[(r.a[0] + r.b[0]) / 2, r.a[1], (r.a[2] + r.b[2]) / 2]}
              rotation={[0, Math.atan2(r.b[2] - r.a[2], r.b[0] - r.a[0]), 0]}
            >
              <cylinderGeometry args={[0.035, 0.035, 3, 8]} />
              <meshStandardMaterial color="#76F5DC" transparent opacity={0.75} />
            </mesh>
          </group>
        ))}
      </group>
    </Canvas>
  )
}
