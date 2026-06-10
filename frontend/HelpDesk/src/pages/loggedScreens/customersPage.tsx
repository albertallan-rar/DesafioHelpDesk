import {
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { Modal } from "../../components/management/modal";
import {
  DeleteButton,
  EditButton,
} from "../../components/management/rowActions";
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
import {
  useCustomers,
  useCreateCustomer,
  useDeleteCustomer,
  useUpdateCustomer,
} from "../../hooks/useManagement";
import { getApiErrorMessage } from "../../services/apiClient";
import type { ManagedUser } from "../../types/management";

export function CustomersPage() {
  const { data: customers, isPending, isError } = useCustomers();
  const updateCustomer = useUpdateCustomer();
  const createCustomer = useCreateCustomer();
  const deleteCustomer = useDeleteCustomer();
  const [editingCustomer, setEditingCustomer] = useState<ManagedUser | null>(
    null,
  );
  const [deletingCustomer, setDeletingCustomer] = useState<ManagedUser | null>(
    null,
  );
  const [requestError, setRequestError] = useState("");
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingCustomer) return;

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    setRequestError("");

    try {
      await updateCustomer.mutateAsync({
        id: editingCustomer.id,
        payload: {
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
          ...(password ? { password } : {}),
        },
      });
      setEditingCustomer(null);
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    setRequestError("");

    if (password.length < 6) {
      setRequestError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    try {
      await createCustomer.mutateAsync({
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        password,
      });
      setIsCreatingCustomer(false);
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  async function handleDelete() {
    if (!deletingCustomer) return;
    setRequestError("");

    try {
      await deleteCustomer.mutateAsync(deletingCustomer.id);
      setDeletingCustomer(null);
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    }
  }

  return (
    <>
      <ManagementPage
        title="Clientes"
        action={
          <NewButton
            onClick={() => {
              setRequestError("");
              setIsCreatingCustomer(true);
            }}
          />
        }
      >
        {isPending ? <TableMessage>Carregando clientes...</TableMessage> : null}
        {isError ? (
          <TableMessage>Não foi possível carregar os clientes.</TableMessage>
        ) : null}
        {customers ? (
          <ManagementTable>
            <TableHeader>
              <div className="grid grid-cols-[minmax(0,.9fr)_minmax(0,1fr)_62px] gap-3 md:grid-cols-[minmax(180px,1fr)_minmax(240px,1fr)_68px]">
                <span>Nome</span>
                <span>E-mail</span>
                <span />
              </div>
            </TableHeader>
            {customers.map((customer) => (
              <TableRow key={customer.id}>
                <div className="grid min-w-0 grid-cols-[minmax(0,.9fr)_minmax(0,1fr)_62px] items-center gap-3 md:grid-cols-[minmax(180px,1fr)_minmax(240px,1fr)_68px]">
                  <UserIdentity name={customer.name} />
                  <span className="truncate text-[10px] md:text-[11px]">
                    {customer.email}
                  </span>
                  <div className="flex justify-end gap-1.5">
                    <DeleteButton
                      onClick={() => {
                        setRequestError("");
                        setDeletingCustomer(customer);
                      }}
                    />
                    <EditButton
                      onClick={() => {
                        setRequestError("");
                        setEditingCustomer(customer);
                      }}
                    />
                  </div>
                </div>
              </TableRow>
            ))}
          </ManagementTable>
        ) : null}
      </ManagementPage>

      {isCreatingCustomer ? (
        <Modal
          title="Cadastro de cliente"
          onClose={() => setIsCreatingCustomer(false)}
        >
          <form onSubmit={handleCreate}>
            <ModalField
              label="Nome"
              name="name"
              placeholder="Nome completo"
              required
            />
            <ModalField
              label="E-mail"
              name="email"
              type="email"
              placeholder="exemplo@mail.com"
              required
            />
            <ModalField
              label="Senha"
              name="password"
              type="password"
              placeholder="Mínimo de 6 caracteres"
              minLength={6}
              required
            />
            {requestError ? (
              <p className="mt-3 text-xs text-[#c83f49]">{requestError}</p>
            ) : null}
            <button
              type="submit"
              disabled={createCustomer.isPending}
              className="mt-6 h-10 w-full rounded-md bg-[#202124] text-xs font-semibold text-white disabled:opacity-60"
            >
              {createCustomer.isPending ? "Salvando..." : "Salvar"}
            </button>
          </form>
        </Modal>
      ) : null}

      {editingCustomer ? (
        <Modal title="Cliente" onClose={() => setEditingCustomer(null)}>
          <form onSubmit={handleUpdate}>
            <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#3448bd] text-xs font-semibold text-white">
              {editingCustomer.name
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase()}
            </div>
            <ModalField
              label="Nome"
              name="name"
              defaultValue={editingCustomer.name}
              required
            />
            <ModalField
              label="E-mail"
              name="email"
              type="email"
              defaultValue={editingCustomer.email}
              required
            />
            <ModalField
              label="Nova senha"
              name="password"
              type="password"
              placeholder="Deixe em branco para manter"
            />
            {requestError ? (
              <p className="mt-3 text-xs text-[#c83f49]">{requestError}</p>
            ) : null}
            <button
              type="submit"
              disabled={updateCustomer.isPending}
              className="mt-6 h-10 w-full rounded-md bg-[#202124] text-xs font-semibold text-white disabled:opacity-60"
            >
              {updateCustomer.isPending ? "Salvando..." : "Salvar"}
            </button>
          </form>
        </Modal>
      ) : null}

      {deletingCustomer ? (
        <Modal
          title="Excluir cliente"
          onClose={() => setDeletingCustomer(null)}
          footer={
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeletingCustomer(null)}
                className="h-10 rounded-md bg-[#e9eaed] text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteCustomer.isPending}
                className="h-10 rounded-md bg-[#202124] text-xs font-medium text-white disabled:opacity-60"
              >
                {deleteCustomer.isPending ? "Excluindo..." : "Sim, excluir"}
              </button>
            </div>
          }
        >
          <p className="text-xs text-[#343840]">
            Deseja realmente excluir <strong>{deletingCustomer.name}</strong>?
          </p>
          <p className="mt-4 text-xs leading-5 text-[#565d69]">
            Ao excluir, todos os chamados deste cliente serão removidos e esta
            ação não poderá ser desfeita.
          </p>
          {requestError ? (
            <p className="mt-3 text-xs text-[#c83f49]">{requestError}</p>
          ) : null}
        </Modal>
      ) : null}
    </>
  );
}

function ModalField({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="mt-4 block">
      <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-[#555c68]">
        {label}
      </span>
      <input
        className="mt-1 h-9 w-full border-0 border-b border-[#dfe1e6] bg-transparent px-0 text-xs outline-none focus:border-[#4056cf]"
        {...props}
      />
    </label>
  );
}
