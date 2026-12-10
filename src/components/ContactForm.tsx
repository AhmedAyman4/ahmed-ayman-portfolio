"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { playSendMessageSound } from "@/lib/uiSounds";

interface ContactFormProps {
  onSuccess?: () => void;
}

type FieldName = "name" | "email" | "subject" | "message";
type FormData = Record<FieldName, string>;

const MESSAGE_MAX_LENGTH = 2000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY_FORM: FormData = { name: "", email: "", subject: "", message: "" };

// Returns the problem with a field's value, or an empty string when it's fine
const validateField = (field: FieldName, value: string): string => {
  const trimmed = value.trim();
  switch (field) {
    case "name":
      return trimmed ? "" : "Please enter your name.";
    case "email":
      if (!trimmed) return "Please enter your email.";
      return EMAIL_PATTERN.test(trimmed) ? "" : "Please enter a valid email address.";
    case "message":
      return trimmed ? "" : "Please write a short message.";
    default:
      return "";
  }
};

export function ContactForm({ onSuccess }: ContactFormProps) {
  const [formData, setFormData] = useState<FormData>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const field = e.target.name as FieldName;
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear a field's error as soon as its value becomes valid
    if (fieldErrors[field] && !validateField(field, value)) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (status === "error") setStatus("idle");
  };

  // Check a field once the visitor leaves it, but only if they typed something
  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const field = e.target.name as FieldName;
    if (!e.target.value) return;
    setFieldErrors((prev) => ({ ...prev, [field]: validateField(field, e.target.value) }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errors: Partial<Record<FieldName, string>> = {};
    (Object.keys(formData) as FieldName[]).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) errors[field] = error;
    });
    setFieldErrors(errors);

    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    playSendMessageSound();
    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to send message.");
      }

      setStatus("success");
      setFormData(EMPTY_FORM);
      setFieldErrors({});

      if (onSuccess) {
        onSuccess();
      }

      setTimeout(() => {
        setStatus("idle");
      }, 15000);
    } catch (err: any) {
      setStatus("error");
      setErrorMessage(err.message || "Something went wrong. Please try again later.");
    }
  };

  // Ctrl/Cmd + Enter sends the message from the textarea
  const handleMessageKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  const fieldProps = (field: FieldName) => ({
    id: field,
    name: field,
    value: formData[field],
    onChange: handleChange,
    onBlur: handleBlur,
    "aria-invalid": fieldErrors[field] ? true : undefined,
    "aria-describedby": fieldErrors[field] ? `${field}-error` : undefined,
  });

  const renderFieldError = (field: FieldName) =>
    fieldErrors[field] ? (
      <p id={`${field}-error`} className="contact-field-error">
        {fieldErrors[field]}
      </p>
    ) : null;

  const isLoading = status === "loading";

  return (
    <form onSubmit={handleSubmit} className="contact-form" noValidate>
      <div aria-live="polite">
        {status === "success" && (
          <div className="contact-alert success">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>Thank you! Your message has been sent. I&apos;ll get back to you soon.</span>
          </div>
        )}

        {status === "error" && (
          <div className="contact-alert error" role="alert">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      <div className="contact-form-grid">
        <div className="contact-field">
          <label htmlFor="name" className="contact-label">
            Name
          </label>
          <input
            {...fieldProps("name")}
            type="text"
            autoComplete="name"
            placeholder="Your name"
            className="contact-input"
          />
          {renderFieldError("name")}
        </div>

        <div className="contact-field">
          <label htmlFor="email" className="contact-label">
            Email
          </label>
          <input
            {...fieldProps("email")}
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="your.email@example.com"
            className="contact-input"
          />
          {renderFieldError("email")}
        </div>
      </div>

      <div className="contact-field">
        <label htmlFor="subject" className="contact-label">
          Subject <span className="contact-label-optional">(optional)</span>
        </label>
        <input
          {...fieldProps("subject")}
          type="text"
          placeholder="Project collaboration, question, or just saying hi"
          className="contact-input"
        />
      </div>

      <div className="contact-field">
        <label htmlFor="message" className="contact-label">
          Message
        </label>
        <textarea
          {...fieldProps("message")}
          rows={5}
          maxLength={MESSAGE_MAX_LENGTH}
          onKeyDown={handleMessageKeyDown}
          placeholder="How can I help you?"
          className="contact-input contact-textarea"
        />
        <div className="contact-field-meta">
          {renderFieldError("message")}
          <span className="contact-char-count" aria-hidden="true">
            {formData.message.length} / {MESSAGE_MAX_LENGTH}
          </span>
        </div>
      </div>

      <div className="contact-submit-row">
        <button type="submit" disabled={isLoading} className="contact-submit-btn">
          {isLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Send Message</span>
            </>
          )}
        </button>
        <span className="contact-submit-hint">
          or press <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
        </span>
      </div>
    </form>
  );
}
