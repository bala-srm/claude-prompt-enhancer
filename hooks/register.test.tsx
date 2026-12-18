import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'prompt-enhancer',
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

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  for (const hasSurvey of [false, true]) {
    test(`${surface}, survey ${hasSurvey}: button shows OFF, then ON after a press`, async ($, on) => {
      const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, hasSurvey }, surface })
      expect((await ui.find({ type: 'Text', text: /ENHANCE PROMPT · OFF/ }))?.text).toBeTruthy()
      await ui.press({ key: 'toggle' })
      expect((await ui.find({ type: 'Text', text: /ENHANCE PROMPT · ON/ }))?.text).toBeTruthy()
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
