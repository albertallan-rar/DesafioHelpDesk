import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import {
  useAvailableServices,
  useCreateCalled,
} from "../../hooks/useCalleds";
import { getApiErrorMessage } from "../../services/apiClient";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function CalledFormPage() {
  const navigate = useNavigate();
  const { data: services, isPending: isLoadingServices } =
    useAvailableServices();
  const createCalled = useCreateCalled();
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [requestError, setRequestError] = useState("");
  const selectedService = services?.find(
    (service) => service.id === selectedServiceId,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setRequestError("");

    if (!selectedServiceId) {
      setRequestError("Selecione uma categoria de serviço.");
      return;
    }

    try {
      const response = await createCalled.mutateAsync({
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        serviceId: selectedServiceId,
      });
      navigate(`/chamados/${response.data.id}`);
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  return (
    <section className="min-h-full px-4 pb-8 pt-5 sm:px-6 md:px-8 md:pt-8">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-[760px]"
      >
        <h1 className="mb-5 text-xl font-semibold text-[#243ab5]">
          Novo chamado
        </h1>

        {requestError ? (
          <p className="mb-4 rounded-md bg-[#fff0f1] px-4 py-3 text-xs text-[#c83f49]">
            {requestError}
          </p>
        ) : null}

        <div className="grid items-start gap-4 md:grid-cols-[1fr_250px]">
          <div className="rounded-lg border border-[#e2e4e9] bg-white p-5">
            <h2 className="text-sm font-semibold">Informações</h2>
            <p className="mt-1 text-[10px] text-[#717680]">
              Informe os detalhes necessários para abrir seu chamado
            </p>

            <label className="mt-5 block">
              <span className="text-[9px] font-semibold uppercase tracking-[0.08em]">
                Título
              </span>
              <input
                name="title"
                className="mt-1 h-10 w-full border-0 border-b border-[#dfe1e6] px-0 text-xs outline-none focus:border-[#4056cf]"
                placeholder="Digite um título para o chamado"
                required
              />
            </label>

            <label className="mt-5 block">
              <span className="text-[9px] font-semibold uppercase tracking-[0.08em]">
                Descrição
              </span>
              <textarea
                name="description"
                className="mt-2 min-h-28 w-full resize-none border-0 border-b border-[#dfe1e6] p-0 text-xs leading-5 outline-none focus:border-[#4056cf]"
                placeholder="Descreva o que está acontecendo"
                required
                minLength={10}
              />
            </label>

            <label className="mt-5 block">
              <span className="text-[9px] font-semibold uppercase tracking-[0.08em]">
                Categoria de serviço
              </span>
              <select
                value={selectedServiceId}
                onChange={(event) => setSelectedServiceId(event.target.value)}
                className="mt-1 h-10 w-full border-0 border-b border-[#dfe1e6] bg-white px-0 text-xs outline-none focus:border-[#4056cf]"
                disabled={isLoadingServices}
                required
              >
                <option value="">
                  {isLoadingServices
                    ? "Carregando serviços..."
                    : "Selecione a categoria de atendimento"}
                </option>
                {services?.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="rounded-lg border border-[#e2e4e9] bg-white p-5">
            <h2 className="text-sm font-semibold">Resumo</h2>
            <p className="mt-1 text-[10px] text-[#717680]">Valores e detalhes</p>

            <div className="mt-5">
              <span className="text-[9px] uppercase text-[#717680]">
                Categoria de serviço
              </span>
              <p className="mt-1 text-xs font-medium">
                {selectedService?.title ?? "Escolha um serviço"}
              </p>
            </div>

            <div className="mt-4">
              <span className="text-[9px] text-[#717680]">Custo inicial</span>
              <p className="mt-1 text-lg font-semibold">
                {currencyFormatter.format(Number(selectedService?.price ?? 0))}
              </p>
            </div>

            <p className="mt-5 text-[10px] leading-4 text-[#717680]">
              O chamado será automaticamente atribuído a um técnico disponível.
            </p>

            <button
              type="submit"
              disabled={createCalled.isPending}
              className="mt-5 h-10 w-full rounded-md bg-[#202124] text-xs font-semibold text-white disabled:opacity-60"
            >
              {createCalled.isPending ? "Criando..." : "Criar chamado"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
