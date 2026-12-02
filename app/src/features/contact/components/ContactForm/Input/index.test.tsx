import { fireEvent, render, screen } from '@testing-library/react'
import Input from '.'

describe('ContactForm Input', () => {
  it('input mode では input を表示し、変更イベントを通知する', () => {
    const onChange = vi.fn()

    render(
      <Input
        formValue={{
          type: 'text',
          name: 'lastName',
          value: '',
          onChange,
        }}
        labelText="LastName"
        inputMode="input"
      />,
    )

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'Yamada' } })

    expect(input).toHaveAttribute('name', 'lastName')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('文字数カウントは入力値の変更やリセットに追従する', () => {
    const onChange = vi.fn()
    const message = (value: string) => (
      <Input
        formValue={{
          type: 'text',
          name: 'message',
          value,
          onChange,
        }}
        labelText="Message"
        inputMode="textArea"
        characterLimit={500}
      />
    )
    const { rerender } = render(message('hello'))
    const input = screen.getByRole('textbox', { name: 'Message' })

    expect(input).toHaveAttribute('name', 'message')
    expect(input).toHaveAccessibleDescription('Characters: 5 / 500')

    rerender(message('あ😊'))
    expect(input).toHaveAccessibleDescription('Characters: 2 / 500')

    rerender(message(''))
    expect(input).toHaveAccessibleDescription('Characters: 0 / 500')
  })

  it('Unicode コードポイントで数え、上限を超えたときだけ赤く表示する', () => {
    const onChange = vi.fn()
    const message = (value: string) => (
      <Input
        formValue={{
          type: 'text',
          name: 'message',
          value,
          onChange,
        }}
        labelText="Message"
        inputMode="textArea"
        characterLimit={500}
      />
    )
    const { rerender } = render(message('😊'.repeat(500)))
    const input = screen.getByRole('textbox', { name: 'Message' })

    expect(input).toHaveAccessibleDescription('Characters: 500 / 500')
    expect(screen.getByText('500 / 500')).toHaveClass('text-base-content/75')

    rerender(message('😊'.repeat(501)))
    expect(input).toHaveAccessibleDescription('Characters: 501 / 500')
    expect(screen.getByText('501 / 500')).toHaveClass('text-red-400')

    rerender(message('😊'.repeat(500)))
    expect(screen.getByText('500 / 500')).toHaveClass('text-base-content/75')
  })

  it('errorMessage がある場合はエラー文言を表示する', () => {
    render(
      <Input
        formValue={{
          type: 'email',
          name: 'email',
          value: 'invalid',
          onChange: vi.fn(),
          errorMessage: 'メールアドレスの形式で入力してください',
        }}
        labelText="Email"
        inputMode="input"
      />,
    )

    expect(
      screen.getByText('メールアドレスの形式で入力してください'),
    ).toBeInTheDocument()
  })
})
