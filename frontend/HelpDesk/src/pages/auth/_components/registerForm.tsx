import { useState, type FormEvent } from "react";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { ENDPOINTS } from "../../../constants/endpoints";
import { apiClient, getApiErrorMessage } from "../../../services/apiClient";

type RegisterFormProps = {
  onBackToLogin: () => void;
};

export function RegisterForm({ onBackToLogin }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setRequestError("");
    setSuccessMessage("");

    const formData = new FormData(form);
    const password = String(formData.get("password") ?? "");
    const passwordConfirmation = String(
      formData.get("passwordConfirmation") ?? "",
    );

    if (password.length < 6) {
      setRequestError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== passwordConfirmation) {
      setRequestError("As senhas informadas não coincidem.");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiClient(ENDPOINTS.CUSTOMERS, {
        method: "POST",
        data: {
          name: formData.get("name"),
          email: formData.get("email"),
          password,
        },
      });
      form.reset();
      setSuccessMessage("Conta criada com sucesso. Você já pode entrar.");
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Card>
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#202124]">
            Crie sua conta
          </h1>
          <p className="mt-1.5 text-sm text-[#6f7480]">
            Preencha seus dados para acessar o HelpDesk
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            id="register-name"
            name="name"
            label="Nome"
            placeholder="Seu nome completo"
            autoComplete="name"
            required
          />
          <Input
            id="register-email"
            name="email"
            type="email"
            label="E-mail"
            placeholder="exemplo@mail.com"
            autoComplete="email"
            required
          />
          <Input
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            label="Senha"
            placeholder="Crie uma senha segura"
            autoComplete="new-password"
            required
            minLength={6}
            trailingElement={
              <button
                type="button"
                className="rounded px-1.5 py-1 text-xs font-semibold text-[#6570a4] hover:text-[#3448bd]"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? "Ocultar" : "Mostrar"}
              </button>
            }
          />
          <Input
            id="register-password-confirmation"
            name="passwordConfirmation"
            type={showPassword ? "text" : "password"}
            label="Confirmar senha"
            placeholder="Digite a senha novamente"
            autoComplete="new-password"
            required
            minLength={6}
          />
          {requestError ? (
            <p className="text-sm text-[#c83f49]" role="alert">
              {requestError}
            </p>
          ) : null}
          {successMessage ? (
            <p className="text-sm text-[#4b8a33]" role="status">
              {successMessage}
            </p>
          ) : null}
          <Button
            className="mt-3"
            type="submit"
            fullWidth
            disabled={isSubmitting}
          >
            {isSubmitting ? "Criando..." : "Criar conta"}
          </Button>
        </form>
      </Card>

      <Card className="flex items-center justify-between gap-4 p-5">
        <div>
          <h2 className="text-sm font-semibold text-[#202124]">
            Já possui uma conta?
          </h2>
          <p className="mt-1 text-xs text-[#747984]">Volte para entrar</p>
        </div>
        <Button variant="ghost" onClick={onBackToLogin}>
          Fazer login
        </Button>
      </Card>
    </div>
  );
}
