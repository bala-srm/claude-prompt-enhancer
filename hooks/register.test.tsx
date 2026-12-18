import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'prompt-enhancer-toggle',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

function engine(on: any, store: Record<string, unknown>) {
  on('command.register', () => ({ value: { command: 'enhance' } }))
  on('store.get', (_: unknown, e: any) => ({ value: store[e.key] }))
  on('store.set', (_: unknown, e: any) => ((store[e.key] = e.value), { value: undefined }))
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
}

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  for (const hasSurvey of [false, true]) {
    test(`${surface}, survey ${hasSurvey}: button shows OFF, then ON after a press`, async ($, on) => {
      const store: Record<string, unknown> = {}
      engine(on, store)
      const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, hasSurvey }, surface })
      expect((await ui.find({ type: 'Text', text: /ENHANCE PROMPT · OFF/ }))?.text).toBeTruthy()
      await ui.press({ key: 'toggle' })
      expect((await ui.find({ type: 'Text', text: /ENHANCE PROMPT · ON/ }))?.text).toBeTruthy()
      expect(store.isOn).toBe(true)
      await ui.unmount()
    })
  }
}

test('a survey keeps showing next to the button', async ($, on) => {
  on('ui.render', ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)
    return <Text>survey</Text>
  })
  const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, hasSurvey: true }, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /^survey$/ }))?.text).toBe('survey')
  expect((await ui.find({ type: 'Text', text: /ENHANCE PROMPT · OFF/ }))?.text).toBeTruthy()
  await ui.unmount()
})

for (const saved of [true, false]) {
  test(`a new session starts ${saved ? 'ON' : 'OFF'} when it was left that way`, async ($, on) => {
    const store: Record<string, unknown> = { isOn: saved }
    engine(on, store)
    await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
    const label = saved ? /ENHANCE PROMPT · ON/ : /ENHANCE PROMPT · OFF/
    expect((await ui.find({ type: 'Text', text: label }))?.text).toBeTruthy()
    await $.command.run({ command: 'enhance', args: '' } as any)
    expect(store.isOn).toBe(!saved)
    await ui.unmount()
  })
}
