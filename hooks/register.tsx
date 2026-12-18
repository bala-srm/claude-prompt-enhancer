import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

// Button colours. Mid-tone violets read on both light and dark backgrounds, so one
// style serves both modes.
const BRAND = {
  violet700: '#421771',
  violet300: '#A77DE6',
  pink500: '#D8217F',
  pink400: '#F0379A',
  ember400: '#FF7A45',
  white: '#FFFFFF',
} as const

const isOn = atom({ plugin: 'prompt-enhancer-toggle', key: 'isOn' } as const, false)
const isBusy = atom({ plugin: 'prompt-enhancer-toggle', key: 'isBusy' } as const, false)

const MIN_WORDS = 5
const TOAST_MS = 2000

const SYSTEM = `You rewrite a user's prompt so that an AI assistant (Claude) gives the most accurate and relevant answer.

Rules:
- Keep the user's intent, facts, names, code, file paths and constraints exactly. Never invent requirements, data or context.
- Make it simple and clear: plain words, no filler, no jargon the user did not use.
- Make it well structured. Where it helps, use short sections such as: Goal, Context, Requirements, Constraints, Output format.
- Make it detailed: state the expected output, its format and length, and anything implied but unstated that the assistant would otherwise have to guess. If something important is unknown, add a line asking the assistant to state its assumptions or ask.
- A short or simple prompt stays short. Do not pad it.
- Do NOT answer or carry out the prompt. Output only the rewritten prompt, with no preamble, quotes or commentary.`

// $.state is this session's; $.store carries the setting into the next one.
const toggle = async ($: EngineInterface) => {
  const now = await update($, isOn, v => !v)
  await $.store.set('isOn', now)

  return now
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'enhance',
      description: 'Turn automatic prompt enhancement on or off',
    })
    const saved = (await $.store.get('isOn')) === true
    await update($, isOn, () => saved)

    return next(e)
  })

  on('command.run', { command: 'enhance' }, async $ => {
    const now = await toggle($)

    return { text: `Prompt enhancer ${now ? 'on' : 'off'}.` }
  })

  on('prompt.submit', async ($, e, next) => {
    const isTyped = e.origin.kind === 'composer' || e.origin.kind === 'bridge'
    const words = e.text.trim().split(/\s+/).filter(Boolean).length
    if (!isTyped || e.command || e.isMeta || words < MIN_WORDS || !(await read($, isOn))) {
      return next(e)
    }

    await update($, isBusy, () => true)
    try {
      const r = await $.model.complete({
        model: 'haiku',
        system: SYSTEM,
        prompt: `Rewrite this prompt:\n\n<prompt>\n${e.text}\n</prompt>`,
        maxTokens: 2048,
        effort: 'low',
        timeoutMs: 30000,
      })
      if (!r.isAnswered || !r.text.trim()) {
        $.ui.toast('Prompt enhancer failed; sent your prompt as typed', { timeoutMs: TOAST_MS })
        return next(e)
      }
      $.ui.toast('Prompt enhanced', { timeoutMs: TOAST_MS })
      return next({ ...e, text: r.text.trim() })
    } finally {
      await update($, isBusy, () => false)
    }
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // Always drawn; a survey holding the band keeps its place above the button.
    const survey = e.props.hasSurvey ? await next(e) : null
    const on_ = await read($, isOn)
    const busy = await read($, isBusy)
    const { Box, Button, Text } = $.ui.resolve(e)

    const row = (
      <Box>
        {on_ ? (
          // ON: primary CTA, Aurora colours
          <Box
            key="toggle-on"
            borderStyle="round"
            borderColor={BRAND.pink500}
            backgroundColor={BRAND.violet700}
            paddingX={1}
            hover={{ borderColor: BRAND.ember400 }}
          >
            <Button key="toggle" onPress={() => toggle($)}>
              <Text color={BRAND.ember400} mono weight="semibold">✦</Text>
              <Text color={BRAND.white} mono weight="semibold"> ENHANCE PROMPT · ON</Text>
            </Button>
          </Box>
        ) : (
          // OFF: secondary, outlined, pink on hover
          <Box
            key="toggle-off"
            borderStyle="round"
            borderColor={BRAND.violet300}
            paddingX={1}
            hover={{ borderColor: BRAND.pink400 }}
          >
            <Button key="toggle" onPress={() => toggle($)}>
              <Text color={BRAND.violet300} mono weight="semibold">✦</Text>
              <Text color={BRAND.violet300} mono weight="semibold"> ENHANCE PROMPT · OFF</Text>
            </Button>
          </Box>
        )}
        {busy ? <Text color={BRAND.pink500} italic> enhancing your prompt…</Text> : null}
      </Box>
    )

    return survey ? <Box flexDirection="column">{survey}{row}</Box> : row
  })
}
