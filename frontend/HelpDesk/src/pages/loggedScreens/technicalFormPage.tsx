import { ArrowLeft } from "lucide-react";
import {
  useMemo,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { useNavigate, useParams } from "react-router";
import { getApiErrorMessage } from "../../services/apiClient";
import {
  useSaveTechnical,
  useTechnical,
} from "../../hooks/useManagement";

const hours = Array.from({ length: 17 }, (_, index) => index + 7);
const weekdays = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

const periods = [
  { label: "Manhã", hours: hours.filter((hour) => hour < 13) },
  { label: "Tarde", hours: hours.filter((hour) => hour >= 13 && hour < 19) },
  { label: "Noite", hours: hours.filter((hour) => hour >= 19) },
];

function formatHour(hour: number) {
  return `${hour.toString().padStart(2, "0")}:00`;
}

export function TechnicalFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: technical, isPending } = useTechnical(id);
  const saveTechnical = useSaveTechnical(id);
  const [selectedHours, setSelectedHours] = useState<number[] | null>(null);
  const [requestError, setRequestError] = useState("");

  const technicalHours = useMemo(
    () =>
      technical
        ? [
            ...new Set(
              technical.availabilities.map((availability) =>
                Number(availability.startTime.slice(0, 2)),
              ),
            ),
          ]
        : [],
    [technical],
  );

  const effectiveSelectedHours = selectedHours ?? technicalHours;

  function toggleHour(hour: number) {
    setSelectedHours((current) =>
      (current ?? technicalHours).includes(hour)
        ? (current ?? technicalHours).filter((item) => item !== hour)
        : [...(current ?? technicalHours), hour].sort(
            (first, second) => first - second,
          ),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRequestError("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");

    if (!id && password.length < 6) {
      setRequestError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (effectiveSelectedHours.length === 0) {
      setRequestError("Selecione pelo menos um horário de atendimento.");
      return;
    }

    try {
      await saveTechnical.mutateAsync({
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        ...(password ? { password } : {}),
        availabilities: weekdays.flatMap((weekDay) =>
          effectiveSelectedHours.map((hour) => ({
            weekDay,
            startTime: formatHour(hour),
            endTime: formatHour(hour + 1),
          })),
        ),
      });
      navigate("/tecnicos");
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  if (id && isPending) {
    return <div className="p-8 text-sm text-[#717680]">Carregando técnico...</div>;
  }

  return (
    <section className="min-h-full px-4 pb-8 pt-5 sm:px-6 md:px-8 md:pt-8">
      <form className="mx-auto max-w-[820px]" onSubmit={handleSubmit}>
        <button
          type="button"
          onClick={() => navigate("/tecnicos")}
          className="mb-2 inline-flex items-center gap-1.5 text-[10px] text-[#5f6672] hover:text-[#202124]"
        >
          <ArrowLeft size={13} />
          Voltar
        </button>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-semibold text-[#243ab5]">
            Perfil de técnico
          </h1>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              onClick={() => navigate("/tecnicos")}
              className="h-9 rounded-md bg-[#e9eaed] px-5 text-xs font-medium text-[#202124]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saveTechnical.isPending}
              className="h-9 rounded-md bg-[#202124] px-5 text-xs font-medium text-white disabled:opacity-60"
            >
              {saveTechnical.isPending ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </div>

        {requestError ? (
          <p className="mb-4 rounded-md bg-[#fff0f1] px-4 py-3 text-xs text-[#c83f49]">
            {requestError}
          </p>
        ) : null}

        <div className="grid gap-4 md:grid-cols-[290px_1fr]">
          <div className="rounded-lg border border-[#e2e4e9] bg-white p-5">
            <h2 className="text-sm font-semibold">Dados pessoais</h2>
            <p className="mt-1 text-[10px] text-[#717680]">
              Defina as informações do perfil do técnico
            </p>

            {technical ? (
              <div className="mt-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#3448bd] text-xs font-semibold text-white">
                {technical.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()}
              </div>
            ) : null}

            <FormField
              label="Nome"
              name="name"
              placeholder="Nome completo"
              defaultValue={technical?.name}
              required
            />
            <FormField
              label="E-mail"
              name="email"
              type="email"
              placeholder="exemplo@mail.com"
              defaultValue={technical?.email}
              required
            />
            <FormField
              label="Senha"
              name="password"
              type="password"
              placeholder={
                technical ? "Deixe em branco para manter" : "Defina a senha de acesso"
              }
              helper="Mínimo de 6 dígitos"
              required={!technical}
            />
          </div>

          <div className="rounded-lg border border-[#e2e4e9] bg-white p-5">
            <h2 className="text-sm font-semibold">Horários de atendimento</h2>
            <p className="mt-1 text-[10px] text-[#717680]">
              Selecione os horários de disponibilidade do técnico para atendimento
            </p>

            <div className="mt-5 space-y-5">
              {periods.map((period) => (
                <div key={period.label}>
                  <h3 className="mb-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#555c68]">
                    {period.label}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {period.hours.map((hour) => {
                      const selected = effectiveSelectedHours.includes(hour);
                      return (
                        <button
                          key={hour}
                          type="button"
                          onClick={() => toggleHour(hour)}
                          className={[
                            "rounded-full border px-3 py-1.5 text-[10px] transition-colors",
                            selected
                              ? "border-[#5268df] bg-[#5268df] text-white"
                              : "border-[#adb4c0] bg-white text-[#202124] hover:border-[#5268df]",
                          ].join(" ")}
                        >
                          {formatHour(hour)}
                          {selected && technical ? " ×" : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}

function FormField({
  label,
  helper,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  helper?: string;
}) {
  return (
    <label className="mt-5 block">
      <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-[#555c68]">
        {label}
      </span>
      <input
        className="mt-1 h-9 w-full border-0 border-b border-[#dfe1e6] bg-transparent px-0 text-xs outline-none placeholder:text-[#9aa0aa] focus:border-[#4056cf]"
        {...props}
      />
      {helper ? (
        <span className="mt-1 block text-[9px] italic text-[#9297a2]">
          {helper}
        </span>
      ) : null}
    </label>
  );
}
