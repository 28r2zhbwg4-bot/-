// @polsia:user-owned — shared contract for the public content submission flow.

import { z } from 'zod';

const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label}을(를) 입력해 주세요.`)
    .max(max, `${label}은(는) ${max}자 이내로 입력해 주세요.`);

const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label}은(는) ${max}자 이내로 입력해 주세요.`)
    .default('');

/** Checkbox label text. Must stay in sync with the response to the user. */
export const CONTACT_CONSENT_TEXT = '입력하신 정보는 무료 샘플 제작 및 상담 회신에만 사용됩니다';

export const ContentSubmissionCreate = z.object({
  name: requiredText('이름/채널명', 80),
  contactEmail: z
    .string()
    .trim()
    .min(1, '회신 받을 이메일을 입력해 주세요.')
    .max(254, '이메일은 254자 이내로 입력해 주세요.')
    .email('유효한 이메일 주소를 입력해 주세요.'),
  contactPhone: optionalText('연락처', 40),
  channelHandle: optionalText('SNS/채널 핸들', 120),
  sourceVideoUrl: z
    .string()
    .trim()
    .min(1, '원본 영상 링크를 입력해 주세요.')
    .max(2048, '영상 링크는 2048자 이내로 입력해 주세요.')
    .url('유효한 영상 링크를 입력해 주세요.'),
  topic: requiredText('주제', 160),
  targetAudience: requiredText('대상 고객', 160),
  desiredAction: requiredText('원하는 행동', 300),
  notes: z.string().trim().max(2000, '참고사항은 2000자 이내로 입력해 주세요.').default(''),
  consent: z
    .boolean({
      required_error: '정보 사용 동의에 체크해 주세요.',
      invalid_type_error: '정보 사용 동의에 체크해 주세요.',
    })
    .refine((value) => value === true, {
      message: '접수하려면 정보 사용 동의에 체크해 주세요.',
    }),
});

export const ContentSubmissionItem = z.object({
  id: z.string().min(1),
  name: z.string(),
  contactEmail: z.string().email(),
  contactPhone: z.string(),
  channelHandle: z.string(),
  sourceVideoUrl: z.string().url(),
  topic: z.string(),
  targetAudience: z.string(),
  desiredAction: z.string(),
  notes: z.string(),
  consent: z.boolean(),
  createdAt: z.string().datetime(),
});

export const ContentSubmissionReceipt = ContentSubmissionItem.extend({
  estimatedFirstDeliveryDate: z.string().datetime(),
});

export type ContentSubmissionCreateInput = z.input<typeof ContentSubmissionCreate>;
export type ContentSubmissionCreateValues = z.output<typeof ContentSubmissionCreate>;
export type ContentSubmission = z.infer<typeof ContentSubmissionItem>;
export type ContentSubmissionReceipt = z.infer<typeof ContentSubmissionReceipt>;
