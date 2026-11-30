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
  ALLOWED_PROJECT_DOMAINS,
  DOMAIN_EXCLUSION_NOTICE,
  PROJECT_TYPE_OPTIONS,
} from "@/lib/constants/services";
import {
  type ProjectEnquiryInput,
  projectEnquirySchema,
} from "@/lib/validation/forms";
import { submitProjectEnquiryAction } from "@/server/actions/public-forms";
import {
  FileAttachmentField,
  type UploadedAttachmentMeta,
} from "./file-attachment-field";
import { SubmissionSuccessCard } from "./submission-success-card";
import { TurnstileWidget } from "./turnstile-widget";

export function ProjectEnquiryForm({
  initialSimilarTitle,
}: {
  initialSimilarTitle?: string;
}) {
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (formRef.current) {
      formRef.current.dataset.startedAt = String(Date.now());
    }
  }, []);
  const [attachment, setAttachment] = useState<UploadedAttachmentMeta | null>(
    null,
  );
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
  } = useForm<ProjectEnquiryInput>({
    resolver: zodResolver(projectEnquirySchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      institution: "",
      domain: ALLOWED_PROJECT_DOMAINS[0],
      projectType: "MAIN_FINAL_YEAR",
      technologies: "",
      title: initialSimilarTitle ? `Similar to: ${initialSimilarTitle}` : "",
      description: "",
      budgetRange: "",
      deadline: "",
      website: "",
      consentAccepted: undefined,
    },
  });

  async function onSubmit(
    values: ProjectEnquiryInput,
    event?: BaseSyntheticEvent,
  ) {
    setServerError(null);
    const rawStarted = (event?.target as HTMLFormElement | undefined)?.dataset
      .startedAt;
    const formStartedAt = rawStarted ? Number(rawStarted) : undefined;
    const result = await submitProjectEnquiryAction({
      ...values,
      attachment,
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
        title="Project Enquiry Saved"
        referenceCode={successData.referenceCode}
        description="Your enquiry has been recorded in our system. Our technical team will review your requirements and follow up."
        whatsappUrl={successData.whatsappUrl}
        whatsappDisplay={successData.whatsappDisplay}
        onReset={() => {
          setSuccessData(null);
          setAttachment(null);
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
      <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-xs leading-relaxed text-foreground">
        {DOMAIN_EXCLUSION_NOTICE}
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="enquiry-name">
            Full Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="enquiry-name"
            placeholder="Your full name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name ? (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="enquiry-phone">
            WhatsApp / Mobile Number <span className="text-destructive">*</span>
          </Label>
          <Input
            id="enquiry-phone"
            type="tel"
            placeholder="+91 9XXXXXXXXX"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          {errors.phone ? (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="enquiry-email">Email Address (Optional)</Label>
          <Input
            id="enquiry-email"
            type="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="enquiry-institution">
            College / Institution (Optional)
          </Label>
          <Input
            id="enquiry-institution"
            placeholder="College or university name"
            {...register("institution")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="enquiry-domain">
            Branch / Technical Domain <span className="text-destructive">*</span>
          </Label>
          <Select id="enquiry-domain" {...register("domain")}>
            {ALLOWED_PROJECT_DOMAINS.map((domain) => (
              <option key={domain} value={domain}>
                {domain}
              </option>
            ))}
          </Select>
          {errors.domain ? (
            <p className="text-xs text-destructive">{errors.domain.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="enquiry-type">
            Project Type <span className="text-destructive">*</span>
          </Label>
          <Select id="enquiry-type" {...register("projectType")}>
            {PROJECT_TYPE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="enquiry-title">
          Project Title / Topic Idea <span className="text-destructive">*</span>
        </Label>
        <Input
          id="enquiry-title"
          placeholder="e.g., Real-Time Helmet Detection & Number Plate OCR"
          aria-invalid={Boolean(errors.title)}
          {...register("title")}
        />
        {errors.title ? (
          <p className="text-xs text-destructive">{errors.title.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="enquiry-technologies">
          Preferred Technologies / Hardware (Optional)
        </Label>
        <Input
          id="enquiry-technologies"
          placeholder="e.g., Python, PyTorch, Next.js, ESP32, PostgreSQL"
          {...register("technologies")}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="enquiry-description">
          Requirements &amp; Scope Description{" "}
          <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="enquiry-description"
          rows={5}
          placeholder="Explain the objective, modules, dataset/hardware expectations, and whether documentation/PPT/viva support is needed."
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
        {errors.description ? (
          <p className="text-xs text-destructive">
            {errors.description.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="enquiry-budget">Budget Range (Optional)</Label>
          <Input
            id="enquiry-budget"
            placeholder="Optional estimate or range"
            {...register("budgetRange")}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="enquiry-deadline">Target Deadline (Optional)</Label>
          <Input
            id="enquiry-deadline"
            placeholder="e.g., Next 3 weeks / March review"
            {...register("deadline")}
          />
        </div>
      </div>

      <FileAttachmentField
        id="enquiry-attachment"
        label="Supporting Brief / IEEE Paper / Diagram (Optional)"
        helperText="Allowed: PDF, PNG, JPG, WEBP, or DOCX (max 5 MB). Do not upload sensitive personal data or credentials."
        purpose="enquiry-attachment"
        accept=".pdf,.png,.jpg,.jpeg,.webp,.docx"
        turnstileToken={turnstileToken}
        value={attachment}
        onChange={setAttachment}
      />

      <TurnstileWidget onToken={setTurnstileToken} />

      <div className="space-y-1.5">
        <Controller
          name="consentAccepted"
          control={control}
          render={({ field }) => (
            <label className="flex items-start gap-3 text-sm text-foreground">
              <Checkbox
                checked={field.value === true}
                onCheckedChange={(checked) =>
                  field.onChange(checked === true ? true : undefined)
                }
                aria-invalid={Boolean(errors.consentAccepted)}
                className="mt-0.5"
              />
              <span className="leading-relaxed text-foreground-muted">
                I consent to SightLine Solutions storing this enquiry and
                contacting me via WhatsApp, phone, or email as described in the{" "}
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

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-foreground-muted">
          Saves to database first, then launches WhatsApp handoff.
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving &amp; Preparing WhatsApp...</span>
            </>
          ) : (
            <span>Submit Enquiry &amp; Continue on WhatsApp</span>
          )}
        </Button>
      </div>
    </form>
  );
}
