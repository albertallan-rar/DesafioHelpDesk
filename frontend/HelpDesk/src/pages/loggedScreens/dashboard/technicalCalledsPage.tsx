import { CheckCircle2, CirclePlay, Pencil } from "lucide-react";
import { useNavigate } from "react-router";
import { StatusBadge } from "../../../components/calleds/statusBadge";
import { TableMessage } from "../../../components/management/managementPage";
import { useTechnicalCalleds } from "../../../hooks/useCalleds";
import type { Called, CalledStatus } from "../../../types/management";

const statusOrder: CalledStatus[] = ["IN_SERVICE", "OPEN", "CLOSED"];
const statusLabels: Record<CalledStatus, string> = {
  IN_SERVICE: "Em atendimento",
  OPEN: "Aberto",
  CLOSED: "Encerrado",
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function TechnicalCalledsPage() {
  const navigate = useNavigate();
  const { data: calleds, isPending, isError } = useTechnicalCalleds();

  if (isPending) {
    return <div className="p-6"><TableMessage>Carregando chamados...</TableMessage></div>;
  }

  if (isError || !calleds) {
    return <div className="p-6"><TableMessage>Não foi possível carregar os chamados.</TableMessage></div>;
  }

  return (
    <section className="min-h-full px-4 pb-8 pt-5 sm:px-6 md:px-8 md:pt-8">
      <div className="mx-auto max-w-[1100px]">
        <h1 className="mb-6 text-xl font-semibold text-[#243ab5]">
          Meus chamados
        </h1>

        <div className="space-y-6">
          {statusOrder.map((status) => {
            const statusCalleds = calleds.filter(
              (called) => called.status === status,
            );

            return (
              <div key={status}>
                <div className="mb-3">
                  <StatusBadge status={status} />
                </div>
                {statusCalleds.length === 0 ? (
                  <p className="text-xs text-[#9297a2]">
                    Nenhum chamado {statusLabels[status].toLowerCase()}.
                  </p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-3">
                    {statusCalleds.map((called) => (
                      <CalledCard
                        key={called.id}
                        called={called}
                        onOpen={() => navigate(`/chamados/${called.id}`)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CalledCard({ called, onOpen }: { called: Called; onOpen: () => void }) {
  const total =
    Number(called.basePrice ?? 0) +
    called.additionalServices.reduce(
      (sum, service) => sum + Number(service.price),
      0,
    );

  return (
    <article className="rounded-lg border border-[#e2e4e9] bg-white p-4">
      <div className="flex items-start justify-between">
        <span className="text-[9px] text-[#717680]">{called.id.slice(0, 5)}</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={onOpen}
            className="flex h-7 w-7 items-center justify-center rounded bg-[#eceef0] text-[#69707d]"
            aria-label="Editar chamado"
          >
            <Pencil size={12} />
          </button>
          {called.status !== "CLOSED" ? (
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex h-7 items-center gap-1 rounded bg-[#202124] px-2.5 text-[9px] text-white"
            >
              {called.status === "OPEN" ? (
                <CirclePlay size={11} />
              ) : (
                <CheckCircle2 size={11} />
              )}
              {called.status === "OPEN" ? "Iniciar" : "Encerrar"}
            </button>
          ) : null}
        </div>
      </div>
      <h2 className="mt-1 truncate text-xs font-semibold">{called.title}</h2>
      <p className="mt-1 truncate text-[9px] text-[#717680]">
        {called.service?.title ?? called.serviceCategory}
      </p>
      <div className="mt-4 flex items-center justify-between text-[9px]">
        <span>{dateFormatter.format(new Date(called.updatedAt))}</span>
        <strong>{currencyFormatter.format(total)}</strong>
      </div>
      <div className="mt-4 flex items-center gap-2 border-t border-[#eceef1] pt-3">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3448bd] text-[8px] font-semibold text-white">
          {called.user.name
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase()}
        </span>
        <span className="truncate text-[9px]">{called.user.name}</span>
      </div>
    </article>
  );
}
