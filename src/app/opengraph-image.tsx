import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";

export const alt = "HEMORELAY — Connecting Donors. Delivering Hope.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Official vector logo rasterised from public/images/brand/hemorelay-logo.png,
// embedded as a data URI so the generated OG card always shows the real mark.
function loadLogoDataUri(): string | null {
  try {
    const file = path.join(process.cwd(), "public", "images", "brand", "hemorelay-logo.png");
    return `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`;
  } catch {
    return null;
  }
}

export default function OpenGraphImage() {
  const logo = loadLogoDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          alignItems: "center",
          gap: "56px",
          padding: "56px 64px",
          background:
            "linear-gradient(135deg, #0D1930 0%, #172B4D 52%, #3B0B1E 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Red glow */}
        <div
          style={{
            position: "absolute",
            right: "-120px",
            top: "-140px",
            width: "460px",
            height: "460px",
            borderRadius: "9999px",
            background: "rgba(215, 25, 63, 0.38)",
            display: "flex",
          }}
        />

        {/* Official full logo on a white card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "456px",
            height: "456px",
            flexShrink: 0,
            borderRadius: "36px",
            background: "#ffffff",
            padding: "34px",
            boxShadow: "0 30px 60px -20px rgba(0,0,0,0.55)",
          }}
        >
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo}
              alt="HEMORELAY logo"
              width={388}
              height={250}
              style={{ objectFit: "contain" }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                fontSize: "54px",
                fontWeight: 800,
                color: "#D7193F",
              }}
            >
              HEMORELAY
            </div>
          )}
        </div>

        {/* Copy */}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div
            style={{
              display: "flex",
              fontSize: "17px",
              fontWeight: 700,
              color: "#FFC6D1",
              letterSpacing: "3px",
              marginBottom: "14px",
            }}
          >
            BANGLADESH BLOOD DONATION NETWORK
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: "-2px",
              color: "#FFFFFF",
            }}
          >
            Connecting Donors.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: "-2px",
              color: "#F96B86",
              marginBottom: "18px",
            }}
          >
            Delivering Hope.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "21px",
              lineHeight: 1.45,
              color: "#CBD5E1",
              marginBottom: "26px",
            }}
          >
            Find pending blood requests, search donors by blood group and district, and coordinate
            every donation safely.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {["64 Districts", "495 Upazilas", "8 Blood Groups"].map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  padding: "10px 18px",
                  borderRadius: "9999px",
                  border: "1px solid rgba(255,255,255,0.25)",
                  backgroundColor: "rgba(255,255,255,0.08)",
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "#F8FAFC",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size
  );
}
