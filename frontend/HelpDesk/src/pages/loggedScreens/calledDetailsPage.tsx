import {
  ArrowLeft,
  CheckCircle2,
  CirclePlay,
  Plus,
  Trash2,
} from "lucide-react";
import {
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useNavigate, useParams } from "react-router";
import { StatusBadge } from "../../components/calleds/statusBadge";
import { Modal } from "../../components/management/modal";
import {
  useAddAdditionalService,
  useAdminCalled,
  useCalled,
  useDeleteAdditionalService,
  useTechnicalCalled,
  useUpdateCalledStatus,
} from "../../hooks/useCalleds";
import { useMe } from "../../hooks/useUser";
import { getApiErrorMessage } from "../../services/apiClient";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function CalledDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: user } = useMe();
  const isTechnical = user?.role === "TECHNICAL";
  const isAdmin = user?.role === "ADMIN";
  const clientQuery = useCalled(id, user?.role === "USER");
  const technicalQuery = useTechnicalCalled(id, isTechnical);
  const adminQuery = useAdminCalled(id, isAdmin);
  const statusMutation = useUpdateCalledStatus(id);
  const deleteAdditionalService = useDeleteAdditionalService(id);
  const [isAdditionalModalOpen, setIsAdditionalModalOpen] = useState(false);
  const activeQuery = isTechnical
    ? technicalQuery
    : isAdmin
      ? adminQuery
      : clientQuery;
  const called = activeQuery.data;
  const isPending = activeQuery.isPending;
  const isError = activeQuery.isError;

  if (isPending) {
    return <div className="p-8 text-sm text-[#717680]">Carregando chamado...</div>;
  }

  if (isError || !called) {
    return <div className="p-8 text-sm text-[#c83f49]">Chamado não encontrado.</div>;
  }

  const additionalTotal = called.additionalServices.reduce(
    (sum, service) => sum + Number(service.price),
    0,
  );
  const total = Number(called.basePrice ?? 0) + additionalTotal;

  return (
    <>
      <section className="min-h-full px-4 pb-8 pt-5 sm:px-6 md:px-8 md:pt-8">
        <div className="mx-auto max-w-[820px]">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="mb-2 inline-flex items-center gap-1.5 text-[10px] text-[#5f6672]"
          >
            <ArrowLeft size={13} />
            Voltar
          </button>

          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-xl font-semibold text-[#243ab5]">
              Chamado detalhado
            </h1>
            {isTechnical && called.status !== "CLOSED" ? (
              <div className="grid grid-cols-2 gap-2 sm:flex">
                {called.status === "IN_SERVICE" ? (
                  <ActionButton
                    label="Encerrar"
                    icon={<CheckCircle2 size={12} />}
                    secondary
                    onClick={() => statusMutation.mutate("close")}
                  />
                ) : null}
                {called.status === "OPEN" ? (
                  <ActionButton
                    label="Iniciar atendimento"
                    icon={<CirclePlay size={12} />}
                    onClick={() => statusMutation.mutate("start")}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
          {statusMutation.isError ? (
            <p className="mb-4 rounded-md bg-[#fdebee] px-3 py-2 text-xs text-[#c83f49]">
              {getApiErrorMessage(statusMutation.error)}
            </p>
          ) : null}

          <div className="grid items-start gap-4 md:grid-cols-[1fr_260px]">
            <div>
              <div className="rounded-lg border border-[#e2e4e9] bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[9px] text-[#717680]">
                      {called.id.slice(0, 5)}
                    </span>
                    <h2 className="mt-1 text-sm font-semibold">{called.title}</h2>
                  </div>
                  <StatusBadge status={called.status} />
                </div>

                <Detail label="Descrição">
                  <p className="text-xs leading-5">{called.description}</p>
                </Detail>
                <Detail label="Categoria">
                  <p className="text-xs">
                    {called.service?.title ?? called.serviceCategory}
                  </p>
                </Detail>
                <div className="mt-5 grid grid-cols-2 gap-5">
                  <Detail label="Criado em">
                    <p className="text-[10px]">
                      {dateFormatter.format(new Date(called.createdAt))}
                    </p>
                  </Detail>
                  <Detail label="Atualizado em">
                    <p className="text-[10px]">
                      {dateFormatter.format(new Date(called.updatedAt))}
                    </p>
                  </Detail>
                </div>
                <Detail label="Cliente">
                  <div className="flex items-center gap-2">
                    <Avatar name={called.user.name} />
                    <span className="text-[10px]">{called.user.name}</span>
                  </div>
                </Detail>
              </div>

              {isTechnical || called.additionalServices.length > 0 ? (
                <div className="mt-4 rounded-lg border border-[#e2e4e9] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-[#717680]">
                      Serviços adicionais
                    </span>
                    {isTechnical && called.status !== "CLOSED" ? (
                      <button
                        type="button"
                        onClick={() => setIsAdditionalModalOpen(true)}
                        className="flex h-7 w-7 items-center justify-center rounded bg-[#202124] text-white"
                        aria-label="Adicionar serviço"
                      >
                        <Plus size={13} />
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-3 space-y-2">
                    {called.additionalServices.length === 0 ? (
                      <p className="text-[10px] text-[#9297a2]">
                        Nenhum serviço adicional.
                      </p>
                    ) : (
                      called.additionalServices.map((service) => (
                        <div
                          key={service.id}
                          className="flex items-center justify-between gap-3 border-b border-[#eceef1] py-2 last:border-0"
                        >
                          <span className="truncate text-[10px]">
                            {service.title}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px]">
                              {currencyFormatter.format(Number(service.price))}
                            </span>
                            {isTechnical && called.status !== "CLOSED" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  deleteAdditionalService.mutate(service.id)
                                }
                                className="text-[#e05c67]"
                                aria-label="Remover serviço"
                              >
                                <Trash2 size={12} />
                              </button>
                            ) : null}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="rounded-lg border border-[#e2e4e9] bg-white p-5">
              <span className="text-[9px] text-[#717680]">
                Técnico responsável
              </span>
              {called.technical ? (
                <div className="mt-3 flex items-center gap-2.5">
                  <Avatar name={called.technical.name} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">
                      {called.technical.name}
                    </p>
                    <p className="truncate text-[9px] text-[#717680]">
                      {called.technical.email}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-xs text-[#717680]">
                  Aguardando atribuição
                </p>
              )}

              <div className="mt-6 border-t border-[#e8e9ed] pt-4">
                <PriceRow label="Preço base" value={Number(called.basePrice ?? 0)} />
                {called.additionalServices.map((service) => (
                  <PriceRow
                    key={service.id}
                    label={service.title}
                    value={Number(service.price)}
                  />
                ))}
                <div className="mt-5 flex justify-between border-t border-[#e8e9ed] pt-4 text-sm font-semibold">
                  <span>Total</span>
                  <span>{currencyFormatter.format(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {isTechnical && isAdditionalModalOpen ? (
        <AdditionalServiceModal
          calledId={id}
          onClose={() => setIsAdditionalModalOpen(false)}
        />
      ) : null}
    </>
  );
}

function AdditionalServiceModal({
  calledId,
  onClose,
}: {
  calledId?: string;
  onClose: () => void;
}) {
  const addService = useAddAdditionalService(calledId);
  const [requestError, setRequestError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const rawPrice = String(formData.get("price") ?? "")
      .replace(/[^\d,.-]/g, "")
      .replace(",", ".");
    setRequestError("");

    try {
      await addService.mutateAsync({
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        price: Number(rawPrice),
      });
      onClose();
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  return (
    <Modal title="Serviço adicional" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <ModalField label="Título" name="title" required />
        <ModalField label="Descrição" name="description" />
        <ModalField
          label="Valor"
          name="price"
          inputMode="decimal"
          placeholder="R$ 0,00"
          required
        />
        {requestError ? (
          <p className="mt-3 text-xs text-[#c83f49]">{requestError}</p>
        ) : null}
        <button
          type="submit"
          disabled={addService.isPending}
          className="mt-6 h-10 w-full rounded-md bg-[#202124] text-xs font-semibold text-white disabled:opacity-60"
        >
          {addService.isPending ? "Salvando..." : "Salvar"}
        </button>
      </form>
    </Modal>
  );
}

function ModalField({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="mt-4 block first:mt-0">
      <span className="text-[9px] font-semibold uppercase">{label}</span>
      <input
        className="mt-1 h-9 w-full border-0 border-b border-[#dfe1e6] px-0 text-xs outline-none focus:border-[#4056cf]"
        {...props}
      />
    </label>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-5">
      <span className="mb-1 block text-[9px] text-[#717680]">{label}</span>
      {children}
    </div>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3448bd] text-[8px] font-semibold text-white">
      {name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}

function PriceRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="mt-2 flex justify-between gap-3 text-[10px]">
      <span className="truncate">{label}</span>
      <span>{currencyFormatter.format(value)}</span>
    </div>
  );
}

function ActionButton({
  label,
  icon,
  secondary = false,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  secondary?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-4 text-[10px] font-medium ${
        secondary
          ? "bg-[#e9eaed] text-[#202124]"
          : "bg-[#202124] text-white"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
