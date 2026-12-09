"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeSlash, CircleNotch } from "@phosphor-icons/react";

import { loginInput, type LoginInput } from "@/lib/schemas/auth";
import { signInWithCredentials } from "@/lib/actions/auth";
import { inputClass } from "@/components/ui/field";

export function LoginForm() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const [reveal, setReveal] = React.useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginInput),
    defaultValues: { email: "", password: "" },
    mode: "onSubmit",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    setPending(true);
    try {
      const result = await signInWithCredentials(values);
      if (!result.ok) {
        // The message stays until the next attempt: an auth error the user
        // cannot read is the same as no error at all.
        setServerError(result.message);
        form.setFocus("password");
        setPending(false);
      }
      // on success the action redirects, so the button stays in its pending state
    } catch (error) {
      // A successful sign-in ends in a redirect that surfaces here as a
      // NEXT_REDIRECT error. It is navigation, not failure: showing a message
      // for it is the flash of red people see before the dashboard appears.
      const digest = (error as { digest?: unknown })?.digest;
      if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) return;

      console.error("[login] request failed", error);
      setServerError(
        "The sign-in request did not reach the server. Check that the dev server is still running, then try again.",
      );
      setPending(false);
    }
  });

  function useDemo() {
    form.setValue("email", "ibrahim@relay.dev", { shouldValidate: false });
    form.setValue("password", "relay-demo", { shouldValidate: false });
    setServerError(null);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3.5" noValidate>
      {serverError ? (
        <p
          role="alert"
          aria-live="assertive"
          className="rounded-xl border border-relay-danger/40 bg-relay-danger/15 px-3 py-2.5 text-[12.5px] leading-relaxed text-relay-danger"
        >
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-[12px] font-medium text-relay-text-2">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={Boolean(form.formState.errors.email)}
          className={`${inputClass} h-10 w-full`}
          {...form.register("email")}
        />
        {form.formState.errors.email ? (
          <p role="alert" className="text-[11.5px] text-relay-danger">
            {form.formState.errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-[12px] font-medium text-relay-text-2">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            type={reveal ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            aria-invalid={Boolean(form.formState.errors.password)}
            className={`${inputClass} h-10 w-full pr-10`}
            {...form.register("password")}
          />
          <button
            type="button"
            onClick={() => setReveal((value) => !value)}
            aria-label={reveal ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-relay-text-3 transition-colors hover:bg-relay-raised-hover hover:text-relay-text-1"
          >
            {reveal ? <EyeSlash size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {form.formState.errors.password ? (
          <p role="alert" className="text-[11.5px] text-relay-danger">
            {form.formState.errors.password.message}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-1 flex h-10 items-center justify-center gap-2 rounded-xl bg-relay-accent-strong text-sm font-medium text-white transition-[opacity,transform] duration-200 hover:opacity-90 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? (
          <>
            <CircleNotch size={15} className="animate-spin" />
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </button>

      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={useDemo}
          disabled={pending}
          className="text-[12px] text-relay-text-3 transition-colors hover:text-relay-text-1 disabled:opacity-60"
        >
          Use the demo account
        </button>
        {/* The demo is meant to be walked into, so the credentials are written
            down rather than hidden behind the button. */}
        <p className="text-[11px] tracking-tight text-relay-text-3">
          ibrahim@relay.dev · relay-demo
        </p>
      </div>
    </form>
  );
}
