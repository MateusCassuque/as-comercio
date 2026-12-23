"use client";

import * as A from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

export const Accordion = A.Root;

export const AccordionItem = ({
  className = "",
  ...props
}: A.AccordionItemProps) => (
  <A.Item
    className={
      "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-100 transition-shadow data-[state=open]:shadow-xl data-[state=open]:ring-ember/40 " +
      className
    }
    {...props}
  />
);

export const AccordionTrigger = ({
  children,
  ...props
}: A.AccordionTriggerProps) => (
  <A.Header>
    <A.Trigger
      className="group flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold"
      {...props}
    >
      {children}
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mist text-royal transition-colors group-data-[state=open]:bg-ember group-data-[state=open]:text-navy-deep">
        <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
      </span>
    </A.Trigger>
  </A.Header>
);

export const AccordionContent = ({
  children,
  ...props
}: A.AccordionContentProps) => (
  <A.Content
    className="overflow-hidden px-6 text-slate-600 data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
    {...props}
  >
    <div className="pb-5">{children}</div>
  </A.Content>
);
