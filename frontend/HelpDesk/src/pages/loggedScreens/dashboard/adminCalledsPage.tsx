import { Eye } from "lucide-react";
import { useNavigate } from "react-router";
import { StatusBadge } from "../../../components/calleds/statusBadge";
import {
  ManagementTable,
  TableHeader,
  TableRow,
  UserIdentity,
} from "../../../components/management/managementTable";
import {
  ManagementPage,
  TableMessage,
} from "../../../components/management/managementPage";
import { useAdminCalleds } from "../../../hooks/useCalleds";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function AdminCalledsPage() {
  const navigate = useNavigate();
  const { data: calleds, isPending, isError } = useAdminCalleds();

  return (
    <ManagementPage title="Chamados">
      <p className="-mt-3 mb-5 text-sm text-[#717680]">
        Acompanhe todos os chamados registrados no HelpDesk.
      </p>

      {isPending ? <TableMessage>Carregando chamados...</TableMessage> : null}
      {isError ? (
        <TableMessage>Não foi possível carregar os chamados.</TableMessage>
      ) : null}
      {calleds?.length === 0 ? (
        <TableMessage>Nenhum chamado cadastrado.</TableMessage>
      ) : null}

      {calleds && calleds.length > 0 ? (
        <ManagementTable>
          <TableHeader>
            <div className="grid grid-cols-[72px_minmax(0,1fr)_58px_30px] gap-2 md:grid-cols-[120px_60px_minmax(150px,1fr)_minmax(125px,.8fr)_minmax(120px,.8fr)_minmax(120px,.8fr)_100px_95px_30px]">
              <span>Atualizado em</span>
              <span className="hidden md:block">Id</span>
              <span>Título</span>
              <span className="hidden md:block">Serviço</span>
              <span className="hidden md:block">Cliente</span>
              <span className="hidden md:block">Técnico</span>
              <span className="hidden md:block">Valor total</span>
              <span>Status</span>
              <span />
            </div>
          </TableHeader>

          {calleds.map((called) => {
            const total =
              Number(called.basePrice ?? 0) +
              called.additionalServices.reduce(
                (sum, service) => sum + Number(service.price),
                0,
              );

            return (
              <TableRow key={called.id}>
                <div className="grid min-w-0 grid-cols-[72px_minmax(0,1fr)_58px_30px] items-center gap-2 md:grid-cols-[120px_60px_minmax(150px,1fr)_minmax(125px,.8fr)_minmax(120px,.8fr)_minmax(120px,.8fr)_100px_95px_30px]">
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
                  <div className="hidden min-w-0 md:block">
                    <UserIdentity name={called.user.name} compact />
                  </div>
                  <span className="hidden truncate text-[10px] md:block">
                    {called.technical?.name ?? "Não atribuído"}
                  </span>
                  <span className="hidden text-[10px] md:block">
                    {currencyFormatter.format(total)}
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
            );
          })}
        </ManagementTable>
      ) : null}
    </ManagementPage>
  );
}
