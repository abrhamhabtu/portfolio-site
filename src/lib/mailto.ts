import { PROFILE } from "../data/profile";

export function mailto(subject: string, body?: string): string {
  const params = new URLSearchParams();
  params.set("subject", subject);
  if (body) params.set("body", body);
  // URLSearchParams encodes spaces as "+", which some mail clients show literally.
  return "mailto:" + PROFILE.email + "?" + params.toString().replace(/\+/g, "%20");
}

export const CONTACT_MAILTO = mailto("Hello Abrham — let’s talk autonomy");
export const BOOK_CALL_MAILTO = mailto(
  "Request a call with Abrham",
  "Hi Abrham,\n\nI’d like to set up a call about a fleet / autonomy role.\n\nA few times that work for me:\n- \n- \n\nThanks,\n",
);
