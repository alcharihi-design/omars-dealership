export function FormRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-sm text-gray-700">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}
