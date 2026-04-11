type SectionLabelProps = {
  label: string;
};

export function SectionLabel({ label }: SectionLabelProps) {
  return (
    <p className="px-4 text-xs uppercase tracking-wider text-neutral-500">
      {label}
    </p>
  );
}
