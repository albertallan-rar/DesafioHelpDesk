import {
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { Modal } from "../../components/management/modal";
import { EditButton, StatusAction } from "../../components/management/rowActions";
import {
  ManagementPage,
  NewButton,
  TableMessage,
} from "../../components/management/managementPage";
import {
  ManagementTable,
  TableHeader,
  TableRow,
} from "../../components/management/managementTable";
import {
  useSaveService,
  useServices,
  useToggleService,
} from "../../hooks/useManagement";
import { getApiErrorMessage } from "../../services/apiClient";
import type { Service } from "../../types/management";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function ServicesPage() {
  const { data: services, isPending, isError } = useServices();
  const toggleService = useToggleService();
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  return (
    <>
      <ManagementPage
        title="Serviços"
        action={<NewButton onClick={() => setIsCreating(true)} />}
      >
        {isPending ? <TableMessage>Carregando serviços...</TableMessage> : null}
        {isError ? (
          <TableMessage>Não foi possível carregar os serviços.</TableMessage>
        ) : null}
        {services ? (
          <ManagementTable>
            <TableHeader>
              <div className="grid grid-cols-[minmax(0,1fr)_72px_42px_56px] gap-2 md:grid-cols-[minmax(220px,1.2fr)_minmax(100px,.75fr)_90px_116px]">
                <span>Título</span>
                <span>Valor</span>
                <span>Status</span>
                <span />
              </div>
            </TableHeader>
            {services.map((service) => (
              <TableRow key={service.id}>
                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_72px_42px_56px] items-center gap-2 md:grid-cols-[minmax(220px,1.2fr)_minmax(100px,.75fr)_90px_116px]">
                  <span className="truncate font-medium">{service.title}</span>
                  <span className="whitespace-nowrap text-[10px] md:text-[11px]">
                    {currencyFormatter.format(Number(service.price))}
                  </span>
                  <span
                    className={[
                      "flex h-6 w-6 items-center justify-center rounded-full md:h-auto md:w-fit md:px-2.5 md:py-1",
                      service.active
                        ? "bg-[#dcebcf] text-[#4b8a33]"
                        : "bg-[#fbd7da] text-[#d84e5a]",
                    ].join(" ")}
                  >
                    <span className="text-[9px] md:hidden">●</span>
                    <span className="hidden text-[9px] font-medium md:inline">
                      {service.active ? "Ativo" : "Inativo"}
                    </span>
                  </span>
                  <div className="flex items-center justify-end gap-2">
                    <StatusAction
                      active={service.active}
                      compact
                      onClick={() =>
                        toggleService.mutate({
                          id: service.id,
                          active: !service.active,
                        })
                      }
                    />
                    <EditButton onClick={() => setEditingService(service)} />
                  </div>
                </div>
              </TableRow>
            ))}
          </ManagementTable>
        ) : null}
      </ManagementPage>

      {isCreating || editingService ? (
        <ServiceModal
          service={editingService}
          onClose={() => {
            setIsCreating(false);
            setEditingService(null);
          }}
        />
      ) : null}
    </>
  );
}

function ServiceModal({
  service,
  onClose,
}: {
  service: Service | null;
  onClose: () => void;
}) {
  const saveService = useSaveService(service?.id);
  const [requestError, setRequestError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const rawPrice = String(formData.get("price") ?? "")
      .replace(/[^\d,.-]/g, "")
      .replace(",", ".");
    setRequestError("");

    try {
      await saveService.mutateAsync({
        title: String(formData.get("title") ?? ""),
        price: Number(rawPrice),
      });
      onClose();
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  return (
    <Modal
      title={service ? "Serviço" : "Cadastro de serviço"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <ModalField
          label="Título"
          name="title"
          placeholder="Nome do serviço"
          defaultValue={service?.title}
          required
        />
        <ModalField
          label="Valor"
          name="price"
          inputMode="decimal"
          placeholder="R$ 0,00"
          defaultValue={
            service
              ? Number(service.price).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })
              : ""
          }
          required
        />
        {requestError ? (
          <p className="mt-3 text-xs text-[#c83f49]">{requestError}</p>
        ) : null}
        <button
          type="submit"
          disabled={saveService.isPending}
          className="mt-7 h-10 w-full rounded-md bg-[#202124] text-xs font-semibold text-white disabled:opacity-60"
        >
          {saveService.isPending ? "Salvando..." : "Salvar"}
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
      <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-[#555c68]">
        {label}
      </span>
      <input
        className="mt-1 h-9 w-full border-0 border-b border-[#dfe1e6] bg-transparent px-0 text-xs outline-none placeholder:text-[#9aa0aa] focus:border-[#4056cf]"
        {...props}
      />
    </label>
  );
}
