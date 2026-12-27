"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Wide screens: the picture stays in place and changes as the services scroll past it. */
export function ServiceStage({ steps }: { steps: { id: string; picture: ReactNode; text: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    // The current service is the last one that starts above the middle of the screen. Counting them,
    // instead of following each one, stays right when the visitor jumps up or down the page.
    const observer = new IntersectionObserver(
      () => setActive(Math.max(0, items.filter((item) => item.getBoundingClientRect().top < innerHeight / 2).length - 1)),
      { root: document, rootMargin: "100000px 0px -50% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="hidden grid-cols-[1.15fr_1fr] lg:grid">
      <div className="sticky top-0 h-dvh overflow-hidden bg-sky">
        {steps.map((step, index) => (
          <div key={step.id} className={`absolute inset-0 transition-[opacity,scale] duration-1000 ease-out ${index === active ? "opacity-100" : "scale-105 opacity-0"}`} aria-hidden={index !== active}>
            {step.picture}
          </div>
        ))}
      </div>
      <ol ref={list} className="py-[14vh]">
        {steps.map((step, index) => (
          <li key={step.id} data-active={index === active || undefined} className="group flex min-h-[52vh] items-center px-14 xl:px-24">
            {step.text}
          </li>
        ))}
      </ol>
    </div>
  );
}
