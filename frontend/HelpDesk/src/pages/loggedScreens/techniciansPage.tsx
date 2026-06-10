import { EditButton } from "../../components/management/rowActions";
import { useNavigate } from "react-router";
import {
  ManagementPage,
  NewButton,
  TableMessage,
} from "../../components/management/managementPage";
import {
  ManagementTable,
  TableHeader,
  TableRow,
  UserIdentity,
} from "../../components/management/managementTable";
import { useTechnicals } from "../../hooks/useManagement";
import type { Technical } from "../../types/management";

function getAvailableTimes(technical: Technical) {
  return [
    ...new Set(
      technical.availabilities
        .map((availability) => availability.startTime)
        .sort(),
    ),
  ];
}

function AvailabilityList({ technical }: { technical: Technical }) {
  const times = getAvailableTimes(technical);
  const visibleTimes = times.slice(0, 4);
  const remainingTimes = times.length - visibleTimes.length;

  if (times.length === 0) {
    return <span className="text-[10px] text-[#9297a2]">Não informado</span>;
  }

  return (
    <div className="flex min-w-0 items-center gap-1 overflow-hidden">
      {visibleTimes.map((time, index) => (
        <span
          key={time}
          className={index > 0 ? "hidden rounded-full border border-[#dfe2e7] px-2 py-1 text-[9px] text-[#68707d] sm:inline" : "rounded-full border border-[#dfe2e7] px-2 py-1 text-[9px] text-[#68707d]"}
        >
          {time}
        </span>
      ))}
      {remainingTimes > 0 ? (
        <span className="rounded-full border border-[#dfe2e7] px-2 py-1 text-[9px] text-[#68707d]">
          +{remainingTimes}
        </span>
      ) : null}
    </div>
  );
}

export function TechniciansPage() {
  const navigate = useNavigate();
  const { data: technicals, isPending, isError } = useTechnicals();

  return (
    <ManagementPage
      title="Técnicos"
      action={<NewButton onClick={() => navigate("/tecnicos/novo")} />}
    >
      {isPending ? <TableMessage>Carregando técnicos...</TableMessage> : null}
      {isError ? (
        <TableMessage>Não foi possível carregar os técnicos.</TableMessage>
      ) : null}
      {technicals ? (
        <ManagementTable>
          <TableHeader>
            <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(100px,.85fr)_32px] gap-3 md:grid-cols-[minmax(180px,1.05fr)_minmax(220px,.85fr)_minmax(250px,1fr)_32px]">
              <span>Nome</span>
              <span className="hidden md:block">E-mail</span>
              <span>Disponibilidade</span>
              <span />
            </div>
          </TableHeader>
          {technicals.map((technical) => (
            <TableRow key={technical.id}>
              <div className="grid min-w-0 grid-cols-[minmax(0,1.2fr)_minmax(100px,.85fr)_32px] items-center gap-3 md:grid-cols-[minmax(180px,1.05fr)_minmax(220px,.85fr)_minmax(250px,1fr)_32px]">
                <UserIdentity name={technical.name} />
                <span className="hidden truncate text-[11px] md:block">
                  {technical.email}
                </span>
                <AvailabilityList technical={technical} />
                <EditButton
                  onClick={() => navigate(`/tecnicos/${technical.id}`)}
                />
              </div>
            </TableRow>
          ))}
        </ManagementTable>
      ) : null}
    </ManagementPage>
  );
}
