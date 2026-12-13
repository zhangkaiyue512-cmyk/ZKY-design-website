import type { Simulation } from './original/engine.js'

// The original solver integrates Verlet particles. Apply torque as changes to
// velocity, then leave the rope, rigid card and eyelet constraints to the solver.
export function createPresentation(options: { idleMotion?: boolean } = {}) {
  let back = false
  let flipping = false
  let settled = false
  let idleEnabled = options.idleMotion !== false
  let idleBlend = 0
  let idleTime = 0
  let freeTime = 0
  let quietTime = 0
  let previousYaw = 0
  let initialized = false
  const reset = () => {
    freeTime = quietTime = idleBlend = 0
    settled = false
  }

  function step(sim: Simulation, dt: number, gravity: number, damping: number) {
    const frame = sim.cardFrame()
    const yaw = Math.atan2(frame.z[0], frame.z[2])
    const angle = yaw - previousYaw
    const yawRate = initialized ? Math.atan2(Math.sin(angle), Math.cos(angle)) / dt : 0
    previousYaw = yaw
    initialized = true

    if (sim.dragging) {
      reset()
      // The native torsion spring unwinds towards the currently selected side.
      sim.step(dt, gravity, damping, 0, 2.6, back ? Math.PI : 0)
      return
    }

    freeTime += dt
    if (settled) {
      idleTime += dt
      idleBlend = idleEnabled ? Math.min(1, idleBlend + dt / 1.2) : 0
    } else {
      idleBlend = 0
    }

    const ramp = Math.min(1, freeTime / .65)
    // Gentle resistance once settled lets the card hang and breathe naturally (~5-7s cycle)
    // instead of freezing stiff or micro-jittering.
    const restingDamp = idleEnabled && settled
    const resistance = restingDamp ? damping + 1.35 : damping + 5.75 * ramp
    const target = back ? Math.PI : 0
    const turn = Math.max(-Math.PI, Math.min(Math.PI, target - sim.yaw))
    const yawGain = flipping ? 78 : restingDamp ? 24 : 55
    const yawDamp = flipping ? 14 : restingDamp ? 4.8 : 7
    const ay = yawGain * turn - yawDamp * yawRate

    // Subtle fore-aft breathing pitch (±0.5°–0.9° on a ~6s period) during idle rest.
    const pitchBias = restingDamp ? idleBlend * 0.012 * Math.sin(idleTime * 1.05 + 0.4) : 0
    const ax = -(frame.y[2] - pitchBias) * (restingDamp ? 26 : 37)
    const az = frame.y[0] * (restingDamp ? 26 : 37)
    const dt2 = dt * dt
    const centerPull = restingDamp ? 0.8 : ramp * 8

    for (let i = sim.card0; i < sim.n; i++) {
      const k = i * 3
      const x = sim.pos[k] - frame.center[0]
      const y = sim.pos[k + 1] - frame.center[1]
      const z = sim.pos[k + 2] - frame.center[2]
      const balance = (i === sim.card0 + 5 ? gravity : -gravity / 18.6) * Math.exp(dt * (resistance + .9))
      sim.prev[k] -= (ay * z - az * y - centerPull * frame.center[0]) * dt2
      sim.prev[k + 1] -= (az * x - ax * z + balance) * dt2
      sim.prev[k + 2] -= (ax * y - ay * x - centerPull * frame.center[2]) * dt2
    }

    // Native Framer dual-frequency idle sway calibrated for subtle ±0.5°–1.5° swing.
    const idle = restingDamp ? idleBlend * 0.48 : 0
    sim.step(dt, gravity, resistance, idle, 0)

    if (!settled) {
      if (sim.energy() < .00009 && alignment(sim) < .8 && Math.abs(sim.feedVel) < .002) {
        quietTime += dt
        if (quietTime >= .16) {
          settled = true
          flipping = false
        }
      } else {
        quietTime = 0
      }
    }
  }

  function alignment(sim: Simulation) {
    const frame = sim.cardFrame()
    const sign = back ? -1 : 1
    const trace = sign * (frame.x[0] + frame.z[2]) + frame.y[1]
    return Math.acos(Math.min(1, Math.max(-1, (trace - 1) / 2))) * 180 / Math.PI
  }

  return {
    step,
    alignment,
    flip() {
      back = !back
      flipping = true
      reset()
    },
    release() {
      flipping = false
      reset()
    },
    setIdleMotion(enabled: boolean) {
      idleEnabled = enabled
      if (!enabled) idleBlend = 0
    },
    keepAlive(sim: Simulation) {
      if (sim.dragging || !settled) return true
      return idleEnabled
    },
    get flipping() {
      return flipping
    },
    get settled() {
      return settled
    },
  }
}
