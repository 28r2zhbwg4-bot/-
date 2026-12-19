// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ContentSubmissionCreate,
  ContentSubmissionItem,
  ContentSubmissionReceipt,
} from '@/lib/contracts/content-submissions';

vi.mock('server-only', () => ({}));
const { contentSubmissionCreate } = vi.hoisted(() => ({
  contentSubmissionCreate: vi.fn(),
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    contentSubmission: {
      create: contentSubmissionCreate,
    },
  },
}));

const validInput = {
  name: '홍길동 · 훅다발 채널',
  contactEmail: 'hong@example.com',
  contactPhone: '010-0000-0000',
  channelHandle: '@hookdabal',
  sourceVideoUrl: 'https://www.youtube.com/watch?v=example',
  topic: '고객이 자주 하는 오해',
  targetAudience: '첫 창업을 준비하는 사람',
  desiredAction: '상담 신청으로 이어지기',
  notes: '차분하지만 선명한 톤으로 부탁드립니다.',
  consent: true,
};

describe('content submission shared contract', () => {
  it('requires the core fields and validates the source URL', () => {
    expect(ContentSubmissionCreate.safeParse({}).success).toBe(false);
    expect(
      ContentSubmissionCreate.safeParse({ ...validInput, sourceVideoUrl: 'not-a-url' }).success,
    ).toBe(false);
    expect(ContentSubmissionCreate.safeParse(validInput).success).toBe(true);
  });

  it('requires a name, a valid contact email, and consent', () => {
    expect(ContentSubmissionCreate.safeParse({ ...validInput, name: '' }).success).toBe(false);
    expect(
      ContentSubmissionCreate.safeParse({ ...validInput, contactEmail: 'not-an-email' }).success,
    ).toBe(false);
    expect(ContentSubmissionCreate.safeParse({ ...validInput, contactEmail: '' }).success).toBe(
      false,
    );
    expect(ContentSubmissionCreate.safeParse({ ...validInput, consent: false }).success).toBe(
      false,
    );
    const withoutConsent: Partial<typeof validInput> = { ...validInput };
    delete withoutConsent.consent;
    expect(ContentSubmissionCreate.safeParse(withoutConsent).success).toBe(false);
  });

  it('defaults optional contact fields and notes, and rejects overlong values', () => {
    const parsed = ContentSubmissionCreate.parse({
      ...validInput,
      notes: undefined,
      contactPhone: undefined,
      channelHandle: undefined,
    });
    expect(parsed.notes).toBe('');
    expect(parsed.contactPhone).toBe('');
    expect(parsed.channelHandle).toBe('');
    expect(
      ContentSubmissionCreate.safeParse({ ...validInput, topic: 'x'.repeat(161) }).success,
    ).toBe(false);
    expect(
      ContentSubmissionCreate.safeParse({ ...validInput, contactPhone: '0'.repeat(41) }).success,
    ).toBe(false);
  });

  it('requires an id and ISO createdAt on the response', () => {
    expect(ContentSubmissionItem.safeParse({ ...validInput }).success).toBe(false);
    expect(
      ContentSubmissionItem.safeParse({
        id: 'submission-1',
        ...validInput,
        createdAt: '2026-09-02T12:00:00.000Z',
      }).success,
    ).toBe(true);
  });

  it('requires an ISO estimated first delivery date on a receipt', () => {
    expect(
      ContentSubmissionReceipt.safeParse({
        id: 'submission-1',
        ...validInput,
        createdAt: '2026-09-02T12:00:00.000Z',
      }).success,
    ).toBe(false);
    expect(
      ContentSubmissionReceipt.safeParse({
        id: 'submission-1',
        ...validInput,
        createdAt: '2026-09-02T12:00:00.000Z',
        estimatedFirstDeliveryDate: '2026-09-07T12:00:00.000Z',
      }).success,
    ).toBe(true);
  });
});

describe('content submission route handler', () => {
  beforeEach(() => {
    contentSubmissionCreate.mockReset();
  });

  it('returns 400 with field errors for invalid input', async () => {
    const { POST } = await import('@/server/api/content-submissions/route');
    const response = await POST(
      new Request('http://test/api/content-submissions', {
        method: 'POST',
        body: JSON.stringify({
          ...validInput,
          sourceVideoUrl: 'not-a-url',
          topic: '',
          consent: false,
        }),
      }),
    );

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.errors.sourceVideoUrl).toBeTruthy();
    expect(body.errors.topic).toBeTruthy();
    expect(body.errors.consent).toBeTruthy();
  });

  it('returns 400 for an empty or malformed JSON body', async () => {
    const { POST } = await import('@/server/api/content-submissions/route');
    const response = await POST(
      new Request('http://test/api/content-submissions', { method: 'POST', body: '{' }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      errors: { form: '요청 내용을 읽을 수 없습니다. 다시 시도해 주세요.' },
    });
  });

  it('returns 201 with a contract-valid persisted record', async () => {
    contentSubmissionCreate.mockResolvedValue({
      id: 'submission-1',
      ...validInput,
      createdAt: new Date('2026-09-02T12:00:00.000Z'),
    });
    const { POST } = await import('@/server/api/content-submissions/route');
    const response = await POST(
      new Request('http://test/api/content-submissions', {
        method: 'POST',
        body: JSON.stringify(validInput),
      }),
    );

    expect(response.status).toBe(201);
    const body: unknown = await response.json();
    expect(ContentSubmissionReceipt.safeParse(body).success).toBe(true);
    expect(body).toMatchObject({
      id: 'submission-1',
      ...validInput,
      createdAt: '2026-09-02T12:00:00.000Z',
      estimatedFirstDeliveryDate: '2026-09-07T12:00:00.000Z',
    });
    expect(contentSubmissionCreate).toHaveBeenCalledWith({
      data: validInput,
    });
  });

  it('skips weekends when adding three business days', async () => {
    const { addBusinessDays } = await import('@/server/api/content-submissions/route');

    expect(addBusinessDays(new Date('2026-09-04T12:00:00Z'), 3).toISOString()).toBe(
      '2026-09-09T12:00:00.000Z',
    );
  });
});
