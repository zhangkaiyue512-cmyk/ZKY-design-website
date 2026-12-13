import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, ExtrudeGeometry, Path, PMREMGenerator, Shape, ShapeGeometry, type CatmullRomCurve3, type Quaternion, type Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export const badge = { width: 3.29, height: 4.57, thickness: .076, radius: .24, hole: .108 }
export const hookTop = .41
export const hookBottom = -.51
export const slotY = badge.height / 2 - .27
const ribbonSamples = 48

function cardOutline() {
  const left = -badge.width / 2
  const right = badge.width / 2
  const bottom = -badge.height / 2
  const top = badge.height / 2
  const r = badge.radius
  const outline = new Shape()
  outline.moveTo(left + r, bottom)
  outline.lineTo(right - r, bottom)
  outline.quadraticCurveTo(right, bottom, right, bottom + r)
  outline.lineTo(right, top - r)
  outline.quadraticCurveTo(right, top, right - r, top)
  outline.lineTo(left + r, top)
  outline.quadraticCurveTo(left, top, left, top - r)
  outline.lineTo(left, bottom + r)
  outline.quadraticCurveTo(left, bottom, left + r, bottom)
  const hole = new Path()
  hole.absarc(0, slotY, badge.hole, 0, Math.PI * 2, true)
  outline.holes.push(hole)
  return outline
}

export function cardMeshes() {
  const surface = new ShapeGeometry(cardOutline(), 24)
  const positions = surface.getAttribute('position')
  const uv = surface.getAttribute('uv')
  for (let i = 0; i < positions.count; i++) {
    uv.setXY(i, positions.getX(i) / badge.width + .5, positions.getY(i) / badge.height + .5)
  }
  const edge = new ExtrudeGeometry(cardOutline(), {
    depth: badge.thickness - .016, bevelEnabled: true, bevelSegments: 2, bevelSize: .008, bevelThickness: .008, curveSegments: 18,
  })
  edge.translate(0, 0, -(badge.thickness - .016) / 2)
  return { surface, edge }
}

export function makeRibbon() {
  const geometry = new BufferGeometry()
  const positions = new Float32Array((ribbonSamples + 1) * 12)
  const uv = new Float32Array((ribbonSamples + 1) * 8)
  const indices: number[] = []
  for (let i = 0; i < ribbonSamples; i++) {
    const index = i * 4
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4
      indices.push(index + side, index + 4 + side, index + next, index + next, index + 4 + side, index + 4 + next)
    }
  }
  geometry.setIndex(indices)
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new BufferAttribute(uv, 2))
  return geometry
}

export function drawRibbon(geometry: BufferGeometry, curve: CatmullRomCurve3, hand: Quaternion, scratch: Vector3[]) {
  const [point, tangent, across, depth, vertex] = scratch
  const positions = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  const length = curve.getLength()
  const limits = [
    [-.233, .014], [.233, .014], [.233, -.014], [-.233, -.014],
  ]
  for (let i = 0; i <= ribbonSamples; i++) {
    const t = i / ribbonSamples
    curve.getPoint(t, point)
    curve.getTangent(t, tangent)
    across.set(1, 0, 0).applyQuaternion(hand)
    across.lerp(vertex.set(1, 0, 0), (1 - t) * .7)
    across.addScaledVector(tangent, -across.dot(tangent)).normalize()
    depth.crossVectors(tangent, across).normalize()
    for (let side = 0; side < 4; side++) {
      const [x, z] = limits[side]
      vertex.copy(point).addScaledVector(across, x).addScaledVector(depth, z)
      positions.setXYZ(i * 4 + side, vertex.x, vertex.y, vertex.z)
      uv.setXY(i * 4 + side, x < 0 ? 0 : 1, (1 - t) * length / .95 + .2)
    }
  }
  positions.needsUpdate = true
  uv.needsUpdate = true
  geometry.computeVertexNormals()
}

export function Studio() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const generator = new PMREMGenerator(gl)
    const studio = new RoomEnvironment()
    const reflection = generator.fromScene(studio, .07)
    scene.environment = reflection.texture
    scene.environmentIntensity = .50
    return () => {
      scene.environment = null
      reflection.dispose()
      studio.dispose()
      generator.dispose()
    }
  }, [gl, scene])
  return (
    <>
      <ambientLight intensity={.43} />
      <directionalLight color="#f5f8ff" position={[-3, 5, 7]} intensity={1.44} />
      <directionalLight color="#e15b3c" position={[4, -2, -4]} intensity={1.14} />
    </>
  )
}

export function WebbingHardware() {
  const ferrule = useMemo(() => new RoundedBoxGeometry(.5, .214, .143, 3, .025), [])
  const rib = useMemo(() => new RoundedBoxGeometry(.422, .014, .016, 2, .006), [])
  useEffect(() => () => { ferrule.dispose(); rib.dispose() }, [ferrule, rib])
  return (
    <>
      <mesh geometry={ferrule} position={[0, .316, 0]}>
        <meshPhysicalMaterial color="#1a1a1e" roughness={.43} metalness={.6} clearcoat={.42} />
      </mesh>
      {[.266, .308, .35].map(y => (
        <mesh key={y} geometry={rib} position={[0, y, .071]}>
          <meshStandardMaterial color="#292a30" roughness={.41} metalness={.72} />
        </mesh>
      ))}
      <mesh position={[0, .225, 0]} rotation={[0, .25, 0]} scale={[.81, 1.08, 1]}>
        <torusGeometry args={[.077, .025, 20, 44]} />
        <meshPhysicalMaterial color="#303139" metalness={.92} roughness={.22} />
      </mesh>
      <mesh position={[0, -.069, 0]} rotation={[.065, -.41, .035]} scale={[.52, 1.63, 1]}>
        <torusGeometry args={[.188, .044, 24, 64]} />
        <meshPhysicalMaterial color="#292a32" metalness={.94} roughness={.19} clearcoat={.7} clearcoatRoughness={.12} />
      </mesh>
      <mesh position={[0, -.421, .022]} rotation={[-.11, .24, 0]} scale={[.99, .94, 1]}>
        <torusGeometry args={[.129, .027, 24, 56]} />
        <meshStandardMaterial color="#272b31" metalness={.91} roughness={.19} />
      </mesh>
    </>
  )
}
