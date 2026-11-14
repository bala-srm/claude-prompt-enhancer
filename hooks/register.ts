import type { Register } from 'claude-code'

const KEY = 'enabled'
const MIN_WORDS = 5

const SYSTEM = `You rewrite a user's prompt for an AI coding/work assistant so it is clearer and more actionable.
Rules:
- Keep the user's intent, scope, facts, names, paths and code exactly. Never invent requirements, files or details.
- Make the goal explicit, add the obvious success criteria, and surface ambiguities as short "Clarify if unsure:" notes instead of guessing.
- Fix typos and grammar. Keep it concise; do not pad.
- If the prompt is already clear, return it unchanged.
- Output ONLY the rewritten prompt, no preamble, no quotes.`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'enhance',
      description: 'Prompt enhancer: /enhance on | off | status',
    })
    return next(e)
  })

  on('command.run', { command: 'enhance' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg === 'on' || arg === 'off') {
      await $.store.set(KEY, arg === 'on')
    }
    const isOn = ((await $.store.get(KEY)) ?? true) === true
    return {
      text: `Prompt enhancer is ${isOn ? 'ON' : 'OFF'}. Use /enhance on or /enhance off.`,
      isTextDisplayOnly: true,
    }
  })

  on('prompt.submit', async ($, e, next) => {
    const isOn = ((await $.store.get(KEY)) ?? true) === true
    const words = e.text.trim().split(/\s+/).length
    const skip =
      !isOn ||
      e.command ||
      e.isMeta ||
      e.origin.kind !== 'composer' ||
      e.turnId !== undefined ||
      e.text.trim().startsWith('!') ||
      words < MIN_WORDS
    if (skip) return next(e)

    $.ui.status('Enhancing prompt…')
    try {
      const r = await $.model.complete({
        model: 'haiku',
        system: SYSTEM,
        prompt: `<prompt>\n${e.text}\n</prompt>`,
        maxTokens: 2048,
        effort: 'low',
      })
      if (!r.isAnswered || r.text.trim() === '') return next(e)
      const enhanced = r.text.trim()
      if (enhanced === e.text.trim()) return next(e)
      $.ui.toast('Prompt enhanced', { timeoutMs: 2000 })
      return next({
        ...e,
        text: enhanced,
        context: [...(e.context ?? []), `The user's original prompt, before automatic enhancement:\n${e.text}`],
      })
    } catch {
      return next(e)
    } finally {
      $.ui.status(undefined)
    }
  })
}
