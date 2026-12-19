'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowUpRight, Check, LoaderCircle, Mail, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { addBusinessDays, FIRST_DELIVERY_BUSINESS_DAYS } from '@/lib/business/business-days';
import { contactEmail } from '@/lib/brand';
import {
  CONTACT_CONSENT_TEXT,
  ContentSubmissionCreate,
  type ContentSubmissionCreateInput,
  type ContentSubmissionCreateValues,
} from '@/lib/contracts/content-submissions';
import { applyServerErrors } from '@/lib/forms';

/** FormSubmit AJAX endpoint — delivers the submission to the site's inbox. */
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${contactEmail}`;
const SUBMIT_TIMEOUT_MS = 12_000;

type SubmissionResult = {
  values: ContentSubmissionCreateValues;
  estimatedFirstDeliveryDate: string;
  /** 'formsubmit' = delivered to FormSubmit; 'mailto' = blocked/offline fallback. */
  delivery: 'formsubmit' | 'mailto';
};

type FormSubmitResponse = {
  success?: boolean | string;
  message?: string;
};

async function sendViaFormSubmit(values: ContentSubmissionCreateValues): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
  try {
    const res = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        _subject: `[훅다발 콘텐츠 접수] ${values.name}`,
        _template: 'table',
        _captcha: 'false',
        _replyto: values.contactEmail,
        이름: values.name,
        '회신 이메일': values.contactEmail,
        연락처: values.contactPhone || '(미입력)',
        'SNS/채널 핸들': values.channelHandle || '(미입력)',
        '원본 영상 링크': values.sourceVideoUrl,
        주제: values.topic,
        '대상 고객': values.targetAudience,
        '원하는 행동': values.desiredAction,
        참고사항: values.notes || '(없음)',
        '정보 사용 동의': `${CONTACT_CONSENT_TEXT} — 동의함`,
        email: values.contactEmail,
      }),
    });
    const body = (await res.json().catch(() => null)) as FormSubmitResponse | null;
    const ok = res.ok && (body?.success === true || body?.success === 'true');
    if (!ok) {
      throw new Error(`FormSubmit failed (${res.status})`, { cause: body });
    }
  } finally {
    clearTimeout(timer);
  }
}

function buildMailtoHref(values: ContentSubmissionCreateValues): string {
  const lines = [
    `이름 / 채널명: ${values.name}`,
    `회신 이메일: ${values.contactEmail}`,
    `연락처: ${values.contactPhone || '(미입력)'}`,
    `SNS / 채널 핸들: ${values.channelHandle || '(미입력)'}`,
    '',
    `원본 영상 링크: ${values.sourceVideoUrl}`,
    `주제: ${values.topic}`,
    `대상 고객: ${values.targetAudience}`,
    `원하는 행동: ${values.desiredAction}`,
    `참고사항: ${values.notes || '(없음)'}`,
    '',
    `[동의] ${CONTACT_CONSENT_TEXT}`,
  ];
  const subject = `[훅다발 콘텐츠 접수] ${values.name}`;
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

function formatKoreanDate(iso: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'long',
    timeZone: 'Asia/Seoul',
  }).format(new Date(iso));
}

export function ContentSubmissionForm() {
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const form = useForm<ContentSubmissionCreateInput, unknown, ContentSubmissionCreateValues>({
    resolver: zodResolver(ContentSubmissionCreate),
    defaultValues: {
      name: '',
      contactEmail: '',
      contactPhone: '',
      channelHandle: '',
      sourceVideoUrl: '',
      topic: '',
      targetAudience: '',
      desiredAction: '',
      notes: '',
      consent: false,
    },
  });

  async function onSubmit(values: ContentSubmissionCreateValues) {
    const estimatedFirstDeliveryDate = addBusinessDays(
      new Date(),
      FIRST_DELIVERY_BUSINESS_DAYS,
    ).toISOString();

    try {
      await sendViaFormSubmit(values);
      setResult({ values, estimatedFirstDeliveryDate, delivery: 'formsubmit' });
      toast.success('콘텐츠 접수가 완료되었습니다.');
    } catch (error) {
      // Server-side validation errors (if a Next.js API endpoint answers) stay inline.
      const serverBody = error instanceof Error ? error.cause : undefined;
      if (applyServerErrors(serverBody, form.setError)) {
        return;
      }
      // Offline / blocked / endpoint unavailable → keep the brief on screen and
      // offer a prefilled email so nothing the visitor typed is lost.
      setResult({ values, estimatedFirstDeliveryDate, delivery: 'mailto' });
      toast.error('온라인 전송에 실패했습니다. 이메일로 보내 주세요.');
    }
  }

  function startAnotherSubmission() {
    form.reset();
    setResult(null);
  }

  if (result) {
    const { values, delivery } = result;
    const sentOnline = delivery === 'formsubmit';

    return (
      <Card className="rounded-none border-border bg-background text-foreground shadow-2xl">
        <CardHeader className="space-y-5 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex size-12 items-center justify-center bg-primary text-primary-foreground">
              <Check className="size-6" aria-hidden />
            </div>
            {sentOnline ? (
              <Badge variant="outline" className="rounded-none border-primary text-primary">
                접수 완료
              </Badge>
            ) : (
              <Badge variant="outline" className="rounded-none border-destructive text-destructive">
                이메일 전송 필요
              </Badge>
            )}
          </div>
          <div>
            <CardTitle className="font-display text-h2 leading-tight tracking-[-0.035em]">
              좋은 재료를
              <br />
              받았습니다.
            </CardTitle>
            <CardDescription className="mt-5 max-w-lg text-body text-muted-foreground">
              {sentOnline
                ? `보내주신 영상과 아이디어를 확인하고, 훅다발의 콘텐츠 방향을 정리해 ${values.contactEmail}로 회신드리겠습니다.`
                : `지금은 온라인 전송이 막혀 있어 접수 내용이 이 화면에만 정리되었습니다. 아래 '이메일로 접수 내용 보내기' 버튼을 눌러 ${contactEmail}로 보내주세요.`}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-8 p-6 pt-0 sm:p-8 sm:pt-0">
          <Separator />

          {!sentOnline ? (
            <section
              className="border border-destructive/40 bg-destructive/5 p-5 sm:p-6"
              aria-labelledby="email-fallback-title"
            >
              <p id="email-fallback-title" className="text-eyebrow text-destructive">
                이메일 전송 필요
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                온라인 접수 서버에 연결되지 않았습니다. 아래 버튼을 누르면 메일 앱이 열리며 접수
                내용이 그대로 채워집니다. 받는 사람: {contactEmail}
              </p>
              <Button
                asChild
                size="lg"
                className="mt-4 h-12 w-full justify-between rounded-none px-5 shadow-brand transition-transform duration-200 hover:-translate-y-0.5"
              >
                <a href={buildMailtoHref(values)}>
                  이메일로 접수 내용 보내기
                  <Mail aria-hidden />
                </a>
              </Button>
            </section>
          ) : null}

          <section aria-labelledby="contact-info-title">
            <p id="contact-info-title" className="text-eyebrow text-primary">
              회신 받을 연락처
            </p>
            <dl className="mt-4 grid gap-4 border border-border bg-muted/30 p-4 sm:grid-cols-2 sm:p-5">
              <div className="min-w-0">
                <dt className="text-sm text-muted-foreground">이름 / 채널명</dt>
                <dd className="mt-1 break-words text-sm font-medium leading-6">{values.name}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-sm text-muted-foreground">회신 이메일</dt>
                <dd className="mt-1 break-all text-sm font-medium leading-6">
                  {values.contactEmail}
                </dd>
              </div>
              {values.contactPhone ? (
                <div className="min-w-0">
                  <dt className="text-sm text-muted-foreground">연락처</dt>
                  <dd className="mt-1 break-words text-sm leading-6">{values.contactPhone}</dd>
                </div>
              ) : null}
              {values.channelHandle ? (
                <div className="min-w-0">
                  <dt className="text-sm text-muted-foreground">SNS / 채널 핸들</dt>
                  <dd className="mt-1 break-all text-sm leading-6">{values.channelHandle}</dd>
                </div>
              ) : null}
            </dl>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              접수 확인과 상담 회신은 입력하신 이메일({values.contactEmail})로 발송됩니다.
            </p>
          </section>

          <section aria-labelledby="submission-summary-title">
            <p id="submission-summary-title" className="text-eyebrow text-primary">
              접수 내용
            </p>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="text-sm text-muted-foreground">원본 영상 링크</dt>
                <dd className="mt-1 break-all text-sm leading-6">
                  <a
                    href={values.sourceVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
                  >
                    {values.sourceVideoUrl}
                  </a>
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-sm text-muted-foreground">주제</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">
                  {values.topic}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-sm text-muted-foreground">대상 고객</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">
                  {values.targetAudience}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-sm text-muted-foreground">원하는 행동</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">
                  {values.desiredAction}
                </dd>
              </div>
              {values.notes ? (
                <div className="min-w-0 sm:col-span-2">
                  <dt className="text-sm text-muted-foreground">참고사항</dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">
                    {values.notes}
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section
            className="border border-primary/30 bg-primary/5 p-5 sm:p-6"
            aria-labelledby="delivery-date-title"
          >
            <p id="delivery-date-title" className="text-eyebrow text-primary">
              예상 첫 납기일
            </p>
            <p className="mt-2 font-display text-h3 tracking-[-0.025em]">
              {formatKoreanDate(result.estimatedFirstDeliveryDate)}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              접수일 기준 3영업일을 예상한 일정입니다.
            </p>
          </section>

          <section aria-labelledby="next-steps-title">
            <p id="next-steps-title" className="text-eyebrow text-primary">
              다음 진행 단계
            </p>
            <ol className="mt-5 grid gap-5 sm:grid-cols-3">
              {[
                ['01', '접수 확인'],
                ['02', '방향 정리'],
                ['03', '이메일 회신'],
              ].map(([number, label]) => (
                <li key={number} className="flex gap-3 border-l border-border pl-3">
                  <span className="font-mono text-sm text-primary">{number}</span>
                  <span className="text-sm leading-6">{label}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
            {sentOnline
              ? `담당자가 영업일 1일 이내 ${values.contactEmail}로 회신드리겠습니다.`
              : `이메일을 보내주시면 담당자가 영업일 1일 이내 ${values.contactEmail}로 회신드리겠습니다.`}
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full justify-between rounded-none border-border px-4 sm:w-auto"
            onClick={startAnotherSubmission}
          >
            다른 콘텐츠도 접수하기
            <RotateCcw aria-hidden />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="border border-border bg-background p-5 text-foreground shadow-2xl sm:p-7">
      <div className="mb-7 flex items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-eyebrow text-primary">무료 샘플 · 콘텐츠 브리프</p>
          <h3 className="mt-2 font-display text-h3 tracking-[-0.025em]">다음 영상을 알려주세요</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            롱폼 1편을 숏폼 3편으로 무료 제작해 5영업일 내 보내드립니다. 선착순 10곳, 약정 없음.
          </p>
        </div>
        <ArrowUpRight className="mt-1 size-5 text-primary" aria-hidden />
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>이름 / 채널명</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      autoComplete="name"
                      placeholder="예: 홍길동 · 채널명"
                      className="h-11 rounded-none border-input bg-muted/30 px-3 focus-visible:ring-primary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contactEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>회신 이메일</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      className="h-11 rounded-none border-input bg-muted/30 px-3 focus-visible:ring-primary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="contactPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    연락처 <span className="font-normal text-muted-foreground">(선택)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="tel"
                      autoComplete="tel"
                      placeholder="전화번호 또는 카카오톡 ID"
                      className="h-11 rounded-none border-input bg-muted/30 px-3 focus-visible:ring-primary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="channelHandle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    SNS / 채널 핸들{' '}
                    <span className="font-normal text-muted-foreground">(선택)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="@channel · https://youtube.com/@..."
                      className="h-11 rounded-none border-input bg-muted/30 px-3 focus-visible:ring-primary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="sourceVideoUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>원본 영상 링크</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="url"
                    placeholder="https://youtube.com/..."
                    className="h-11 rounded-none border-input bg-muted/30 px-3 focus-visible:ring-primary"
                  />
                </FormControl>
                <FormDescription>
                  편집할 영상이나 자료를 확인할 수 있는 링크를 남겨주세요.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="topic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>주제</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="예: 고객이 자주 하는 오해"
                      className="h-11 rounded-none border-input bg-muted/30 px-3 focus-visible:ring-primary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="targetAudience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>대상 고객</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="예: 첫 창업을 준비하는 사람"
                      className="h-11 rounded-none border-input bg-muted/30 px-3 focus-visible:ring-primary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="desiredAction"
            render={({ field }) => (
              <FormItem>
                <FormLabel>원하는 행동</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="시청자가 영상을 본 뒤 무엇을 하길 바라나요?"
                    className="min-h-24 resize-y rounded-none border-input bg-muted/30 px-3 py-3 focus-visible:ring-primary"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  참고사항 <span className="font-normal text-muted-foreground">(선택)</span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="브랜드 톤, 꼭 넣고 싶은 내용, 피하고 싶은 표현 등"
                    className="min-h-28 resize-y rounded-none border-input bg-muted/30 px-3 py-3 focus-visible:ring-primary"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="consent"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start gap-3 space-y-0 border border-border bg-muted/30 p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value === true}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                    className="mt-1 rounded-none"
                  />
                </FormControl>
                <div className="min-w-0 space-y-1">
                  <FormLabel className="text-sm font-normal leading-6">
                    {CONTACT_CONSENT_TEXT} <span className="text-destructive">(필수)</span>
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />

          <Button
            type="submit"
            size="lg"
            disabled={form.formState.isSubmitting}
            className="mt-2 h-12 w-full justify-between rounded-none px-5 shadow-brand transition-transform duration-200 hover:-translate-y-0.5"
          >
            {form.formState.isSubmitting ? '접수하는 중…' : '무료 샘플 신청하기'}
            {form.formState.isSubmitting ? (
              <LoaderCircle className="animate-spin" aria-hidden />
            ) : (
              <ArrowUpRight aria-hidden />
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
