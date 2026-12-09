import { render, screen } from '@testing-library/react'
import HtmlViewer from '.'

describe('HtmlViewer', () => {
  it('HTML文字列を表示し、inline codeにスタイルを適用する', () => {
    const { container } = render(
      <HtmlViewer
        htmlString="<p>本文</p><code>inline()</code>"
        className="custom-class"
      />,
    )

    expect(screen.getByText('本文')).toBeInTheDocument()
    expect(screen.getByText('inline()')).toHaveClass('bg-slate-800')
    expect(container.firstChild).toHaveClass('prose', 'custom-class')
  })

  it.each([
    ['bash', 'if true; then echo yes; fi'],
    ['typescript', 'const value: string = "yes"'],
    ['ts', 'const value: string = "yes"'],
    ['tsx', 'const view = &lt;div /&gt;'],
  ])('%sコードを実際にシンタックスハイライトする', (language, code) => {
    const { container } = render(
      <HtmlViewer
        htmlString={`<pre><code class='language-${language}'>${code}</code></pre>`}
      />,
    )

    expect(container.querySelector('span.token')).toBeInTheDocument()
  })

  it.each([
    ['unknown', 'custom syntax'],
    ['', 'plain code'],
    ['conf', 'setting = value'],
  ])('%s言語はプレーンテキストとして表示する', (language, code) => {
    const { container } = render(
      <HtmlViewer
        htmlString={`<pre><code${language ? ` class='language-${language}'` : ''}>${code}</code></pre>`}
      />,
    )

    expect(screen.getByText(code)).toBeInTheDocument()
    expect(container.querySelector('.token')).not.toBeInTheDocument()
  })

  it('画像をlazy loadし、altがなければ代替テキストを設定する', () => {
    render(<HtmlViewer htmlString="<img src='/image.png'>" />)

    expect(screen.getByRole('img', { name: 'Article image' })).toHaveAttribute(
      'loading',
      'lazy',
    )
  })
})
