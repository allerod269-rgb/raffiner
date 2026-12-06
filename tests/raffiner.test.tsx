import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'raffiner',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

const USAGE = { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }

// Rejser prompt.edit, som når man skriver i feltet (ikke typet på $ i testkittet).
type Edit = { text: string; cursor: number; start: number; end: number; inputText: string }
const typeDraft = ($: unknown, text: string) =>
  ($ as { prompt: { edit: (e: Edit) => Promise<unknown> } }).prompt.edit({ text: '', cursor: 0, start: 0, end: 0, inputText: text })

const DRAFT = 'Kan du lave en mod til en token hugger?'
const REFINED = 'Lav en token-hogger-mod, der viser, hvad der æder konteksten.'

test('tom kladde: knappen står der, men rører intet', async ($, on) => {
  const filled: string[] = []
  const toasts: string[] = []
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)
    return { isFilled: true, text: e.text, cursor: 0 }
  })
  on('ui.toast', (_, e) => {
    toasts.push(String(e.text))
    return { value: undefined }
  })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'raffiner' })
  expect(filled).toEqual([])
  expect(toasts.length).toBe(1)
  await ui.unmount()
})

test('raffiner erstatter kladden, og fortryd sætter den tilbage', async ($, on) => {
  let box = DRAFT
  const asked: string[] = []
  on('prompt.edit', () => ({ text: DRAFT, cursor: DRAFT.length }))
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('model.fork', (_, e) => {
    asked.push(e.prompt)
    return { value: { isAnswered: true, text: `<prompt>${REFINED}</prompt>`, usage: USAGE } }
  })
  on('prompt.fill', (_, e) => {
    box = e.text
    return { isFilled: true, text: e.text, cursor: e.text.length }
  })

  await typeDraft($, DRAFT)

  for (const surface of ['terminal', 'desktop'] as const) {
    box = DRAFT
    const ui = await $.ui.mount({ ...BAND, surface })
    await ui.press({ key: 'raffiner' })
    expect(box).toBe(REFINED)
    expect(asked.at(-1)).toContain(DRAFT)
    await ui.press({ key: 'fortryd' })
    expect(box).toBe(DRAFT)
    await ui.unmount()
  }
})

test('rører ikke kladden, hvis den ændrede sig undervejs', async ($, on) => {
  let box = DRAFT
  const filled: string[] = []
  on('prompt.edit', () => ({ text: DRAFT, cursor: DRAFT.length }))
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('model.fork', () => {
    box = DRAFT + ' og mere'
    return { value: { isAnswered: true, text: `<prompt>${REFINED}</prompt>`, usage: USAGE } }
  })
  on('prompt.fill', (_, e) => {
    filled.push(e.text)
    return { isFilled: true, text: e.text, cursor: 0 }
  })
  on('ui.toast', () => ({ value: undefined }))

  await typeDraft($, DRAFT)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'raffiner' })
  expect(filled).toEqual([])
  await ui.unmount()
})

test('knappen står der og virker, mens Claude arbejder', async ($, on) => {
  let box = DRAFT
  on('prompt.edit', () => ({ text: DRAFT, cursor: DRAFT.length }))
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('model.fork', () => ({ value: { isAnswered: true, text: `<prompt>${REFINED}</prompt>`, usage: USAGE } }))
  on('prompt.fill', (_, e) => {
    box = e.text
    return { isFilled: true, text: e.text, cursor: e.text.length }
  })

  await typeDraft($, DRAFT)
  const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, isWorking: true }, surface: 'desktop' })
  await ui.press({ key: 'raffiner' })
  expect(box).toBe(REFINED)
  await ui.unmount()
})
