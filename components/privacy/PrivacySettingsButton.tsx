"use client";

import { openConsentSettings } from "@/lib/consent";

export default function PrivacySettingsButton() {
  return <button type="button" className="btn btn-secondary pv-btn" onClick={openConsentSettings}>Change privacy settings</button>;
}
