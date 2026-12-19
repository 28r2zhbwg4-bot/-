// @polsia:user-owned — public content submission endpoint.

import 'server-only';

import { NextResponse } from 'next/server';
import type { ZodError } from 'zod';
import {
  addBusinessDays,
  FIRST_DELIVERY_BUSINESS_DAYS,
} from '@/lib/business/business-days';
import {
  ContentSubmissionCreate,
  ContentSubmissionReceipt,
} from '@/lib/contracts/content-submissions';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';
export { addBusinessDays, FIRST_DELIVERY_BUSINESS_DAYS };

function validationResponse(error: ZodError) {
  const fieldErrors = error.flatten().fieldErrors;
  const errors: Record<string, string> = {};

  for (const [field, messages] of Object.entries(fieldErrors)) {
    const message = messages?.[0];
    if (message) {
      errors[field] = message;
    }
  }

  return NextResponse.json({ errors }, { status: 400 });
}

export async function POST(req: Request) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { errors: { form: '요청 내용을 읽을 수 없습니다. 다시 시도해 주세요.' } },
      { status: 400 },
    );
  }

  const parsed = ContentSubmissionCreate.safeParse(body);
  if (!parsed.success) {
    return validationResponse(parsed.error);
  }

  try {
    const created = await prisma.contentSubmission.create({ data: parsed.data });
    const payload = ContentSubmissionReceipt.parse({
      ...created,
      createdAt: created.createdAt.toISOString(),
      estimatedFirstDeliveryDate: addBusinessDays(
        created.createdAt,
        FIRST_DELIVERY_BUSINESS_DAYS,
      ).toISOString(),
    });

    return NextResponse.json(payload, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
