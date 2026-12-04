import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { ResumeLink } from "@/components/ui/ResumeLink";
import { WorkSection } from "@/components/sections/pitch/PitchWork";
import { ScrollRevealText, type Segment } from "@/components/sections/pinterest/ScrollRevealText";
import { pitchWork } from "@/data/pitch-work";

import { PortfolioChat } from "./PortfolioChat";

export const metadata: Metadata = {
  title: "Hey Meta",
  description: "Alayna Huynh’s pitch for Meta’s Product Design Intern, Human Interface role.",
  robots: { index: false, follow: true },
};

const pitch: Segment[][] = [
  [
    { text: "I’m " },
    { text: "Alayna Huynh", strong: true },
    { text: ", a product designer at the University of Michigan, and I’d love to spend " },
    { text: "Summer 2027 designing with Meta’s Human Interface team", strong: true },
    { text: "." },
  ],
  [
    { text: "I grew up drawing, painting, and building things with my hands. Now I make apps and websites, and my favorite part is still getting an idea to the point where someone can try it. At Meta, I’d love to explore how people learn to use unfamiliar interfaces and what makes a new interaction feel natural." },
  ],
  [
    { text: "I talk to the people I design for, " },
    { text: "let what they tell me change the plan", strong: true },
    { text: ", and build what I design so the details make it all the way to launch." },
  ],
];

const work = ["mymuseum", "coursepilot", "nudge", "jurnee", "vietnamese-noodle-house"].map(
  (slug) => pitchWork[slug],
);

export default function MetaPage() {
  return (
    <div className="bg-background">
      <section className="relative isolate overflow-hidden rounded-b-[32px] bg-[#092e70] bg-[linear-gradient(90deg,#082657aa,transparent_72%),radial-gradient(ellipse_at_85%_8%,#83ddf8_0%,transparent_54%),radial-gradient(ellipse_at_75%_75%,#8c7bdf_0%,transparent_46%),linear-gradient(120deg,#092e70_20%,#0879ce_62%,#53b7e9)] text-white sm:rounded-b-[48px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-[40%] left-[28%] h-[130%] w-[88%] rotate-35 rounded-[50%] border border-[#d3faff]/55" />
          <div className="absolute top-[20%] -left-[18%] h-[105%] w-[135%] -rotate-18 rounded-[50%] border border-[#d3faff]/35" />
          <div className="absolute top-[28%] right-0 left-0 border-t border-[#d3faff]/35" />
        </div>
        <Container className="pt-28 sm:pt-32">
          <div className="mx-auto grid min-h-[calc(100svh-8rem)] max-w-6xl items-center gap-12 pb-24 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            <div className="text-center [text-shadow:0_2px_12px_#082657] lg:text-left">
              <p className="font-alayna-handwriting text-4xl text-white/90 sm:text-5xl">hey Meta,</p>
              <h1 className="mt-3 font-heading text-[3.25rem] leading-[0.95] font-semibold tracking-tight text-balance sm:text-7xl lg:text-[5.25rem]">
                Come walk through my work.
              </h1>
              <p className="mx-auto mt-7 max-w-md text-lg text-white/90 sm:text-xl lg:mx-0">
                Product designer at the University of Michigan who builds what I design.
              </p>
            </div>

            <PortfolioChat />
          </div>
        </Container>
        <a
          href="#pitch"
          aria-label="Scroll to my pitch"
          className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full px-4 py-2 text-2xl text-white transition-transform hover:translate-y-1 focus-visible:outline-2 motion-reduce:transition-none"
        >
          <span aria-hidden="true">↓</span>
        </a>
      </section>

      <Container className="pb-20 sm:pb-28">
        <section id="pitch" aria-label="About me" className="mx-auto max-w-3xl scroll-mt-28 pt-12 sm:pt-20">
          <ScrollRevealText
            paragraphs={pitch}
            className="space-y-6 text-xl leading-relaxed text-foreground sm:text-[1.5rem] sm:leading-relaxed"
          />
        </section>

        <section aria-labelledby="work-title" className="mx-auto mt-20 max-w-6xl sm:mt-28">
          <Heading level={2} id="work-title" className="font-heading">Selected work</Heading>
          <div className="mt-12 space-y-24 sm:mt-16 md:space-y-[140px]">
            {work.map((entry, index) => (
              <WorkSection key={entry.slug} entry={entry} index={index} />
            ))}
          </div>
        </section>

        <section aria-labelledby="chat" className="mx-auto mt-20 max-w-3xl border-t border-border pt-16 text-center sm:mt-28">
          <Heading level={2} id="chat" className="font-alayna-handwriting text-4xl font-normal sm:text-5xl">
            Let’s chat.
          </Heading>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            This was the short version. I&apos;d love to walk you through the full story behind any of this and show you why I&apos;d be a great fit for meta.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-medium">
            <a className="underline underline-offset-4" href="mailto:aahuynh@umich.edu?subject=Hi%20from%20Meta">Email me</a>
            <ResumeLink className="underline underline-offset-4">Resume</ResumeLink>
            <Link href="/#work" className="underline underline-offset-4">Full portfolio</Link>
          </div>
        </section>
      </Container>
    </div>
  );
}
