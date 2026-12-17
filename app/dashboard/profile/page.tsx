"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { LoaderCircle, Mail, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import { ErrorState } from "@/components/dashboard/empty-state"
import { Field, inputClass, textareaClass } from "@/components/dashboard/form"
import { Avatar } from "@/components/dashboard/media"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { RoleBadge } from "@/components/dashboard/status-badge"
import { UploadField } from "@/components/dashboard/upload-field"
import { errorMessage, formatDate } from "@/components/dashboard/format"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"
import { useAuth } from "@/lib/auth-provider"
import type { User } from "@/types"

function ProfileForm({ user }: { user: User }) {
  const { ensureToken, refreshSession } = useAuth()
  const router = useRouter()

  const [form, setForm] = useState({
    name: user.name ?? "",
    phone: user.phone ?? "",
    area: user.area ?? "",
    bio: user.bio ?? "",
    image: user.image ?? "",
  })
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  const update = (key: keyof typeof form, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setErrors({ name: "Your name is required." })
      toast.error("Please add your name.")
      return
    }

    setBusy(true)
    try {
      const token = await ensureToken()
      if (!token) throw new Error("Your session expired. Please sign in again.")

      let image = form.image
      if (file) {
        const uploaded = await api.upload.image(file)
        image = uploaded.url
      }

      await api.users.profile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        area: form.area.trim(),
        bio: form.bio.trim(),
        image,
      })

      // Refresh the BetterAuth session and the shared auth context together so
      // the navbar, dashboard top bar and this page update without a reload.
      await refreshSession()
      setForm((previous) => ({ ...previous, image }))
      toast.success("Profile updated.")
      setFile(null)
      router.refresh()
    } catch (reason) {
      toast.error(errorMessage(reason))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5" noValidate>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar
          src={file ? undefined : form.image || user.image}
          name={form.name || user.name}
          className="size-16 text-lg"
        />
        <div>
          <p className="text-sm font-semibold">{form.name || user.name}</p>
          <p className="text-xs text-muted-foreground">
            Member since {formatDate(user.createdAt)}
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="profile-name" label="Full name" required error={errors.name}>
          <input
            id="profile-name"
            className={inputClass}
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
          />
        </Field>

        <Field id="profile-phone" label="Phone number">
          <input
            id="profile-phone"
            type="tel"
            className={inputClass}
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="01XXX-XXXXXX"
          />
        </Field>

        <Field id="profile-area" label="Area / city">
          <input
            id="profile-area"
            className={inputClass}
            value={form.area}
            onChange={(event) => update("area", event.target.value)}
            placeholder="e.g. Dhaka — Banani"
          />
        </Field>

        <Field id="profile-email" label="Email" hint="Your email cannot be changed here.">
          <input id="profile-email" className={inputClass} value={user.email} disabled readOnly />
        </Field>

        <Field id="profile-role" label="Account type">
          <div className="flex h-10 items-center gap-2 rounded-xl border border-input bg-muted/40 px-3">
            <ShieldCheck className="size-4 text-muted-foreground" aria-hidden="true" />
            <RoleBadge role={user.role} />
            <span className="ml-auto text-xs text-muted-foreground capitalize">
              {user.plan ?? "free"} plan
            </span>
          </div>
        </Field>

        <div className="sm:col-span-2">
          <UploadField
            id="profile-photo"
            label="Profile photo"
            file={file}
            onFile={setFile}
            currentImage={form.image || user.image}
            hint="A friendly photo helps build trust with customers."
          />
        </div>

        <div className="sm:col-span-2">
          <Field id="profile-bio" label="Bio" hint="Tell customers about your experience.">
            <textarea
              id="profile-bio"
              className={textareaClass}
              value={form.bio}
              onChange={(event) => update("bio", event.target.value)}
              placeholder="A short introduction…"
            />
          </Field>
        </div>
      </div>

      <div className="flex justify-end border-t border-border/60 pt-5">
        <Button type="submit" disabled={busy}>
          {busy ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Save changes
        </Button>
      </div>
    </form>
  )
}

export default function ProfilePage() {
  const { user, isPending } = useAuth()

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-muted-foreground">
        <LoaderCircle className="size-5 animate-spin text-primary" aria-hidden="true" />
        Loading your profile…
      </div>
    )
  }

  if (!user) return <ErrorState message="Please sign in to edit your profile." />

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Update profile"
        description="Keep your contact details and service area up to date."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Profile details" className="lg:col-span-2">
          <ProfileForm key={user.id} user={user} />
        </Panel>

        <div className="space-y-5">
          <Panel title="Account snapshot">
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-muted-foreground">
                <Mail className="size-4" aria-hidden="true" />
                <span className="truncate">{user.email}</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Role</span>
                <span className="capitalize">{user.role}</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Plan</span>
                <span className="capitalize">{user.plan ?? "free"}</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Joined</span>
                <span>{formatDate(user.createdAt)}</span>
              </li>
            </ul>
          </Panel>
          <div className="rounded-2xl border border-primary/15 bg-primary/5 p-5 text-xs leading-relaxed text-muted-foreground">
            Your name and photo appear on service listings and booking requests. Saving
            refreshes your session immediately — no need to sign out.
          </div>
        </div>
      </div>
    </div>
  )
}
