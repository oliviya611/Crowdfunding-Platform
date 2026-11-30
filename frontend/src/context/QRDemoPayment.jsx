
import React from "react";
import { QRCodeSVG } from "qrcode.react";

export default function QRDemoPayment({ projectId }) {
  const baseURL = (
    import.meta.env.VITE_PUBLIC_APP_URL || window.location.origin
  ).replace(/\/$/, "");

  const contributionURL = `${baseURL}/contribute/${projectId}`;

  return (
    <div className="panel text-center mt-3">
      <h4>Contribute using QR Code</h4>

      <p className="text-secondary">
        Scan this QR code using your mobile camera.
      </p>

      <div className="d-flex justify-content-center my-3">
        <QRCodeSVG
          value={contributionURL}
          size={220}
          level="H"
          includeMargin={true}
        />
      </div>

      <p className="small text-secondary">
        Scan to open the contribution page.
      </p>
    </div>
  );
}
