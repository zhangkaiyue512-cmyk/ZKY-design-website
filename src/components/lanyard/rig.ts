import { Quaternion, Vector3 } from 'three'
import type { useRapier } from '@react-three/rapier'
import { badge, hookTop, hookBottom, slotY } from './model'

export const anchorY = 8.1
export const segments = 13
export const physicsStep = 1 / 120
export const zero = { x: 0, y: 0, z: 0 }

type Rapier = ReturnType<typeof useRapier>['rapier']
export type World = ReturnType<typeof useRapier>['world']
export type Body = ReturnType<World['createRigidBody']>
const webbingLength = 4.976

export function makeRig(world: World, rapier: Rapier) {
  const { RigidBodyDesc, JointData, ColliderDesc } = rapier
  const linkLength = webbingLength / segments
  const restingLength = (webbingLength + .067) / segments
  const anchor = world.createRigidBody(RigidBodyDesc.fixed().setTranslation(0, anchorY, 0))
  const links: Body[] = [anchor]
  const attachWebbing = (from: Body, to: Body, end = zero) => {
    // The spring represents the weave under load. The rope sets its extension limit.
    world.createImpulseJoint(JointData.spring(linkLength - .019, 1220, 78, zero, end), from, to, true)
    world.createImpulseJoint(JointData.rope(linkLength * 1.38, zero, end), from, to, true)
  }

  for (let i = 1; i < segments; i++) {
    const point = world.createRigidBody(
      RigidBodyDesc.dynamic().setTranslation(0, anchorY - i * restingLength, 0)
        .setAdditionalMass(.053).setLinearDamping(.63),
    )
    attachWebbing(links[i - 1], point)
    links.push(point)
  }

  const claspY = anchorY - segments * restingLength - hookTop
  const clasp = world.createRigidBody(RigidBodyDesc.dynamic().setTranslation(0, claspY, 0).setLinearDamping(.69).setAngularDamping(3.1))
  world.createCollider(ColliderDesc.cuboid(.18, .42, .072).setMass(.24).setSensor(true), clasp)
  attachWebbing(links[links.length - 1], clasp, { x: 0, y: hookTop, z: 0 })

  const card = world.createRigidBody(
    RigidBodyDesc.dynamic().setTranslation(0, claspY + hookBottom - slotY, 0)
      .setLinearDamping(.67).setAngularDamping(1.42).setCcdEnabled(true),
  )
  world.createCollider(ColliderDesc.cuboid(badge.width / 2, badge.height / 2, badge.thickness / 2).setMass(1.12).setSensor(true), card)
  world.createImpulseJoint(JointData.spherical({ x: 0, y: hookBottom, z: 0 }, { x: 0, y: slotY, z: 0 }), clasp, card, true)
  return { card, clasp, links, moving: [card, clasp, ...links.slice(1)] }
}

type Rig = ReturnType<typeof makeRig>
const yAxis = new Vector3(0, 1, 0)
const tau = Math.PI * 2
const norm = (v: { x: number; y: number; z: number }) => Math.hypot(v.x, v.y, v.z)

export function createPoseControl(rig: Rig, reduced: boolean) {
  const { card, clasp, moving } = rig
  const goal = new Quaternion()
  const localYaw = new Quaternion()
  const current = new Quaternion()
  const error = new Quaternion()
  const inertia = new Vector3()
  const angular = new Vector3()
  let state: 'resting' | 'dragging' | 'settling' | 'flipping' = 'resting'
  let back = false
  let yaw = 0
  let fromYaw = 0
  let toYaw = 0
  let age = 0
  let quiet = 0
  let alignment = 0
  const duration = reduced ? .38 : .76
  // The assembly starts aligned. After interaction, only low-energy bodies may sleep.
  for (const body of moving) body.sleep()

  function wake() {
    age = 0
    quiet = 0
    for (const body of moving) body.wakeUp()
  }

  function aim(screen: Quaternion) {
    return goal.copy(screen).multiply(localYaw.setFromAxisAngle(yAxis, yaw))
  }

  function align(body: Body, target: Quaternion, strength: number, damping: number, principal: [number, number, number]) {
    current.copy(body.rotation())
    error.copy(current).invert().multiply(target)
    const sign = error.w < 0 ? -1 : 1
    const errorScale = norm(error)
    const angle = errorScale > 1e-6 ? 2 * Math.atan2(errorScale, Math.abs(error.w)) / errorScale : 2
    angular.copy(body.angvel()).applyQuaternion(current.invert())
    inertia.set(
      (error.x * angle * sign * strength - angular.x * damping) * principal[0],
      (error.y * angle * sign * strength - angular.y * damping) * principal[1],
      (error.z * angle * sign * strength - angular.z * damping) * principal[2],
    ).applyQuaternion(current.invert()).multiplyScalar(physicsStep)
    body.applyTorqueImpulse(inertia, true)
  }

  return {
    get state() { return state },
    get alignment() { return alignment },
    grab() {
      wake()
      state = 'dragging'
      card.setLinearDamping(.67)
      card.setAngularDamping(1.42)
      clasp.setLinearDamping(.69)
      clasp.setAngularDamping(3.1)
      for (const link of rig.links.slice(1)) link.setLinearDamping(.63)
    },
    release() {
      age = 0
      state = 'settling'
      yaw = toYaw
    },
    flip() {
      wake()
      back = !back
      state = 'flipping'
      fromYaw = yaw
      const next = back ? Math.PI : 0
      // Stay on the short arc when the requested face changes mid-turn.
      let delta = ((next - yaw) % tau + tau) % tau
      if (delta > Math.PI + 1e-6) delta -= tau
      toYaw = yaw + delta
      clasp.applyTorqueImpulse({ x: .003, y: delta * .009, z: -.007 }, true)
      card.applyImpulse({ x: .12 * Math.sign(delta), y: .02, z: .05 }, true)
    },
    beforeStep(screen: Quaternion) {
      if (state === 'resting' || state === 'dragging') return
      age += physicsStep
      if (state === 'flipping') {
        const t = Math.min(1, age / duration)
        yaw = fromYaw + (toYaw - fromYaw) * (t * t * (3 - 2 * t))
        if (t === 1) state = 'settling'
      }

      // Allow the release to swing before the low-frequency return takes over.
      const blend = Math.max(0, Math.min(1, (age - .20) / .88))
      for (const body of moving) {
        body.setLinearDamping(.67 + blend * 6.5)
        if (blend > 0) {
          const pos = body.translation()
          const impulse = body.mass() * physicsStep * 22 * blend
          body.applyImpulse({ x: -pos.x * impulse, y: 0, z: -pos.z * impulse }, true)
        }
        const v = body.linvel()
        const upwardLimit = 3 - blend
        if (v.y > upwardLimit) body.setLinvel({ ...v, y: upwardLimit }, false)
      }
      card.setAngularDamping(.15)
      align(card, aim(screen), state === 'flipping' ? 138 : 35 + 80 * blend, state === 'flipping' ? 20 : 8 + 13 * blend, [1.95, 1.01, 2.95])
      align(clasp, screen, 35 + 85 * blend, 8 + 14 * blend, [.015, .003, .017])
    },
    afterStep(screen: Quaternion) {
      if (state === 'resting') return
      alignment = current.copy(card.rotation()).angleTo(aim(screen))
      if (state !== 'settling') return
      const stopped = alignment < .004 &&
        card.translation().y < .45 &&
        moving.every(body => norm(body.linvel()) < .039 && norm(body.angvel()) < .036)
      quiet = stopped ? quiet + physicsStep : 0
      if (quiet >= .25) {
        for (const body of moving) body.sleep()
        state = 'resting'
      }
    },
  }
}
