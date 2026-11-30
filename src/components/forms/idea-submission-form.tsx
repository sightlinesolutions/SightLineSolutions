"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type BaseSyntheticEvent } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ALLOWED_PROJECT_DOMAINS } from "@/lib/constants/services";
import {
  type IdeaSubmissionInput,
  ideaSubmissionSchema,
} from "@/lib/validation/forms";
import { submitIdeaAction } from "@/server/actions/public-forms";
import {
  FileAttachmentField,
  type UploadedAttachmentMeta,
} from "./file-attachment-field";
import { SubmissionSuccessCard } from "./submission-success-card";
import { TurnstileWidget } from "./turnstile-widget";

export function IdeaSubmissionForm() {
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
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IdeaSubmissionInput>({
    resolver: zodResolver(ideaSubmissionSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      title: "",
      domain: ALLOWED_PROJECT_DOMAINS[0],
      problem: "",
      proposedSolution: "",
      technologies: "",
      intendedImpact: "",
      website: "",
      consentAccepted: undefined,
    },
  });

  async function onSubmit(
    values: IdeaSubmissionInput,
    event?: BaseSyntheticEvent,
  ) {
    setServerError(null);
    const rawStarted = (event?.target as HTMLFormElement | undefined)?.dataset
      .startedAt;
    const formStartedAt = rawStarted ? Number(rawStarted) : undefined;
    const result = await submitIdeaAction({
      ...values,
      attachment,
      formStartedAt,
      turnstileToken,
    });
    if (!result.ok) {
      setServerError(result.error);
      return;
    }
    setReferenceCode(result.referenceCode);
  }

  if (referenceCode) {
    return (
      <SubmissionSuccessCard
        title="Idea Submitted Successfully"
        referenceCode={referenceCode}
        description="Thank you for sharing your concept. Our team will review feasibility and contact you if we can collaborate. Submitting an idea does not transfer IP ownership."
        onReset={() => {
          setReferenceCode(null);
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
      <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-foreground">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="h-4 w-4 text-warning" aria-hidden="true" />
          <span>Safety &amp; Intellectual Property Notice</span>
        </div>
        <p>
          Do <strong>not</strong> submit passwords, private keys, confidential
          personal data, or material you are not authorized to share. Submitting
          an idea does not automatically transfer intellectual-property
          ownership; collaboration terms must be agreed separately.
        </p>
      </div>

      <div className="hidden" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="idea-name">
            Your Name <span className="text-destructive">*</span>
          </Label>
          <Input id="idea-name" {...register("name")} />
          {errors.name ? (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="idea-email">Email Address</Label>
          <Input id="idea-email" type="email" {...register("email")} />
          {errors.email ? (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="idea-phone">Phone / WhatsApp</Label>
          <Input id="idea-phone" type="tel" {...register("phone")} />
          {errors.phone ? (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="idea-title">
            Idea Title <span className="text-destructive">*</span>
          </Label>
          <Input id="idea-title" {...register("title")} />
          {errors.title ? (
            <p className="text-xs text-destructive">{errors.title.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="idea-domain">
            Domain <span className="text-destructive">*</span>
          </Label>
          <Select id="idea-domain" {...register("domain")}>
            {ALLOWED_PROJECT_DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="idea-problem">
          Problem Statement <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="idea-problem"
          rows={3}
          placeholder="What concrete challenge or pain point does this solve?"
          {...register("problem")}
        />
        {errors.problem ? (
          <p className="text-xs text-destructive">{errors.problem.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="idea-solution">
          Proposed Technical Solution <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="idea-solution"
          rows={4}
          placeholder="Outline your technical approach, sensors/models, or software architecture."
          {...register("proposedSolution")}
        />
        {errors.proposedSolution ? (
          <p className="text-xs text-destructive">
            {errors.proposedSolution.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="idea-tech">Suggested Technologies (Optional)</Label>
          <Input
            id="idea-tech"
            placeholder="e.g., FastAPI, OpenCV, MQTT, React"
            {...register("technologies")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="idea-impact">
            Intended Users / Impact <span className="text-destructive">*</span>
          </Label>
          <Input
            id="idea-impact"
            placeholder="Who benefits and how?"
            {...register("intendedImpact")}
          />
          {errors.intendedImpact ? (
            <p className="text-xs text-destructive">
              {errors.intendedImpact.message}
            </p>
          ) : null}
        </div>
      </div>

      <FileAttachmentField
        id="idea-attachment"
        label="Reference Document / Concept Diagram (Optional)"
        helperText="Allowed: PDF, PNG, JPG, WEBP, or DOCX (max 5 MB)."
        purpose="idea-attachment"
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
            <label className="flex items-start gap-3 text-sm">
              <Checkbox
                checked={field.value === true}
                onCheckedChange={(checked) =>
                  field.onChange(checked === true ? true : undefined)
                }
                className="mt-0.5"
              />
              <span className="leading-relaxed text-foreground-muted">
                I confirm I am authorized to share this concept, have excluded
                secrets/sensitive personal data, and agree to the{" "}
                <Link href="/privacy" className="text-primary underline underline-offset-2">
                  Privacy Policy
                </Link>{" "}
                &amp;{" "}
                <Link href="/terms" className="text-primary underline underline-offset-2">
                  Terms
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
            <span>Submitting Idea...</span>
          </>
        ) : (
          <span>Submit Idea</span>
        )}
      </Button>
    </form>
  );
}
