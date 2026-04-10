"use client";

import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import type { CustomerProfile } from "../lib/profile-api";

type ProfilePageContentProps = {
  profile: CustomerProfile;
};

export function ProfilePageContent({ profile }: ProfilePageContentProps) {
  const router = useRouter();
  const [preferredSize, setPreferredSize] = useState(
    profile.profile?.preferredSize ?? "",
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingImage, setIsSavingImage] = useState(false);

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingProfile(true);
    setMessage(null);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          preferredSize,
        }),
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Unable to update your profile.");
        return;
      }

      setMessage("Profile updated.");
      router.refresh();
    } catch {
      setMessage("Unable to update your profile right now.");
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleImageSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingImage(true);
    setMessage(null);

    if (!selectedFile) {
      setMessage("Choose an image file first.");
      setIsSavingImage(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/profile/images/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(payload.message ?? "Unable to save your image.");
        return;
      }

      setSelectedFile(null);
      setMessage("Profile image saved.");
      router.refresh();
    } catch {
      setMessage("Unable to save your image right now.");
    } finally {
      setIsSavingImage(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
  }

  const isSuccess = message === "Profile updated." || message === "Profile image saved.";

  return (
    <div className="checkout-grid">
      <section className="panel-card">
        <p className="eyebrow">Profile Settings</p>
        <h2 style={{ fontSize: '1.3rem' }}>{profile.fullName}</h2>
        <p className="data-note">{profile.email}</p>

        <form className="auth-form profile-form" onSubmit={handleProfileSubmit}>
          <label>
            <span>Preferred size</span>
            <input
              onChange={(event) => setPreferredSize(event.target.value)}
              placeholder="M / 40 / UK 8"
              type="text"
              value={preferredSize}
            />
          </label>
          <button className="cta-button" disabled={isSavingProfile} type="submit">
            {isSavingProfile ? "Saving..." : "Save profile"}
          </button>
        </form>
      </section>

      <section className="panel-card">
        <p className="eyebrow">Try-On Images</p>
        <h2 style={{ fontSize: '1.15rem' }}>Primary customer photo</h2>
        <p className="data-note" style={{ marginTop: '0.35rem' }}>
          Upload a JPG, PNG, or WEBP image. This currently stores the file
          locally in the web app and registers it with the backend profile API.
        </p>

        <form className="auth-form profile-form" onSubmit={handleImageSubmit}>
          <label>
            <span>Image file</span>
            <input
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              type="file"
            />
          </label>
          <button className="cta-button" disabled={isSavingImage} type="submit">
            {isSavingImage ? "Saving..." : "Save primary image"}
          </button>
        </form>

        {message ? (
          <p
            className="data-note"
            style={{
              marginTop: '0.75rem',
              color: isSuccess ? 'var(--success)' : 'var(--error)',
              fontWeight: 500,
            }}
          >
            {message}
          </p>
        ) : null}

        {profile.images.length > 0 ? (
          <div className="image-grid">
            {profile.images.map((image) => (
              <article className="image-card" key={image.id}>
                <img alt="Customer try-on source" src={image.storageUrl} />
                <div className="image-meta">
                  <strong>{image.isPrimary ? "Primary image" : "Saved image"}</strong>
                  <span>{image.mimeType}</span>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
