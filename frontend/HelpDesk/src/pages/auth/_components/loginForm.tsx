import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { setAccessToken } from "../../../utils/acessToken";
import {
  apiClient,
  getApiErrorMessage,
} from "../../../services/apiClient";
import type { LoginResponse } from "../../../types/loginResponse";
import { ENDPOINTS } from "../../../constants/endpoints";
import { loginSchema } from "../../../schemas/loginForm";
import { storeUser } from "../../../utils/userSession";

type LoginFormProps = {
  onCreateAccount: () => void;
};

export function LoginForm({ onCreateAccount }: LoginFormProps) {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");

  const onHandleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRequestError("");

    const formData = new FormData(event.currentTarget);
    const parsedData = loginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsedData.success) {
      setRequestError(parsedData.error.issues[0]?.message ?? "Dados inválidos.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await apiClient<LoginResponse>(ENDPOINTS.AUTH.LOGIN, {
        method: "POST",
        data: parsedData.data,
      });

      setAccessToken(result.data.token);
      storeUser(result.data.user);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Card>
        <div className="mb-7">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#202124]">
            Acesse o portal
          </h1>
          <p className="mt-1.5 text-sm text-[#6f7480]">
            Entre usando seu e-mail e senha cadastrados
          </p>
        </div>

        <form className="space-y-5" onSubmit={onHandleSubmit} noValidate>
          <Input
            id="login-email"
            name="email"
            type="email"
            label="E-mail"
            placeholder="exemplo@mail.com"
            autoComplete="email"
            required
          />
          <Input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            label="Senha"
            placeholder="Digite sua senha"
            autoComplete="current-password"
            required
            trailingElement={
              <button
                type="button"
                className="rounded px-1.5 py-1 text-xs font-semibold text-[#6570a4] hover:text-[#3448bd] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4056cf]/30"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPassword ? "Ocultar" : "Mostrar"}
              </button>
            }
          />
          {requestError ? (
            <p className="text-sm text-[#c83f49]" role="alert">
              {requestError}
            </p>
          ) : null}
          <Button
            className="mt-2"
            type="submit"
            fullWidth
            disabled={isSubmitting}
          >
            {isSubmitting ? "Entrando..." : "Entrar"}
          </Button>
        </form>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-[#202124]">
          Ainda não tem uma conta?
        </h2>
        <p className="mt-1 text-xs text-[#747984]">Cadastre agora mesmo</p>
        <Button
          className="mt-5"
          variant="secondary"
          fullWidth
          onClick={onCreateAccount}
        >
          Criar conta
        </Button>
      </Card>
    </div>
  );
}
