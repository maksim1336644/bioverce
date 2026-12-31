import { Suspense, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import * as THREE from 'three'

interface Organelle {
  name: string
  position: [number, number, number]
  color: string
  scale: number
  geometry: 'sphere' | 'box' | 'torus'
  desc: string
}

const ORGANELLES: Organelle[] = [
  { name: 'Ядро', position: [0, 0, 0], color: '#35BFFF', scale: 1.1, geometry: 'sphere', desc: 'Центр управления клеткой, содержит генетическую информацию' },
  { name: 'Ядрышко', position: [0.3, 0.2, 0.3], color: '#14E3C0', scale: 0.3, geometry: 'sphere', desc: 'Образует рибосомные субъединицы' },
  { name: 'Митохондрия', position: [-1.6, 0.5, 0.4], color: '#FFB45A', scale: 0.55, geometry: 'torus', desc: 'Энергетическая станция клетки, синтезирует АТФ' },
  { name: 'Хлоропласт', position: [1.5, -0.4, 0.5], color: '#14E3C0', scale: 0.6, geometry: 'sphere', desc: 'Органелла фотосинтеза (у растительных клеток)' },
  { name: 'Лизосома', position: [0.8, 1.2, -0.6], color: '#FF647C', scale: 0.35, geometry: 'sphere', desc: 'Переваривает вещества, поступающие в клетку' },
  { name: 'Эндоплазматическое ретикулум', position: [-0.8, -1.1, 0.8], color: '#8ea9c1', scale: 0.7, geometry: 'box', desc: 'Сетка путей для синтеза белков и липидов' },
]

function OrganelleMesh({ o, selected, onSelect }: { o: Organelle; selected: boolean; onSelect: (o: Organelle) => void }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (!ref.current) return
    const mat = ref.current.material as THREE.MeshStandardMaterial
    const base = selected ? 0.5 : 0.18
    const t = (performance.now() / 1200) % 1
    mat.emissiveIntensity = base + Math.sin(t * Math.PI * 2) * 0.1
  })
  return (
    <group position={o.position}>
      <mesh
        ref={ref}
        scale={o.scale}
        onClick={(e) => { e.stopPropagation(); onSelect(o) }}
      >
        {o.geometry === 'sphere' ? (
          <sphereGeometry args={[1, 32, 32]} />
        ) : o.geometry === 'box' ? (
          <boxGeometry args={[1.6, 0.6, 0.6]} />
        ) : (
          <torusGeometry args={[1, 0.35, 16, 32]} />
        )}
        <meshStandardMaterial
          color={o.color}
          transparent
          opacity={0.88}
          emissive={o.color}
          emissiveIntensity={0.18}
        />
      </mesh>
      {selected && (
        <Html position={[0, o.scale + 0.5, 0]} center distanceFactor={12} style={{ pointerEvents: 'none' }}>
          <div style={{
            background: 'rgba(8,19,33,0.92)',
            border: '1px solid #14E3C0',
            color: '#e6f4f0',
            padding: '6px 10px',
            borderRadius: '8px',
            fontSize: '12px',
            whiteSpace: 'normal',
            width: '220px',
          }}>
            <b style={{ color: '#14E3C0' }}>{o.name}</b>
            <p style={{ margin: '4px 0 0' }}>{o.desc}</p>
          </div>
        </Html>
      )}
    </group>
  )
}

function RotatingCell({ spin, children }: { spin: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (spin && ref.current) ref.current.rotation.y += delta * 0.25
  })
  return <group ref={ref}>{children}</group>
}

export function Cell3D() {
  const [selected, setSelected] = useState<Organelle | null>(null)
  const [spin, setSpin] = useState(true)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-300">Кликните по органелле, чтобы узнать её назначение. Поднимите/опустите, поверните мышью.</p>
        <button
          onClick={() => setSpin((s) => !s)}
          className="rounded-lg border border-ink-700 px-3 py-1.5 text-sm text-ink-300 hover:text-aqua"
        >
          {spin ? 'Стоп вращения' : 'Вращать'}
        </button>
      </div>

      <div className="h-[460px] w-full overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
        <Canvas camera={{ position: [0, 1.5, 7], fov: 45 }} dpr={[1, 2]}>
          <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 8, 5]} intensity={1.1} />
          <directionalLight position={[-5, -3, -3]} intensity={0.4} color="#35BFFF" />

          <RotatingCell spin={spin}>

            {/* Клеточная мембрана */}
            <mesh>
              <sphereGeometry args={[3.2, 48, 48]} />
              <meshStandardMaterial color="#14E3C0" transparent opacity={0.08} side={THREE.BackSide} wireframe />
            </mesh>

            {/* Плазматическая мембрана */}
            <mesh>
              <sphereGeometry args={[3.0, 48, 48]} />
              <meshStandardMaterial color="#35BFFF" transparent opacity={0.06} side={THREE.BackSide} />
            </mesh>

            {ORGANELLES.map((o) => (
              <OrganelleMesh key={o.name} o={o} selected={selected?.name === o.name} onSelect={setSelected} />
            ))}
          </RotatingCell>

          <OrbitControls enablePan={false} minDistance={4} maxDistance={14} />
          </Suspense>
        </Canvas>
      </div>

      {selected && (
        <div className="rounded-xl border border-aqua/40 bg-ink-800/60 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-aqua">{selected.name}</h3>
            <button onClick={() => setSelected(null)} className="text-ink-400 hover:text-err">✕</button>
          </div>
          <p className="mt-2 text-sm text-ink-200">{selected.desc}</p>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        {ORGANELLES.map((o) => (
          <button
            key={o.name}
            onClick={() => setSelected(o)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${selected?.name === o.name ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: o.color }} />
            {o.name}
          </button>
        ))}
      </div>
    </div>
  )
}
