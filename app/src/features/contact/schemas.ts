import z from 'zod'

const MESSAGE_CHARACTER_LIMIT = 500

const nameSchema = z
  .string({ error: '必須項目です' })
  .min(1, { error: '1文字以上で入力してください' })
  .max(50, { error: '50文字以下で入力してください' })

const contactFormSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: z.email({ error: 'メールアドレスの形式で入力してください' }),
  message: z
    .string({
      error: `1文字以上${MESSAGE_CHARACTER_LIMIT}文字以下で入力してください`,
    })
    .min(1, { error: '1文字以上で入力してください' })
    .max(MESSAGE_CHARACTER_LIMIT, {
      error: `${MESSAGE_CHARACTER_LIMIT}文字以下で入力してください`,
    }),
})

const sendFormResponseSchema = z.object({
  ok: z.boolean(),
})

export { contactFormSchema, MESSAGE_CHARACTER_LIMIT, sendFormResponseSchema }
