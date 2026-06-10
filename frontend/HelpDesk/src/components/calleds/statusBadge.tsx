import { CheckCircle2, CircleDot } from "lucide-react";
import type { CalledStatus } from "../../types/management";

const statusConfig = {
  OPEN: {
    label: "Aberto",
    classes: "bg-[#f8d7e2] text-[#df4d7a]",
  },
  IN_SERVICE: {
    label: "Em atendimento",
    classes: "bg-[#dce6fb] text-[#3d67c9]",
  },
  CLOSED: {
    label: "Encerrado",
    classes: "bg-[#dcebcf] text-[#4b8a33]",
  },
} satisfies Record<CalledStatus, { label: string; classes: string }>;

export function StatusBadge({
  status,
  compact = false,
}: {
  status: CalledStatus;
  compact?: boolean;
}) {
  const config = statusConfig[status];
  const Icon = status === "CLOSED" ? CheckCircle2 : CircleDot;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-medium ${config.classes}`}
      title={config.label}
    >
      <Icon size={11} />
      {!compact && config.label}
    </span>
  );
}
