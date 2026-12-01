import { useId, useState } from "react";
import { Plus } from "lucide-react";

interface FaqAccordionProps {
  items: { q: string; a: string }[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const id = useId();

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((faq, i) => {
        const open = openIndex === i;
        return (
          <div key={i} className={`overflow-hidden rounded-2xl border bg-white transition-colors ${open ? "border-line-strong" : "border-line"}`}>
            <button
              onClick={() => setOpenIndex(open ? null : i)}
              aria-expanded={open}
              aria-controls={`${id}-${i}`}
              className="group flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-6"
            >
              <span className="text-[1.05rem] font-extrabold leading-snug text-ink sm:text-[1.12rem]">{faq.q}</span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                  open ? "rotate-45 bg-ink text-white" : "bg-panel text-ink group-hover:bg-line"
                }`}
              >
                <Plus size={16} />
              </span>
            </button>
            {/* Always in the DOM and only collapsed, so crawlers read the answers (prices, terms) */}
            <div
              id={`${id}-${i}`}
              aria-hidden={!open}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-6 pr-14 text-[1rem] leading-relaxed text-body sm:px-6 sm:pr-16">
                  {faq.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
