"use client";

import Image from "next/image";
import { useState } from "react";

const prompts = [
  {
    label: "3D interaction",
    question: "What should I look at first?",
    reply: "Start with MyMuseum. I built a gallery you can walk through. When testers missed pieces as they explored, I added a Grid View so they could see the whole collection.",
    project: "MyMuseum",
    href: "#mymuseum",
  },
  {
    label: "AI design",
    question: "How do you design AI people can check?",
    reply: "In CoursePilot, I linked answers to course materials and let students adjust their plans. In testing, students wanted clearer reasons for why one assignment came before another.",
    project: "CoursePilot",
    href: "#coursepilot",
  },
  {
    label: "Teamwork",
    question: "What happens when research changes the plan?",
    reply: "On Nudge, five interviews helped our team shift from daily health habits to a travel checklist organized around departure deadlines.",
    project: "Nudge",
    href: "#nudge",
  },
];

export function PortfolioChat() {
  const [selected, setSelected] = useState(0);
  const prompt = prompts[selected];

  return (
    <section aria-labelledby="portfolio-chat-title" className="mx-auto w-full max-w-lg rounded-[30px] border border-white/50 bg-white/25 p-2 shadow-[0_24px_75px_#07285d66] backdrop-blur-sm">
      <div className="rounded-[23px] bg-[#f8fbff] p-4 text-[#152642] sm:p-6">
        <header className="flex items-center gap-3 border-b border-[#dbe7f8] pb-4">
          <Image
            src="/images/meta/alayna-avatar.jpg"
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-full object-cover object-[center_36%]"
          />
          <h2 id="portfolio-chat-title" className="text-base font-semibold">Ask Alayna about her work</h2>
        </header>

        <div aria-live="polite" className="mt-4 grid gap-3 text-sm leading-relaxed">
          <p className="max-w-[90%] justify-self-end rounded-2xl rounded-br-sm bg-[#deebff] px-4 py-2.5 font-medium">
            {prompt.question}
          </p>
          <div className="rounded-2xl rounded-tl-sm border border-[#e0e8f4] bg-white p-3 sm:p-4">
            <p>{prompt.reply}</p>
            {selected === 0 && (
              <Image
                src="/images/projects/mymuseum/posters/final-walk.jpg"
                alt="Inside a walkable MyMuseum gallery"
                width={480}
                height={180}
                sizes="(min-width: 1024px) 420px, 85vw"
                className="mt-3 h-24 w-full rounded-xl object-cover sm:h-28"
              />
            )}
            <a href={prompt.href} className="mt-3 inline-block font-semibold text-[#174f9a] underline underline-offset-4">
              Explore {prompt.project} <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <div role="group" aria-label="Choose a question" className="mt-4 flex flex-wrap gap-2">
          {prompts.map(({ label }, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className="cursor-pointer rounded-full border border-[#bfd2ed] px-3 py-1.5 text-xs font-semibold text-[#1b4882] hover:bg-[#eaf2ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174f9a] aria-pressed:border-[#174f9a] aria-pressed:bg-[#174f9a] aria-pressed:text-white"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
