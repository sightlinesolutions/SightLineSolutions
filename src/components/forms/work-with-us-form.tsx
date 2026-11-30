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
  type CollaborationApplicationInput,
  collaborationApplicationSchema,
} from "@/lib/validation/forms";
import { submitCollaborationApplicationAction } from "@/server/actions/public-forms";
import {
  FileAttachmentField,
  type UploadedAttachmentMeta,
} from "./file-attachment-field";
import { SubmissionSuccessCard } from "./submission-success-card";
import { TurnstileWidget } from "./turnstile-widget";

export function WorkWithUsForm({
  collaborationNote,
}: {
  collaborationNote: string;
}) {
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (formRef.current) {
      formRef.current.dataset.startedAt = String(Date.now());
    }
  }, []);
  const [resume, setResume] = useState<UploadedAttachmentMeta | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CollaborationApplicationInput>({
    resolver: zodResolver(collaborationApplicationSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      interestArea: "COLLABORATION",
      skills: "",
      portfolioUrl: "",
      availability: "",
      message: "",
      website: "",
      consentAccepted: undefined,
    },
  });

  async function onSubmit(
    values: CollaborationApplicationInput,
    event?: BaseSyntheticEvent,
  ) {
    setServerError(null);
    const rawStarted = (event?.target as HTMLFormElement | undefined)?.dataset
      .startedAt;
    const formStartedAt = rawStarted ? Number(rawStarted) : undefined;
    const result = await submitCollaborationApplicationAction({
      ...values,
      resume,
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
        title="Collaboration Profile Received"
        referenceCode={referenceCode}
        description="Thank you for reaching out. Our team reviews every profile individually and connects whenever there is an engineering or mentorship fit."
        onReset={() => {
          setReferenceCode(null);
          setResume(null);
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
        {collaborationNote}
      </div>

      <div className="hidden" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="work-name">
            Full Name <span className="text-destructive">*</span>
          </Label>
          <Input id="work-name" {...register("name")} />
          {errors.name ? (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="work-email">
            Email Address <span className="text-destructive">*</span>
          </Label>
          <Input id="work-email" type="email" {...register("email")} />
          {errors.email ? (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="work-phone">Phone / WhatsApp (Optional)</Label>
          <Input id="work-phone" type="tel" {...register("phone")} />
          {errors.phone ? (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="work-interest">
            Interest Area <span className="text-destructive">*</span>
          </Label>
          <Select id="work-interest" {...register("interestArea")}>
            <option value="COLLABORATION">General Technical Collaboration</option>
            <option value="INTERNSHIP">Internship Interest</option>
            <option value="FREELANCE">Freelance Contributor</option>
            <option value="MENTORSHIP">Technical Mentor</option>
            <option value="PARTNERSHIP">Institutional / Studio Partnership</option>
          </Select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="work-portfolio">
            GitHub / LinkedIn / Portfolio URL (Optional)
          </Label>
          <Input
            id="work-portfolio"
            type="url"
            placeholder="https://github.com/username"
            {...register("portfolioUrl")}
          />
          {errors.portfolioUrl ? (
            <p className="text-xs text-destructive">
              {errors.portfolioUrl.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="work-availability">
            Availability <span className="text-destructive">*</span>
          </Label>
          <Input
            id="work-availability"
            placeholder="e.g., Part-time evenings, 15 hrs/week, Immediate"
            {...register("availability")}
          />
          {errors.availability ? (
            <p className="text-xs text-destructive">
              {errors.availability.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="work-skills">
          Core Skills &amp; Experience <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="work-skills"
          rows={3}
          placeholder="List languages, frameworks, ML/CV libraries, embedded platforms, or technical writing experience."
          {...register("skills")}
        />
        {errors.skills ? (
          <p className="text-xs text-destructive">{errors.skills.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="work-message">
          How Would You Like to Contribute?{" "}
          <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="work-message"
          rows={4}
          placeholder="Share projects you have built or how you would like to collaborate with SightLine Solutions."
          {...register("message")}
        />
        {errors.message ? (
          <p className="text-xs text-destructive">{errors.message.message}</p>
        ) : null}
      </div>

      <FileAttachmentField
        id="work-resume"
        label="Resume / CV (Optional)"
        helperText="Allowed: PDF or DOCX only (max 5 MB). Stored privately for admin review."
        purpose="application-resume"
        accept=".pdf,.docx"
        turnstileToken={turnstileToken}
        value={resume}
        onChange={setResume}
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
                I understand that this is a collaboration profile submission
                (not a guaranteed employment offer) and consent to storage under
                the{" "}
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
            <span>Submitting Profile...</span>
          </>
        ) : (
          <span>Submit Collaboration Profile</span>
        )}
      </Button>
    </form>
  );
}
