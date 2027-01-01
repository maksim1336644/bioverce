import { Component, useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function helixCurve(offset: number, turns: number, radius: number, height: number, steps = 200) {
  const points: THREE.Vector3[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = (-t * turns + offset) * Math.PI * 2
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

const staticDna = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20300%22%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M40%2015h120%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M42.93660902229079%2024h114.12678195541842%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M51.45898033750315%2033h97.0820393249937%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M64.73288486245161%2042h70.53423027509677%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M81.45898033750315%2051h37.082039324993694%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M100%2060h7.34788079488412e-15%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M118.54101966249684%2069h-37.08203932499368%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M135.2671151375484%2078h-70.53423027509676%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M148.54101966249684%2087h-97.08203932499369%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M157.06339097770922%2096h-114.12678195541842%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M160%20105h-120%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M157.06339097770922%20114h-114.12678195541845%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M148.54101966249686%20123h-97.0820393249937%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M135.2671151375484%20132h-70.53423027509679%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M118.54101966249685%20141h-37.08203932499371%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M100.00000000000001%20150h-2.2043642384652355e-14%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M81.45898033750316%20159h37.082039324993666%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M64.73288486245163%20168h70.53423027509675%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M51.45898033750316%20177h97.08203932499369%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M42.93660902229079%20186h114.12678195541842%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M40%20195h120%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M42.93660902229078%20204h114.12678195541844%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M51.458980337503114%20213h97.08203932499377%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M64.7328848624516%20222h70.5342302750968%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M81.45898033750314%20231h37.08203932499373%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M99.99999999999999%20240h3.6739403974420595e-14%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M118.54101966249682%20249h-37.08203932499365%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M135.2671151375484%20258h-70.53423027509675%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M148.54101966249684%20267h-97.08203932499367%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M157.06339097770922%20276h-114.12678195541841%22%2F%3E%3Cpath%20stroke%3D%22%2376F5DC%22%20stroke-width%3D%222%22%20opacity%3D%22.55%22%20d%3D%22M160%20285h-120%22%2F%3E%3Cpolyline%20fill%3D%22none%22%20stroke%3D%22%2314E3C0%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%20points%3D%22160.0%2C15%20159.8%2C17.25%20159.3%2C19.5%20158.3%2C21.75%20157.1%2C24%20155.4%2C26.25%20153.5%2C28.5%20151.2%2C30.75%20148.5%2C33%20145.6%2C35.25%20142.4%2C37.5%20139.0%2C39.75%20135.3%2C42%20131.3%2C44.25%20127.2%2C46.5%20123.0%2C48.75%20118.5%2C51%20114.0%2C53.25%20109.4%2C55.5%20104.7%2C57.75%20100.0%2C60%2095.3%2C62.25%2090.6%2C64.5%2086.0%2C66.75%2081.5%2C69%2077.0%2C71.25%2072.8%2C73.5%2068.7%2C75.75%2064.7%2C78%2061.0%2C80.25%2057.6%2C82.5%2054.4%2C84.75%2051.5%2C87%2048.8%2C89.25%2046.5%2C91.5%2044.6%2C93.75%2042.9%2C96%2041.7%2C98.25%2040.7%2C100.5%2040.2%2C102.75%2040.0%2C105%2040.2%2C107.25%2040.7%2C109.5%2041.7%2C111.75%2042.9%2C114%2044.6%2C116.25%2046.5%2C118.5%2048.8%2C120.75%2051.5%2C123%2054.4%2C125.25%2057.6%2C127.5%2061.0%2C129.75%2064.7%2C132%2068.7%2C134.25%2072.8%2C136.5%2077.0%2C138.75%2081.5%2C141%2086.0%2C143.25%2090.6%2C145.5%2095.3%2C147.75%20100.0%2C150%20104.7%2C152.25%20109.4%2C154.5%20114.0%2C156.75%20118.5%2C159%20123.0%2C161.25%20127.2%2C163.5%20131.3%2C165.75%20135.3%2C168%20139.0%2C170.25%20142.4%2C172.5%20145.6%2C174.75%20148.5%2C177%20151.2%2C179.25%20153.5%2C181.5%20155.4%2C183.75%20157.1%2C186%20158.3%2C188.25%20159.3%2C190.5%20159.8%2C192.75%20160.0%2C195%20159.8%2C197.25%20159.3%2C199.5%20158.3%2C201.75%20157.1%2C204%20155.4%2C206.25%20153.5%2C208.5%20151.2%2C210.75%20148.5%2C213%20145.6%2C215.25%20142.4%2C217.5%20139.0%2C219.75%20135.3%2C222%20131.3%2C224.25%20127.2%2C226.5%20123.0%2C228.75%20118.5%2C231%20114.0%2C233.25%20109.4%2C235.5%20104.7%2C237.75%20100.0%2C240%2095.3%2C242.25%2090.6%2C244.5%2086.0%2C246.75%2081.5%2C249%2077.0%2C251.25%2072.8%2C253.5%2068.7%2C255.75%2064.7%2C258%2061.0%2C260.25%2057.6%2C262.5%2054.4%2C264.75%2051.5%2C267%2048.8%2C269.25%2046.5%2C271.5%2044.6%2C273.75%2042.9%2C276%2041.7%2C278.25%2040.7%2C280.5%2040.2%2C282.75%2040.0%2C285%22%2F%3E%3Cpolyline%20fill%3D%22none%22%20stroke%3D%22%2335BFFF%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%20points%3D%2240.0%2C15%2040.2%2C17.25%2040.7%2C19.5%2041.7%2C21.75%2042.9%2C24%2044.6%2C26.25%2046.5%2C28.5%2048.8%2C30.75%2051.5%2C33%2054.4%2C35.25%2057.6%2C37.5%2061.0%2C39.75%2064.7%2C42%2068.7%2C44.25%2072.8%2C46.5%2077.0%2C48.75%2081.5%2C51%2086.0%2C53.25%2090.6%2C55.5%2095.3%2C57.75%20100.0%2C60%20104.7%2C62.25%20109.4%2C64.5%20114.0%2C66.75%20118.5%2C69%20123.0%2C71.25%20127.2%2C73.5%20131.3%2C75.75%20135.3%2C78%20139.0%2C80.25%20142.4%2C82.5%20145.6%2C84.75%20148.5%2C87%20151.2%2C89.25%20153.5%2C91.5%20155.4%2C93.75%20157.1%2C96%20158.3%2C98.25%20159.3%2C100.5%20159.8%2C102.75%20160.0%2C105%20159.8%2C107.25%20159.3%2C109.5%20158.3%2C111.75%20157.1%2C114%20155.4%2C116.25%20153.5%2C118.5%20151.2%2C120.75%20148.5%2C123%20145.6%2C125.25%20142.4%2C127.5%20139.0%2C129.75%20135.3%2C132%20131.3%2C134.25%20127.2%2C136.5%20123.0%2C138.75%20118.5%2C141%20114.0%2C143.25%20109.4%2C145.5%20104.7%2C147.75%20100.0%2C150%2095.3%2C152.25%2090.6%2C154.5%2086.0%2C156.75%2081.5%2C159%2077.0%2C161.25%2072.8%2C163.5%2068.7%2C165.75%2064.7%2C168%2061.0%2C170.25%2057.6%2C172.5%2054.4%2C174.75%2051.5%2C177%2048.8%2C179.25%2046.5%2C181.5%2044.6%2C183.75%2042.9%2C186%2041.7%2C188.25%2040.7%2C190.5%2040.2%2C192.75%2040.0%2C195%2040.2%2C197.25%2040.7%2C199.5%2041.7%2C201.75%2042.9%2C204%2044.6%2C206.25%2046.5%2C208.5%2048.8%2C210.75%2051.5%2C213%2054.4%2C215.25%2057.6%2C217.5%2061.0%2C219.75%2064.7%2C222%2068.7%2C224.25%2072.8%2C226.5%2077.0%2C228.75%2081.5%2C231%2086.0%2C233.25%2090.6%2C235.5%2095.3%2C237.75%20100.0%2C240%20104.7%2C242.25%20109.4%2C244.5%20114.0%2C246.75%20118.5%2C249%20123.0%2C251.25%20127.2%2C253.5%20131.3%2C255.75%20135.3%2C258%20139.0%2C260.25%20142.4%2C262.5%20145.6%2C264.75%20148.5%2C267%20151.2%2C269.25%20153.5%2C271.5%20155.4%2C273.75%20157.1%2C276%20158.3%2C278.25%20159.3%2C280.5%20159.8%2C282.75%20160.0%2C285%22%2F%3E%3C%2Fsvg%3E"

class DnaBoundary extends Component<{ spinning?: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <img src={staticDna} alt="Двойная спираль ДНК" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      : <DnaScene {...this.props} />
  }
}

export function DnaHelix(props: { spinning?: boolean }) {
  return <DnaBoundary {...props} />
}

function DnaScene({ spinning = true }: { spinning?: boolean }) {
  const group = useRef<THREE.Group>(null)
  const turns = 3.2
  const radius = 1.4
  const height = 9

  const rungs = useMemo(() => {
    const baseColors = ['#14E3C0', '#35BFFF', '#76F5DC', '#FFB45A', '#FF647C']
    const n = 33
    const data: { a: [number, number, number]; b: [number, number, number]; ca: string; cb: string }[] = []
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const angle = -t * turns * Math.PI * 2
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
          <tubeGeometry args={[helixCurve(0.5, turns, radius, height), 200, 0.1, 8, false]} />
          <meshStandardMaterial color="#35BFFF" emissive="#35BFFF" emissiveIntensity={0.5} metalness={0.3} roughness={0.4} />
        </mesh>

        {rungs.map((r, i) => (
          <group key={i}>
            {/* Азотистые основания */}
            <mesh position={r.a}>
              <sphereGeometry args={[0.14, 16, 16]} />
              <meshStandardMaterial color={r.ca} emissive={r.ca} emissiveIntensity={0.5} />
            </mesh>
            <mesh position={r.b}>
              <sphereGeometry args={[0.14, 16, 16]} />
              <meshStandardMaterial color={r.cb} emissive={r.cb} emissiveIntensity={0.5} />
            </mesh>
            {/* Водородные связи между основаниями */}
            <mesh
              position={[(r.a[0] + r.b[0]) / 2, r.a[1], (r.a[2] + r.b[2]) / 2]}
              rotation={[0, -Math.atan2(r.a[2], r.a[0]), Math.PI / 2]}
            >
              <cylinderGeometry args={[0.035, 0.035, radius * 2, 8]} />
              <meshStandardMaterial color="#76F5DC" transparent opacity={0.75} />
            </mesh>
          </group>
        ))}
      </group>
    </Canvas>
  )
}
