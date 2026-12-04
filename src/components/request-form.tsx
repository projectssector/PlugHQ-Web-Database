"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createCustomerRequest } from "@/lib/data";
import { CONTACT, whatsappLink } from "@/lib/site";
import { Icon } from "@/components/icons";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm outline-none transition focus:border-ink";

type ContactChannel = "SNAPCHAT" | "WHATSAPP" | "PHONE";

export function RequestForm() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const [details, setDetails] = useState({
    name: "",
    channel: "SNAPCHAT" as ContactChannel,
    contact: "",
    item: "",
    link: "",
    location: "",
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await createCustomerRequest({
        customerName: details.name.trim(),
        channel: details.channel,
        contact: details.contact.trim(),
        itemDescription: details.item.trim(),
        referenceLink: details.link.trim() || undefined,
        deliveryLocation: details.location.trim(),
      });
      setSubmitted(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "We could not save your request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    const message = `Hi Plug HQ, my name is ${details.name}. I want you to source: ${details.item}. My ${details.channel.toLowerCase()} is ${details.contact}. Delivery: ${details.location}.`;
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center sm:p-10">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-700">
          <Icon name="check" className="size-6" />
        </span>
        <h2 className="mt-4 text-xl font-black">Request received</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          Our team will review your item and send a quote with the item price,
          shipping and local delivery cost. You can also continue on WhatsApp now.
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <a
            href={whatsappLink(message)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25d366] px-5 py-3 text-sm font-bold text-white"
          >
            <Icon name="whatsapp" className="size-4" />
            Continue on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="rounded-xl border border-line bg-white px-5 py-3 text-sm font-bold"
          >
            Send another request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-bold">
        Your name
        <input
          required
          value={details.name}
          onChange={(event) => setDetails({ ...details, name: event.target.value })}
          placeholder="e.g. Ama Serwaa"
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-bold">
        Preferred contact
        <select
          value={details.channel}
          onChange={(event) =>
            setDetails({ ...details, channel: event.target.value as ContactChannel })
          }
          className={fieldClass}
        >
          <option value="SNAPCHAT">Snapchat</option>
          <option value="WHATSAPP">WhatsApp</option>
          <option value="PHONE">Phone call</option>
        </select>
      </label>
      <label className="text-sm font-bold sm:col-span-2">
        Snapchat handle or phone number
        <input
          required
          value={details.contact}
          onChange={(event) =>
            setDetails({ ...details, contact: event.target.value })
          }
          placeholder={details.channel === "SNAPCHAT" ? "@yourhandle" : "+233 ..."}
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-bold sm:col-span-2">
        What do you want us to find?
        <textarea
          required
          rows={4}
          value={details.item}
          onChange={(event) => setDetails({ ...details, item: event.target.value })}
          placeholder="Describe the item, size, colour and quantity..."
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-bold">
        Reference link (optional)
        <input
          type="url"
          value={details.link}
          onChange={(event) => setDetails({ ...details, link: event.target.value })}
          placeholder="1688, TikTok or Instagram link"
          className={fieldClass}
        />
      </label>
      <label className="text-sm font-bold">
        Delivery location in Ghana
        <input
          required
          value={details.location}
          onChange={(event) =>
            setDetails({ ...details, location: event.target.value })
          }
          placeholder="e.g. East Legon, Accra"
          className={fieldClass}
        />
      </label>
      <div className="sm:col-span-2">
        <label className="text-sm font-bold">
          Add a photo (optional)
          <span className="mt-1.5 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line bg-canvas px-4 py-3 text-sm font-semibold text-muted">
            <Icon name="upload" className="size-5" />
            {preview || "Choose a photo from your phone"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) =>
                setPreview(event.target.files?.[0]?.name ?? "")
              }
            />
          </span>
        </label>
      </div>
      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2"
        >
          {error}
        </p>
      ) : null}
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          Prefer chat? Message {CONTACT.snapchatHandle} on Snapchat or {CONTACT.whatsappHandle} on WhatsApp.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Send sourcing request"}
          <Icon name="arrowRight" className="size-4" />
        </button>
      </div>
      <p className="text-xs text-muted sm:col-span-2">
        By sending, you agree to be contacted by Plug HQ about this request.
        <Link href="/" className="ml-1 underline">
          Back to store
        </Link>
      </p>
    </form>
  );
}
