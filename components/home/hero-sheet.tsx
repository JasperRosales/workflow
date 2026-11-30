/** Decorative resume sheet for the home hero (hidden on small screens). */
function Line({ w, strong }: { w: string; strong?: boolean }) {
  return (
    <span
      className={strong ? "block h-2 bg-foreground/70" : "block h-1.5 bg-foreground/20"}
      style={{ width: w }}
    />
  )
}

function Block({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="border-b-2 border-[#1e3a5f] pb-1 text-[9px] font-bold tracking-[0.14em] text-[#1e3a5f] uppercase">
        {title}
      </p>
      {lines.map((w, i) => (
        <Line key={i} w={w} strong={i === 0} />
      ))}
    </div>
  )
}

export function HeroSheet() {
  return (
    <div aria-hidden className="relative mx-auto hidden h-[460px] w-[360px] lg:block">
      <div className="absolute inset-0 translate-x-5 translate-y-4 rotate-[3deg] border-2 border-foreground bg-muted" />
      <div className="absolute inset-0 -rotate-[1.5deg] border-2 border-foreground bg-white p-7 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex flex-col items-center gap-1.5 pb-5">
          <p className="font-heading text-2xl font-extrabold">Alex Morgan</p>
          <p className="text-xs font-semibold text-[#1e3a5f]">Senior Frontend Engineer</p>
          <Line w="70%" />
        </div>
        <div className="flex flex-col gap-4">
          <Block title="Summary" lines={["100%", "92%"]} />
          <div className="flex flex-col gap-1.5">
            <p className="border-b-2 border-[#1e3a5f] pb-1 text-[9px] font-bold tracking-[0.14em] text-[#1e3a5f] uppercase">
              Work experience
            </p>
            <Line w="55%" strong />
            <span className="relative block h-1.5 w-[88%] bg-foreground/20">
              <span className="absolute -inset-x-1 -inset-y-1.5 -z-0 bg-highlight/80 mix-blend-multiply" />
            </span>
            <Line w="94%" />
            <Line w="76%" />
          </div>
          <Block title="Education" lines={["60%", "80%"]} />
          <Block title="Skills" lines={["90%", "70%"]} />
        </div>
      </div>
      <div className="absolute -right-6 bottom-10 flex size-28 rotate-[-12deg] flex-col items-center justify-center rounded-full border-[3px] border-success bg-white/80 text-success">
        <span className="text-[10px] font-bold tracking-[0.2em]">ATS SCORE</span>
        <span className="font-heading text-4xl leading-none font-extrabold">86</span>
        <span className="text-[10px] font-bold">out of 100</span>
      </div>
    </div>
  )
}
