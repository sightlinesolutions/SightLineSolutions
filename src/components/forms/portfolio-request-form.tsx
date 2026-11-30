"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type BaseSyntheticEvent } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  type PortfolioRequestInput,
  portfolioRequestSchema,
} from "@/lib/validation/forms";
import { submitPortfolioRequestAction } from "@/server/actions/public-forms";
import { SubmissionSuccessCard } from "./submission-success-card";
import { TurnstileWidget } from "./turnstile-widget";

export interface SelectablePortfolioProject {
  id: string;
  title: string;
  slug: string;
  category: { name: string };
}

export function PortfolioRequestForm({
  projects,
  preselectedId,
}: {
  projects: SelectablePortfolioProject[];
  preselectedId?: string;
}) {
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (formRef.current) {
      formRef.current.dataset.startedAt = String(Date.now());
    }
  }, []);
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    referenceCode: string;
    whatsappUrl?: string;
    whatsappDisplay?: string;
  } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PortfolioRequestInput>({
    resolver: zodResolver(portfolioRequestSchema),
    defaultValues: {
      portfolioProjectId: preselectedId || projects[0]?.id || "",
      name: "",
      phone: "",
      email: "",
      intendedUse: "",
      modifications: "",
      preferredContact: "WHATSAPP",
      notes: "",
      website: "",
      consentAccepted: undefined,
    },
  });

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          No Published Portfolio Items Available Yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-foreground-muted">
          Once portfolio projects are published, you can request them directly
          here. In the meantime, start a custom project enquiry instead.
        </p>
        <div className="mt-5">
          <Button asChild>
            <Link href="/request-project">Start a Custom Project Enquiry</Link>
          </Button>
        </div>
      </div>
    );
  }

  async function onSubmit(
    values: PortfolioRequestInput,
    event?: BaseSyntheticEvent,
  ) {
    setServerError(null);
    const rawStarted = (event?.target as HTMLFormElement | undefined)?.dataset
      .startedAt;
    const formStartedAt = rawStarted ? Number(rawStarted) : undefined;
    const result = await submitPortfolioRequestAction({
      ...values,
      formStartedAt,
      turnstileToken,
    });
    if (!result.ok) {
      setServerError(result.error);
      return;
    }

    if (result.whatsappUrl) {
      window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
    }
    setSuccessData({
      referenceCode: result.referenceCode,
      whatsappUrl: result.whatsappUrl,
      whatsappDisplay: result.whatsappDisplay,
    });
  }

  if (successData) {
    return (
      <SubmissionSuccessCard
        title="Portfolio Project Request Recorded"
        referenceCode={successData.referenceCode}
        description="Your request has been linked to the selected portfolio item and saved for admin review."
        whatsappUrl={successData.whatsappUrl}
        whatsappDisplay={successData.whatsappDisplay}
        onReset={() => {
          setSuccessData(null);
          if (formRef.current) {
            formRef.current.dataset.startedAt = String(Date.now());
          }
          reset();
        }}
      />
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8"
    >
      <div className="rounded-xl border border-border bg-surface-muted/70 px-4 py-3 text-xs leading-relaxed text-foreground-muted">
        <strong className="text-foreground">Availability Notice:</strong> A
        portfolio listing showcases prior or reference work and does not
        guarantee immediate availability, identical delivery, or transfer of
        third-party reuse rights. Scope and permissions are confirmed
        separately.
      </div>

      <div className="hidden" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="req-project">
          Selected Portfolio Project <span className="text-destructive">*</span>
        </Label>
        <Select
          id="req-project"
          aria-invalid={Boolean(errors.portfolioProjectId)}
          {...register("portfolioProjectId")}
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} ({p.category.name})
            </option>
          ))}
        </Select>
        {errors.portfolioProjectId ? (
          <p className="text-xs text-destructive">
            {errors.portfolioProjectId.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="req-name">
            Full Name <span className="text-destructive">*</span>
          </Label>
          <Input id="req-name" {...register("name")} />
          {errors.name ? (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="req-phone">
            WhatsApp / Phone <span className="text-destructive">*</span>
          </Label>
          <Input id="req-phone" type="tel" {...register("phone")} />
          {errors.phone ? (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="req-email">Email Address (Optional)</Label>
          <Input id="req-email" type="email" {...register("email")} />
          {errors.email ? (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="req-contact">Preferred Contact Method</Label>
          <Select id="req-contact" {...register("preferredContact")}>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="PHONE">Phone Call</option>
            <option value="EMAIL">Email</option>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="req-use">
          Intended Use / Purpose <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="req-use"
          rows={3}
          placeholder="e.g., Mini project reference, final-year build adaptation, or research baseline"
          {...register("intendedUse")}
        />
        {errors.intendedUse ? (
          <p className="text-xs text-destructive">
            {errors.intendedUse.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="req-mods">
          Requested Modifications / Customizations (Optional)
        </Label>
        <Textarea
          id="req-mods"
          rows={3}
          placeholder="Specify dataset changes, UI adjustments, hardware components, or extra modules"
          {...register("modifications")}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="req-notes">Additional Notes (Optional)</Label>
        <Textarea id="req-notes" rows={2} {...register("notes")} />
      </div>

      <TurnstileWidget onToken={setTurnstileToken} />

      <div className="space-y-1.5">
        <Controller
          name="consentAccepted"
          control={control}
          render={({ field }) => (
            <label className="flex items-start gap-3 text-sm">
              <Checkbox
                checked={field.value === true}
                onCheckedChange={(checked) =>
                  field.onChange(checked === true ? true : undefined)
                }
                className="mt-0.5"
              />
              <span className="leading-relaxed text-foreground-muted">
                I understand that scope and availability are confirmed
                separately, and consent to being contacted per the{" "}
                <Link href="/privacy" className="text-primary underline underline-offset-2">
                  Privacy Policy
                </Link>
                . <span className="text-destructive">*</span>
              </span>
            </label>
          )}
        />
        {errors.consentAccepted ? (
          <p className="text-xs text-destructive">
            {errors.consentAccepted.message}
          </p>
        ) : null}
      </div>

      {serverError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-destructive"
        >
          {serverError}
        </div>
      ) : null}

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Submitting Request...</span>
          </>
        ) : (
          <span>Submit Request &amp; Continue on WhatsApp</span>
        )}
      </Button>
    </form>
  );
}
