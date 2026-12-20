export function PageHeader({ title, description, actions }) {
    return (<div className="flex flex-col gap-4 border-b border-[#edf0f2] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] text-[#252b34] sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-[#66758b]">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>);
}
