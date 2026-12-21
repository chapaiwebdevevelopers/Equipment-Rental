"use client"

import { useId, useState, type FormEvent } from "react"
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  MessageSquareText,
  Send,
  User,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"

type ContactField = "name" | "email" | "topic" | "message"
type ContactErrors = Partial<Record<ContactField, string>>

const TOPICS = [
  { value: "general", label: "General question" },
  { value: "booking", label: "Booking or rental help" },
  { value: "listings", label: "Listing equipment as an owner" },
  { value: "payments", label: "Payments & refunds" },
  { value: "account", label: "Account & sign-in issues" },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_MESSAGE_LENGTH = 10
const MAX_MESSAGE_LENGTH = 1000

const FIELD_CLASS =
  "h-11 rounded-xl border-[#d9d9d9] bg-white px-3.5 text-sm text-[#000000] placeholder:text-[#979797] focus-visible:border-[#b7555a] focus-visible:ring-3 focus-visible:ring-[#b7555a]/20 aria-invalid:border-[#b7555a] aria-invalid:ring-3 aria-invalid:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#141414] dark:text-white"

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null

  return (
    <p
      id={id}
      role="alert"
      className="flex items-center gap-1.5 text-xs font-medium text-[#b7555a] dark:text-[#ff9aa0]"
    >
      <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  )
}

export function ContactForm() {
  const fieldId = useId()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [topic, setTopic] = useState("general")
  const [message, setMessage] = useState("")
  const [errors, setErrors] = useState<ContactErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const nameId = `${fieldId}-name`
  const emailId = `${fieldId}-email`
  const topicId = `${fieldId}-topic`
  const messageId = `${fieldId}-message`

  function validate(): ContactErrors {
    const nextErrors: ContactErrors = {}
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedMessage = message.trim()

    if (!trimmedName) {
      nextErrors.name = "Please enter your full name."
    } else if (trimmedName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters."
    }

    if (!trimmedEmail) {
      nextErrors.email = "Please enter your email address."
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address, like name@example.com."
    }

    if (!trimmedMessage) {
      nextErrors.message = "Please write a short message."
    } else if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
      nextErrors.message = `Message must be at least ${MIN_MESSAGE_LENGTH} characters.`
    }

    return nextErrors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = validate()
    setErrors(nextErrors)

    const firstError = Object.values(nextErrors)[0]
    if (firstError) {
      toast.error("Could not send message", firstError)
      return
    }

    setIsSubmitting(true)

    try {
      // Simulated delivery until a contact endpoint is connected.
      await new Promise((resolve) => setTimeout(resolve, 900))

      toast.success(
        "Message sent",
        "Thanks for reaching out — our team will reply within one business day."
      )

      setName("")
      setEmail("")
      setTopic("general")
      setMessage("")
      setErrors({})
    } catch {
      toast.error(
        "Message failed",
        "Something went wrong while sending. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const messageLength = message.trim().length

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="contact-form-heading"
      className="space-y-5"
    >
      <div className="space-y-1.5">
        <label
          htmlFor={nameId}
          className="flex items-center gap-1.5 text-sm font-semibold text-[#000000] dark:text-white"
        >
          <User className="size-3.5 text-[#b7555a]" aria-hidden="true" />
          Full name
        </label>
        <Input
          id={nameId}
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Jane Cooper"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            if (errors.name) {
              setErrors((prev) => ({ ...prev, name: undefined }))
            }
          }}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${nameId}-error` : undefined}
          className={cn(FIELD_CLASS)}
        />
        <FieldError id={`${nameId}-error`} message={errors.name} />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor={emailId}
            className="flex items-center gap-1.5 text-sm font-semibold text-[#000000] dark:text-white"
          >
            <Mail className="size-3.5 text-[#b7555a]" aria-hidden="true" />
            Email address
          </label>
          <Input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }))
              }
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${emailId}-error` : undefined}
            className={cn(FIELD_CLASS)}
          />
          <FieldError id={`${emailId}-error`} message={errors.email} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={topicId}
            className="flex items-center gap-1.5 text-sm font-semibold text-[#000000] dark:text-white"
          >
            <MessageSquareText
              className="size-3.5 text-[#b7555a]"
              aria-hidden="true"
            />
            Topic
          </label>
          <div className="relative">
            <select
              id={topicId}
              name="topic"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              className={cn(
                FIELD_CLASS,
                "w-full cursor-pointer appearance-none pr-10 outline-none"
              )}
            >
              {TOPICS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#979797]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor={messageId}
            className="flex items-center gap-1.5 text-sm font-semibold text-[#000000] dark:text-white"
          >
            <MessageSquareText
              className="size-3.5 text-[#b7555a]"
              aria-hidden="true"
            />
            Message
          </label>
          <span
            className={cn(
              "text-xs tabular-nums",
              message.length > MAX_MESSAGE_LENGTH
                ? "text-[#b7555a]"
                : "text-[#979797]"
            )}
          >
            {message.length}/{MAX_MESSAGE_LENGTH}
          </span>
        </div>
        <textarea
          id={messageId}
          name="message"
          rows={5}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Tell us what you need help with — include equipment names, dates, or booking details if relevant."
          value={message}
          onChange={(event) => {
            setMessage(event.target.value)
            if (errors.message) {
              setErrors((prev) => ({ ...prev, message: undefined }))
            }
          }}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${messageId}-error` : undefined}
          className={cn(
            "w-full resize-y rounded-xl border border-[#d9d9d9] bg-white px-3.5 py-3 text-sm leading-relaxed text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus-visible:border-[#b7555a] focus-visible:ring-3 focus-visible:ring-[#b7555a]/20 aria-invalid:border-[#b7555a] aria-invalid:ring-3 aria-invalid:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#141414] dark:text-white"
          )}
        />
        <FieldError id={`${messageId}-error`} message={errors.message} />
      </div>

      <div className="flex flex-col gap-4 border-t border-[#d9d9d9] pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
        <p className="inline-flex items-center gap-2 text-xs text-[#979797]">
          <CheckCircle2
            className="size-4 shrink-0 text-[#ffb700]"
            aria-hidden="true"
          />
          We usually reply within one business day.
        </p>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-11 w-full rounded-full bg-[#b7555a] px-6 text-sm font-semibold text-white hover:bg-[#a44a4f] sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              Send message
              <Send className="size-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </div>

      <p className="sr-only" aria-live="polite">
        {isSubmitting
          ? "Sending your message."
          : messageLength >= MIN_MESSAGE_LENGTH
            ? "Your message is ready to send."
            : ""}
      </p>
    </form>
  )
}

export default ContactForm
