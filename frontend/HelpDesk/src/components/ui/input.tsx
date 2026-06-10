import type { InputHTMLAttributes, ReactNode } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  helperText?: string;
  trailingElement?: ReactNode;
};

export function Input({
  id,
  label,
  error,
  helperText,
  trailingElement,
  className = "",
  ...props
}: InputProps) {
  const message = error ?? helperText;
  const messageId = id && message ? `${id}-message` : undefined;

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className="mb-2 block text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#4f535c]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={messageId}
          className={[
            "peer h-11 w-full border-0 border-b bg-transparent px-0 text-sm text-[#202124]",
            "outline-none transition-colors placeholder:text-[#969ba8]",
            error
              ? "border-[#c83f49] focus:border-[#c83f49]"
              : "border-[#dfe1e6] focus:border-[#4056cf]",
            trailingElement ? "pr-16" : "",
            className,
          ].join(" ")}
          {...props}
        />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-[#4056cf] transition-transform duration-200 peer-focus:scale-x-100" />
        {trailingElement ? (
          <span className="absolute inset-y-0 right-0 flex items-center">
            {trailingElement}
          </span>
        ) : null}
      </div>

      {message ? (
        <p
          id={messageId}
          className={`mt-1.5 text-xs ${error ? "text-[#c83f49]" : "text-[#717680]"}`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
