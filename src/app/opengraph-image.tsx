import { ImageResponse } from "next/og";

export const alt = "HEMORELAY — Connecting Donors. Delivering Hope.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0f1c2e 0%, #1f2937 55%, #4c0519 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "60px",
              height: "60px",
              borderRadius: "16px",
              background: "#e11d48",
              fontSize: "34px",
              fontWeight: 800,
              marginRight: "18px",
            }}
          >
            H
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: "32px", fontWeight: 800, letterSpacing: "-0.5px" }}>
              HEMORELAY
            </div>
            <div style={{ display: "flex", fontSize: "16px", color: "#cbd5e1" }}>
              Blood Donation &amp; Donor Management System
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              fontWeight: 700,
              color: "#fda4af",
              letterSpacing: "3px",
              marginBottom: "18px",
            }}
          >
            BANGLADESH BLOOD DONATION NETWORK
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "72px",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-2px",
            }}
          >
            Connecting Donors.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "72px",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-2px",
              color: "#fb7185",
            }}
          >
            Delivering Hope.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "24px",
              color: "#cbd5e1",
              marginTop: "18px",
            }}
          >
            Find pending blood requests, search verified donors, and coordinate donations.
          </div>
        </div>

        <div style={{ display: "flex" }}>
          <div
            style={{
              display: "flex",
              padding: "12px 22px",
              borderRadius: "9999px",
              border: "1px solid rgba(255,255,255,0.25)",
              backgroundColor: "rgba(255,255,255,0.08)",
              fontSize: "20px",
              fontWeight: 600,
              color: "#f8fafc",
              marginRight: "14px",
            }}
          >
            64 Districts
          </div>
          <div
            style={{
              display: "flex",
              padding: "12px 22px",
              borderRadius: "9999px",
              border: "1px solid rgba(255,255,255,0.25)",
              backgroundColor: "rgba(255,255,255,0.08)",
              fontSize: "20px",
              fontWeight: 600,
              color: "#f8fafc",
              marginRight: "14px",
            }}
          >
            495 Upazilas
          </div>
          <div
            style={{
              display: "flex",
              padding: "12px 22px",
              borderRadius: "9999px",
              border: "1px solid rgba(255,255,255,0.25)",
              backgroundColor: "rgba(255,255,255,0.08)",
              fontSize: "20px",
              fontWeight: 600,
              color: "#f8fafc",
            }}
          >
            8 Blood Groups
          </div>
        </div>
      </div>
    ),
    size
  );
}
