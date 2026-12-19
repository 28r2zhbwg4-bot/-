// @polsia:user-owned — starter home served at /. Replace it in place, or delete
// this route group before adding another page that resolves to /.

import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Clapperboard,
  Scissors,
  Send,
  Sparkles,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ContentSubmissionForm } from '@/components/custom/content-submission-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { contactEmail } from '@/lib/brand';
import { siteDescription, siteName } from '@/lib/site';
import { cn } from '@/lib/utils';

// Keep this a Server Component so it can export metadata.
export const metadata: Metadata = {
  title: { absolute: siteName },
  description: siteDescription,
  // Do not export an explicit openGraph object here; that suppresses the
  // file-based opengraph-image.tsx for the home route.
  alternates: { canonical: '/' },
};

const OUTPUTS = [
  {
    icon: Clapperboard,
    title: '플랫폼별 훅과 대본',
    description: '같은 전문성도 틱톡, 릴스, 쇼츠에 맞는 첫 3초로 다시 설계합니다.',
    result: '시선을 붙잡는 시작',
  },
  {
    icon: Scissors,
    title: '인공지능 보조 편집과 자막',
    description: '핵심 장면을 빠르게 골라 리듬감 있는 컷과 읽기 쉬운 자막을 만듭니다.',
    result: '월 12–40편',
  },
  {
    icon: Send,
    title: '표지와 게시 전략',
    description: '채널의 다음 콘텐츠까지 이어지도록 표지 이미지와 발행 흐름을 정리합니다.',
    result: '꾸준한 발행 루틴',
  },
  {
    icon: BarChart3,
    title: '월간 성과 리포트',
    description: '도달률과 반응을 읽고 다음 달 훅과 주제를 더 날카롭게 다듬습니다.',
    result: '측정 가능한 개선',
  },
] as const;

const PROCESS = [
  ['01', '재료 수집', '긴 영상, 강의 자료, 고객의 질문을 한곳에 모읍니다.'],
  ['02', '훅과 대본 설계', '전문 지식을 시청자의 문제와 연결되는 짧은 장면으로 나눕니다.'],
  ['03', '제작과 검수', '편집, 자막, 표지를 마치고 브랜드 톤에 맞춰 함께 확인합니다.'],
  ['04', '발행과 회고', '채널별로 발행하고 반응을 기록해 다음 달 제작에 반영합니다.'],
] as const;

const FREE_SAMPLE_POINTS = [
  '롱폼 1편 → 숏폼 3편 (서로 다른 훅 3안)',
  '5영업일 내 전달',
  '선착순 10곳',
  '약정 없음 · 마음에 안 들면 그대로 끝',
] as const;

const PLANS = [
  {
    name: '스타터',
    episodes: '월 12편',
    description: '가볍게 숏폼을 시작하는 전문가용',
    launchPrice: '290,000원',
    regularPrice: '390,000원',
    features: ['원본 1편 기준', '쇼츠 · 릴스 · 틱톡 규격', '월간 성과 리포트'],
    recommended: false,
  },
  {
    name: '그로스',
    episodes: '월 24편',
    description: '훅 테스트로 반응을 보며 키우는 플랜',
    launchPrice: '490,000원',
    regularPrice: '690,000원',
    features: ['원본 2편 기준', '훅 A/B 2안', '게시 캘린더 · 월간 리포트'],
    recommended: true,
  },
  {
    name: '프로',
    episodes: '월 40편',
    description: '물량과 운영까지 맡기는 채널용',
    launchPrice: '790,000원',
    regularPrice: '1,090,000원',
    features: ['원본 4편 기준', '업로드 대행 포함', '주간 체크인 · 월간 리포트'],
    recommended: false,
  },
] as const;

export default function SetupPlaceholder() {
  return (
    <main className="overflow-hidden">
      <section id="top" className="relative border-b border-border">
        <div className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full border border-primary/20" />
        <div className="pointer-events-none absolute right-24 top-24 size-40 rounded-full border border-primary/30" />
        <div className="container-page relative grid min-h-[calc(100svh-3.5rem)] items-end gap-14 py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(19rem,0.85fr)] lg:gap-20 lg:py-24">
          <div className="max-w-3xl self-center animate-in fade-in slide-in-from-bottom-3 duration-700">
            <Badge
              variant="outline"
              className="mb-8 border-primary/40 bg-primary/5 px-3 py-1 text-primary"
            >
              {siteName} · 원격 숏폼 콘텐츠 대행사
            </Badge>
            <h1 className="max-w-4xl font-display text-[clamp(3.6rem,10vw,8.2rem)] leading-[0.92] tracking-[-0.065em] text-balance">
              한 편의 전문성을
              <br />
              <span className="text-primary">매달 쓸 수 있는</span>
              <br />
              숏폼으로.
            </h1>
            <div className="mt-10 grid gap-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <p className="max-w-xl text-body-lg text-muted-foreground">
                {siteDescription}. 고객이 이미 가진 긴 영상과 지식을 플랫폼별 콘텐츠로 다시 엮어,
                꾸준히 발행하고 더 빨리 배울 수 있게 합니다.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  asChild
                  size="lg"
                  className="rounded-none px-6 shadow-brand transition-transform duration-200 hover:-translate-y-1"
                >
                  <Link href="#contact">
                    상담 시작하기
                    <ArrowUpRight aria-hidden />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="link"
                  size="lg"
                  className="rounded-none px-2 text-foreground"
                >
                  <Link href="#pricing">
                    요금제 보기
                    <ArrowDownRight aria-hidden />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="link"
                  size="lg"
                  className="rounded-none px-2 text-foreground"
                >
                  <Link href="#process">
                    제작 과정 보기
                    <ArrowDownRight aria-hidden />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <Card className="relative rounded-none border-primary/30 bg-card/80 shadow-xl backdrop-blur animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
            <CardContent className="p-5 sm:p-7">
              <div className="flex items-start justify-between border-b border-border pb-5">
                <div>
                  <p className="text-caption font-semibold uppercase tracking-[0.14em] text-primary">
                    이번 달 제작 보드
                  </p>
                  <p className="mt-2 font-display text-h3">전문성 → 발행물</p>
                </div>
                <Sparkles className="size-5 text-primary" aria-hidden />
              </div>

              <div className="grid grid-cols-3 divide-x divide-border py-6">
                <div className="pr-3">
                  <p className="text-caption text-muted-foreground">원본</p>
                  <p className="mt-2 font-display text-h2">01</p>
                  <p className="text-small text-muted-foreground">긴 영상</p>
                </div>
                <div className="px-3">
                  <p className="text-caption text-muted-foreground">분해</p>
                  <p className="mt-2 font-display text-h2">12</p>
                  <p className="text-small text-muted-foreground">핵심 장면</p>
                </div>
                <div className="pl-3">
                  <p className="text-caption text-muted-foreground">발행</p>
                  <p className="mt-2 font-display text-h2 text-primary">24</p>
                  <p className="text-small text-muted-foreground">숏폼 편수</p>
                </div>
              </div>

              <div className="space-y-2">
                {[
                  '고객의 가장 큰 오해를 뒤집는 훅',
                  '저장하고 싶은 3단계 체크리스트',
                  '상담 전환으로 이어지는 사례 장면',
                ].map((item, index) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 border border-border bg-muted/40 px-3 py-3 text-small transition-colors duration-200 hover:border-primary/50 hover:bg-accent"
                  >
                    <span className="font-mono text-caption text-primary">0{index + 1}</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between text-caption text-muted-foreground">
                <span>틱톡 · 인스타그램 릴스 · 유튜브 쇼츠</span>
                <span className="inline-flex items-center gap-1 text-primary">
                  제작 중 <span className="size-1.5 rounded-full bg-primary" />
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="features" className="bg-foreground text-background">
        <div className="container-page grid gap-14 py-section-lg lg:grid-cols-[0.75fr_1.25fr] lg:gap-24">
          <div className="max-w-md">
            <p className="text-eyebrow text-primary">서비스의 핵심</p>
            <h2 className="mt-5 font-display text-h1 leading-[1.02] tracking-[-0.045em] text-balance">
              소재는 하나,
              <br />
              장면은 서른 개.
            </h2>
            <p className="mt-7 text-body-lg text-background/70">
              편집만 대신하지 않습니다. 한 편의 강의와 상담 속에서 고객이 멈춰 듣고, 저장하고, 다음
              행동을 하게 만드는 순간을 찾아냅니다.
            </p>
          </div>

          <div className="border-t border-background/20">
            {OUTPUTS.map(({ icon: Icon, title, description, result }, index) => (
              <div
                key={title}
                className="grid gap-5 border-b border-background/20 py-7 transition-colors duration-200 hover:bg-background/5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start sm:gap-7"
              >
                <div className="flex size-11 items-center justify-center border border-primary/60 text-primary">
                  <Icon className="size-5" aria-hidden />
                </div>
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-caption text-primary">0{index + 1}</span>
                    <h3 className="font-display text-h4">{title}</h3>
                  </div>
                  <p className="mt-2 max-w-xl text-small text-background/65">{description}</p>
                </div>
                <p className="text-small font-semibold text-primary sm:pt-2">{result}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="process" className="section-lg">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-eyebrow">매달 반복되는 제작 리듬</p>
              <h2 className="mt-4 max-w-2xl font-display text-h1 leading-[1.04] tracking-[-0.045em] text-balance">
                아이디어가 쌓이고,
                <br />
                채널이 자랍니다.
              </h2>
            </div>
            <p className="max-w-sm text-muted-foreground">
              복잡한 협업은 줄이고, 다음 달에도 이어지는 한 가지 흐름으로 운영합니다.
            </p>
          </div>

          <div className="divide-y divide-border">
            {PROCESS.map(([number, title, description]) => (
              <div
                key={number}
                className="grid gap-4 py-7 md:grid-cols-[5rem_14rem_minmax(0,1fr)] md:items-center md:gap-8"
              >
                <span className="font-mono text-small text-primary">{number}</span>
                <h3 className="font-display text-h3 tracking-[-0.025em]">{title}</h3>
                <p className="max-w-xl text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-4 border border-border bg-muted/40 p-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border sm:p-0">
            {[
              ['12–40편', '월간 제작량'],
              ['3개 채널', '플랫폼별 최적화'],
              ['1회 리포트', '다음 달 개선안'],
            ].map(([value, label]) => (
              <div key={label} className="px-5 py-4 first:pl-0 last:pr-0">
                <p className="font-display text-h3 text-primary">{value}</p>
                <p className="mt-1 text-small text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="section-lg border-y border-border bg-muted/30">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-eyebrow">오퍼 &amp; 요금제</p>
              <h2 className="mt-4 max-w-2xl font-display text-h1 leading-[1.04] tracking-[-0.045em] text-balance">
                먼저 무료로 3편,
                <br />
                마음에 들면 월 단위로.
              </h2>
            </div>
            <p className="max-w-sm text-muted-foreground">
              롱폼 1편을 숏폼 3편으로 만들어 보내드립니다. 계약도 자동 결제도 없습니다.
            </p>
          </div>

          <div className="mt-10 grid gap-6 border border-primary bg-primary/5 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
            <div>
              <Badge
                variant="outline"
                className="border-primary/40 bg-background px-3 py-1 text-primary"
              >
                무료 샘플
              </Badge>
              <h3 className="mt-4 font-display text-h2 leading-tight tracking-[-0.035em]">
                롱폼 1편 → <span className="text-primary">숏폼 3편</span>
              </h3>
              <p className="mt-3 max-w-lg text-muted-foreground">
                이미 가지고 있는 긴 영상 1편을 서로 다른 훅의 세로형 숏폼 3편(자막 포함)으로 만들어
                드립니다.
              </p>
            </div>
            <div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {FREE_SAMPLE_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 border border-border bg-background px-3 py-3 text-small"
                  >
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                size="lg"
                className="mt-5 h-11 w-full justify-between rounded-none px-5 shadow-brand transition-transform duration-200 hover:-translate-y-0.5"
              >
                <Link href="#contact">
                  무료 샘플 신청하기
                  <ArrowUpRight aria-hidden />
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="font-display text-h3 tracking-[-0.025em]">런치 요금제</h3>
            <p className="text-small text-muted-foreground">
              선착 5팀 기준 · 월 단위 해지(약정 없음) · 수정 2회/편 포함
            </p>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  'relative flex flex-col border bg-background p-6',
                  plan.recommended ? 'border-primary shadow-xl' : 'border-border',
                )}
              >
                {plan.recommended ? (
                  <Badge className="absolute right-5 top-5 rounded-none">추천</Badge>
                ) : null}
                <p className="font-display text-h3 tracking-[-0.025em]">{plan.name}</p>
                <p className="mt-1 text-small text-muted-foreground">
                  {plan.episodes} · {plan.description}
                </p>
                <div className="mt-5 border-t border-border pt-5">
                  <p className="font-display text-h2 text-primary">
                    {plan.launchPrice}
                    <span className="font-body text-body text-muted-foreground"> /월</span>
                  </p>
                  <p className="mt-1 text-small text-muted-foreground">
                    정가 <span className="line-through">{plan.regularPrice}</span> /월
                  </p>
                </div>
                <ul className="mt-5 flex-1 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-small">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  variant={plan.recommended ? 'default' : 'outline'}
                  className="mt-6 h-11 justify-between rounded-none px-4"
                >
                  <Link href="#contact">
                    {plan.name} 상담하기
                    <ArrowUpRight aria-hidden />
                  </Link>
                </Button>
              </div>
            ))}
          </div>

          <p className="mt-6 text-small text-muted-foreground">
            런치 가격은 선착 5팀 기준이며 이후 정가로 전환됩니다. 모든 플랜 월 단위 해지로 약정이
            없고, 원본·완성본 소유권은 고객에게 있습니다.
          </p>
        </div>
      </section>

      <section id="contact" className="section pt-0">
        <div className="container-page">
          <div className="relative overflow-hidden bg-primary px-6 py-12 text-primary-foreground sm:px-10 sm:py-16 lg:px-16">
            <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border border-primary-foreground/20" />
            <div className="pointer-events-none absolute bottom-0 right-20 size-24 rounded-full bg-primary-foreground/10" />
            <div className="relative grid gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(23rem,0.9fr)] lg:items-start lg:gap-14">
              <div className="max-w-2xl">
                <p className="text-eyebrow text-primary-foreground/70">
                  다음 달 콘텐츠를 미리 시작하세요
                </p>
                <h2 className="mt-5 font-display text-h1 leading-[1.02] tracking-[-0.045em] text-balance">
                  전문성은 이미 있습니다.
                  <br />
                  이제 꺼내 쓸 차례입니다.
                </h2>
                <p className="mt-6 max-w-xl text-body-lg text-primary-foreground/75">
                  먼저 무료 샘플로 확인해 보세요. 기존 롱폼 1편을 숏폼 3편으로 만들어 5영업일 내
                  보내드립니다(선착순 10곳, 약정 없음). 현재 가지고 있는 영상이나 아이디어를 아래
                  폼에 남겨주세요.
                </p>
              </div>
              <ContentSubmissionForm />
            </div>
            <Separator className="my-8 bg-primary-foreground/20" />
            <div className="flex flex-col gap-2 text-small text-primary-foreground/70 sm:flex-row sm:items-center sm:justify-between">
              <span>{contactEmail}</span>
              <span className="inline-flex items-center gap-2">
                <Check className="size-4" aria-hidden />첫 상담은 현재 콘텐츠부터
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
