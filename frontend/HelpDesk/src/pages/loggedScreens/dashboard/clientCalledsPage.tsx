import { Eye } from "lucide-react";
import { useNavigate } from "react-router";
import { StatusBadge } from "../../../components/calleds/statusBadge";
import {
  ManagementTable,
  TableHeader,
  TableRow,
} from "../../../components/management/managementTable";
import {
  ManagementPage,
  TableMessage,
} from "../../../components/management/managementPage";
import { useCalleds } from "../../../hooks/useCalleds";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function ClientCalledsPage() {
  const navigate = useNavigate();
  const { data: calleds, isPending, isError } = useCalleds();

  return (
    <ManagementPage title="Meus chamados">
      {isPending ? <TableMessage>Carregando chamados...</TableMessage> : null}
      {isError ? (
        <TableMessage>Não foi possível carregar seus chamados.</TableMessage>
      ) : null}
      {calleds ? (
        <ManagementTable>
          <TableHeader>
            <div className="grid grid-cols-[72px_minmax(0,1fr)_48px_30px] gap-2 md:grid-cols-[130px_70px_minmax(160px,1fr)_minmax(150px,.8fr)_100px_130px_95px_30px]">
              <span>Atualizado em</span>
              <span className="hidden md:block">Id</span>
              <span>Título</span>
              <span className="hidden md:block">Serviço</span>
              <span className="hidden md:block">Valor total</span>
              <span className="hidden md:block">Técnico</span>
              <span>Status</span>
              <span />
            </div>
          </TableHeader>
          {calleds.map((called) => (
            <TableRow key={called.id}>
              <div className="grid min-w-0 grid-cols-[72px_minmax(0,1fr)_48px_30px] items-center gap-2 md:grid-cols-[130px_70px_minmax(160px,1fr)_minmax(150px,.8fr)_100px_130px_95px_30px]">
                <span className="text-[9px] md:text-[10px]">
                  {dateFormatter.format(new Date(called.updatedAt))}
                </span>
                <span className="hidden text-[10px] md:block">
                  {called.id.slice(0, 5)}
                </span>
                <span className="truncate font-medium">{called.title}</span>
                <span className="hidden truncate text-[10px] md:block">
                  {called.service?.title ?? called.serviceCategory}
                </span>
                <span className="hidden text-[10px] md:block">
                  {currencyFormatter.format(Number(called.basePrice ?? 0))}
                </span>
                <span className="hidden truncate text-[10px] md:block">
                  {called.technical?.name ?? "Aguardando atribuição"}
                </span>
                <StatusBadge status={called.status} compact />
                <button
                  type="button"
                  onClick={() => navigate(`/chamados/${called.id}`)}
                  className="flex h-7 w-7 items-center justify-center rounded bg-[#eceef0] text-[#69707d]"
                  aria-label="Visualizar chamado"
                >
                  <Eye size={13} />
                </button>
              </div>
            </TableRow>
          ))}
        </ManagementTable>
      ) : null}
    </ManagementPage>
  );
}
