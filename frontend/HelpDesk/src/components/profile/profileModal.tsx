import {
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { useChangePassword, useMe, useUpdateMe } from "../../hooks/useUser";
import { getApiErrorMessage } from "../../services/apiClient";
import { Modal } from "../management/modal";

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const { data: user } = useMe();
  const updateMe = useUpdateMe();
  const changePassword = useChangePassword();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [requestError, setRequestError] = useState("");

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setRequestError("");

    try {
      await updateMe.mutateAsync({
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
      });
      onClose();
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setRequestError("");

    try {
      await changePassword.mutateAsync({
        currentPassword: String(formData.get("currentPassword") ?? ""),
        newPassword: String(formData.get("newPassword") ?? ""),
      });
      setShowPasswordForm(false);
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  if (showPasswordForm) {
    return (
      <Modal title="Alterar senha" onClose={() => setShowPasswordForm(false)}>
        <form onSubmit={handlePasswordSubmit}>
          <ProfileField
            label="Senha atual"
            name="currentPassword"
            type="password"
            required
          />
          <ProfileField
            label="Nova senha"
            name="newPassword"
            type="password"
            minLength={6}
            required
          />
          {requestError ? (
            <p className="mt-3 text-xs text-[#c83f49]">{requestError}</p>
          ) : null}
          <SubmitButton label="Salvar" pending={changePassword.isPending} />
        </form>
      </Modal>
    );
  }

  return (
    <Modal title="Perfil" onClose={onClose}>
      <form onSubmit={handleProfileSubmit}>
        <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#3448bd] text-xs font-semibold text-white">
          {user?.name
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase()}
        </div>
        <ProfileField
          label="Nome"
          name="name"
          defaultValue={user?.name}
          required
        />
        <ProfileField
          label="E-mail"
          name="email"
          type="email"
          defaultValue={user?.email}
          required
        />
        <div className="mt-4 flex items-center justify-between border-b border-[#dfe1e6] pb-2">
          <span className="text-[9px] font-semibold uppercase">Senha</span>
          <button
            type="button"
            onClick={() => {
              setRequestError("");
              setShowPasswordForm(true);
            }}
            className="rounded bg-[#e9eaed] px-3 py-1.5 text-[9px]"
          >
            Alterar
          </button>
        </div>
        {user?.role === "TECHNICAL" ? (
          <div className="mt-5">
            <span className="text-[9px] font-semibold uppercase">
              Disponibilidade
            </span>
            <p className="mt-1 text-[9px] text-[#717680]">
              Horários de atendimento definidos pelo admin
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {getTechnicalHours(user.technicalAvailabilities).map((time) => (
                <span
                  key={time}
                  className="rounded-full border border-[#dfe2e7] px-2.5 py-1 text-[9px] text-[#68707d]"
                >
                  {time}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        {requestError ? (
          <p className="mt-3 text-xs text-[#c83f49]">{requestError}</p>
        ) : null}
        <SubmitButton label="Salvar" pending={updateMe.isPending} />
      </form>
    </Modal>
  );
}

function getTechnicalHours(
  availabilities:
    | Array<{ startMinute: number; endMinute: number }>
    | undefined,
) {
  const minutes = [
    ...new Set(availabilities?.map((item) => item.startMinute) ?? []),
  ].sort((first, second) => first - second);

  return minutes.map((minute) => {
    const hour = Math.floor(minute / 60).toString().padStart(2, "0");
    const remainingMinutes = (minute % 60).toString().padStart(2, "0");
    return `${hour}:${remainingMinutes}`;
  });
}

function ProfileField({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="mt-4 block">
      <span className="text-[9px] font-semibold uppercase">{label}</span>
      <input
        className="mt-1 h-9 w-full border-0 border-b border-[#dfe1e6] px-0 text-xs outline-none focus:border-[#4056cf]"
        {...props}
      />
    </label>
  );
}

function SubmitButton({
  label,
  pending,
}: {
  label: string;
  pending: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-6 h-10 w-full rounded-md bg-[#202124] text-xs font-semibold text-white disabled:opacity-60"
    >
      {pending ? "Salvando..." : label}
    </button>
  );
}
