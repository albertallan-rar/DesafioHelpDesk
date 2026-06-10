type SectionPageProps = {
  title: string;
  description: string;
};

export function SectionPage({ title, description }: SectionPageProps) {
  return (
    <section className="min-h-full px-6 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1200px]">
        <header>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#243ab5]">
            {title}
          </h1>
          <p className="mt-2 text-sm text-[#717680]">{description}</p>
        </header>

        <div className="mt-6 min-h-[360px] rounded-xl border border-[#e2e4e9] bg-white shadow-[0_1px_2px_rgba(18,24,40,0.03)]" />
      </div>
    </section>
  );
}
