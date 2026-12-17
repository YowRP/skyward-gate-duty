import { radio } from './radio.js'

export function audio(opt) {
  let ctx,
    bus,
    step = 0,
    job,
    voice
  const note = (hz, delay, duration, gain = 0.039, type = 'sine') => {
    if (!ctx || !opt.audio) return
    const t = ctx.currentTime + delay,
      osc = ctx.createOscillator(),
      amp = ctx.createGain()
    osc.type = type
    osc.frequency.value = hz
    osc.connect(amp)
    amp.connect(bus)
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.025)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.start(t)
    osc.stop(t + duration + 0.01)
  }
  const b1 = radio(note)
  let urgent = false
  function pulse() {
    for (let i = 0; i < 8; i++) {
      const frequency = [146.83, 220, 293.66, 329.63, 174.61, 220, 261.63, 220][i]
      note(frequency, i * 0.425, 0.47, 0.056, 'triangle')
      note(frequency * 2, i * 0.425, 0.68, i % 2 ? 0.018 : 0.036)
    }
  }
  function phrase() {
    if (!opt.audio || document.hidden || b1.live || ctx.state === 'suspended') return
    if (urgent) return pulse()
    const melody = [
      [50, 57, 64, 66, 69],
      [47, 54, 62, 66, 73],
      [43, 50, 59, 62, 69],
      [45, 52, 61, 64, 71],
      [50, 57, 61, 66, 76],
      [42, 49, 57, 62, 73],
      [43, 50, 59, 66, 71],
      [45, 52, 59, 61, 69],
    ][step++ % 8]
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12)
    melody.forEach((n, i) => {
      note(hz(n), i * 0.24, 4.2, i === 4 ? 0.045 : 0.026)
      note(hz(n) * 2.001, i * 0.24, 2, 0.009)
    })
    note(hz(melody[2]), 2, 2.1, 0.028)
    if (step % 2) note(hz(melody[4] + 12), 2.48, 2.6, 0.012)
  }
  function init() {
    if (!opt.audio || !window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      bus = ctx.createGain()
      bus.connect(ctx.destination)
      bus.gain.value = 0.6
      const len = ctx.sampleRate * 3,
        buf = ctx.createBuffer(1, len, ctx.sampleRate),
        b = buf.getChannelData(0)
      let n = 0
      for (let i = 0; i < len; i++) {
        n = (n + 0.018 * (Math.random() * 2 - 1)) / 1.019
        b[i] = n * 0.123
      }
      const src = ctx.createBufferSource()
      src.buffer = buf
      src.loop = true
      src.connect(bus)
      src.start()
      phrase()
      job = setInterval(phrase, 3400)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    if (!playing) bus.gain.setTargetAtTime(0.64, ctx.currentTime, 0.16)
  }
  const bank = JSON.parse(document.getElementById('voices').textContent)
  const decoded = new Map()
  let playing = null,
    current = '',
    level,
    broadcasting = false,
    pending,
    serial = 0,
    engine,
    rumble,
    turbine,
    wind,
    jetFilter
  function engineSound(p, jet = false) {
    if (!ctx || !opt.audio) return
    if (!engine && p > 0) {
      engine = ctx.createGain()
      engine.gain.value = 0.00001
      engine.connect(ctx.destination)
      rumble = [48, 50.7, 95.9, 172].map((hz, i) => {
        const osc = ctx.createOscillator(),
          amp = ctx.createGain()
        osc.type = i < 2 ? 'triangle' : 'sine'
        osc.frequency.value = hz
        amp.gain.value = [0.27, 0.22, 0.11, 0.085][i]
        osc.connect(amp)
        amp.connect(engine)
        osc.start()
        return [osc, hz]
      })
    }
    if (!engine) return
    if (jet && !turbine && p > 0) {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
      const data = buf.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      wind = ctx.createGain()
      wind.gain.value = 0
      jetFilter = ctx.createBiquadFilter()
      jetFilter.type = 'lowpass'
      const rush = ctx.createBufferSource()
      rush.buffer = buf
      rush.loop = true
      rush.connect(jetFilter).connect(wind).connect(engine)
      rush.start()
      turbine = ctx.createOscillator()
      const core = ctx.createGain()
      core.gain.value = 0.046
      turbine.connect(core).connect(wind)
      turbine.start()
    }
    if (turbine) {
      jetFilter.frequency.setTargetAtTime(490 + p * 1280, ctx.currentTime, 0.31)
      turbine.frequency.setTargetAtTime(340 + p * 425, ctx.currentTime, 0.46)
      wind.gain.setTargetAtTime(jet ? 0.85 : 0, ctx.currentTime, 0.17)
    }
    engine.gain.setTargetAtTime(p * (jet ? 0.4 : 0.46), ctx.currentTime, 0.24)
    for (const [o, f] of rumble)
      o.frequency.setTargetAtTime(f * (0.66 + 0.49 * p), ctx.currentTime, 0.17)
  }
  function stop() {
    serial++
    current = ''
    pending = null
    broadcasting = false
    clearTimeout(voice)
    window.speechSynthesis?.cancel()
    if (playing) {
      level.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.026)
      playing.stop(ctx.currentTime + 0.12)
      playing = null
    }
    if (ctx && bus) bus.gain.setTargetAtTime(0.64, ctx.currentTime, 0.18)
  }
  function traffic(s) {
    const enabled = opt.audio && !document.hidden && ctx?.state === 'running'
    const cue = b1.update(s, enabled ? ctx.currentTime : null, !current && !pending)
    if (cue) announce(cue, cue === 'pxFinal', cue)
    if (!b1.live && current.includes('-px')) stop()
  }
  function announce(text, pa = false, id = '') {
    if (!opt.audio || !text) return
    id = b1.route(id)
    const operation = id.startsWith('px')
    const radioCall = operation && !pa
    const key = (opt.zh ? 'zh-' : 'en-') + id
    if (key === current) return
    // Let a gate announcement finish. Keep only the latest relevant reply.
    if (broadcasting && !pa) {
      pending = [text, pa, id]
      return
    }
    stop()
    if (!ctx || !bank[key]) return operation ? undefined : fallback(text, pa)
    current = key
    broadcasting = pa
    const run = serial
    if (pa) {
      note(659, 0.01, 0.82, 0.085)
      note(880, 0.26, 0.92, 0.065)
    } else if (radioCall) {
      note(1175, 0, 0.09, 0.075)
      note(784, 0.066, 0.108, 0.055)
    }
    if (!decoded.has(key)) {
      const bytes = Uint8Array.from(atob(bank[key]), (x) => x.charCodeAt(0))
      decoded.set(key, ctx.decodeAudioData(bytes.buffer))
    }
    decoded
      .get(key)
      .then((buffer) => {
        if (serial !== run || document.hidden || !opt.audio) return
        const src = ctx.createBufferSource(),
          amp = ctx.createGain()
        src.buffer = buffer
        playing = src
        level = amp
        amp.gain.value = pa ? 0.79 : 0.89
        let out = src
        if (pa || radioCall) {
          for (const [kind, freq] of [
            ['highpass', radioCall ? 270 : 145],
            ['lowpass', radioCall ? 4200 : 7600],
          ]) {
            const b = ctx.createBiquadFilter()
            b.type = kind
            b.frequency.value = freq
            out.connect(b)
            out = b
          }
        }
        if (pa) {
          const echo = ctx.createDelay(),
            wet = ctx.createGain()
          echo.delayTime.value = 0.096
          wet.gain.value = 0.054
          out.connect(echo)
          echo.connect(wet)
          wet.connect(amp)
        }
        out.connect(amp)
        amp.connect(ctx.destination)
        bus.gain.setTargetAtTime(0.26, ctx.currentTime, 0.09)
        src.onended = () => {
          if (run === serial) {
            playing = null
            current = ''
            broadcasting = false
            if (pending) return announce(...pending)
            bus.gain.setTargetAtTime(0.64, ctx.currentTime, 0.24)
          }
        }
        src.start(ctx.currentTime + (pa ? 0.78 : radioCall ? 0.185 : 0.015))
      })
      .catch(() => {
        if (run === serial) {
          stop()
          if (!operation) fallback(text, pa)
        }
      })
  }
  function fallback(text, pa = false) {
    if (!opt.audio || !window.speechSynthesis || !text) return
    const synth = window.speechSynthesis
    clearTimeout(voice)
    synth.cancel()
    if (pa) {
      note(659, 0.01, 1, 0.085)
      note(880, 0.26, 1.3, 0.065)
    }
    voice = setTimeout(
      () => {
        if (!opt.audio || document.hidden) return
        const v = new SpeechSynthesisUtterance(text)
        v.lang = opt.zh ? 'zh-CN' : 'en-GB'
        v.rate = 0.98
        v.volume = 0.78
        const voices = synth.getVoices().filter((a) => a.lang.startsWith(opt.zh ? 'zh' : 'en'))
        if (voices.length) v.voice = voices.find((a) => a.lang === v.lang) || voices[0]
        synth.speak(v)
      },
      pa ? 830 : 60,
    )
  }
  function quiet() {
    stop()
    if (ctx) ctx.suspend().catch(() => {})
  }
  return {
    init,
    quiet,
    announce,
    traffic,
    engineSound,
    finalCall(next) {
      if (next === urgent) return
      urgent = next
      if (next && ctx && opt.audio && !b1.live) {
        note(660, 0, 0.72, 0.079)
        note(880, 0.31, 0.92, 0.084)
        clearInterval(job)
        pulse()
        job = setInterval(phrase, 3400)
      }
    },
    tapWood(i) {
      note(i ? 183 : 145, 0, 0.125, 0.17, 'triangle')
      note(i ? 1020 : 825, 0, 0.058, 0.049, 'triangle')
    },
    construction(step) {
      if (step === 5) {
        for (const [i, f] of [392, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98].entries())
          note(f, i * 0.078, 1.48, 0.113)
        return
      }
      for (let i = 0; i < 3; i++)
        note(118 + step * 20 + i * 21, i * 0.158, 0.129, 0.124, 'triangle')
    },
    scan() {
      note(989, 0, 0.24, 0.05)
      note(1320, 0.08, 0.26, 0.035)
    },
    click() {
      note(580, 0, 0.1, 0.019)
    },
    promotion() {
      for (const [i, h] of [392, 523, 659, 784, 1046, 1318, 1568].entries()) {
        note(h, 0.075 * i, 1.54, 0.087)
        note(h * 2.005, 0.075 * i + 0.04, 1.16, 0.018)
      }
      for (const h of [261, 392, 659, 1046]) note(h, 0.72, 2.4, 0.052, 'triangle')
    },
    perfect() {
      for(const [i,f] of [784,988,1175,1568].entries()){
        note(f,.95+i*.102,1.54,.075)
        note(f*1.5,1.04+i*.102,.96,.024)
      }
    },
    win() {
      ;[523, 659, 784, 1046].forEach((h, i) => note(h, i * 0.128, 1.25, 0.086))
    },
  }
}
