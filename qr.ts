import QRCode from 'qrcode';

export async function generateQrDataUrl(url: string, size = 512): Promise<string> {
  return QRCode.toDataURL(url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#06141B',
      light: '#CCD0CF',
    },
  });
}

export async function generateQrSvgString(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: 'svg',
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#06141B',
      light: '#CCD0CF',
    },
  });
}

export function triggerFileDownload(blobOrDataUrl: Blob | string, filename: string): void {
  const link = document.createElement('a');
  if (typeof blobOrDataUrl === 'string') {
    link.href = blobOrDataUrl;
  } else {
    link.href = URL.createObjectURL(blobOrDataUrl);
  }
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (typeof blobOrDataUrl !== 'string') {
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  }
}

export async function downloadQrPng(url: string, filename: string): Promise<void> {
  const dataUrl = await generateQrDataUrl(url, 1024);
  triggerFileDownload(dataUrl, filename.endsWith('.png') ? filename : `${filename}.png`);
}

export async function downloadQrSvg(url: string, filename: string): Promise<void> {
  const svgString = await generateQrSvgString(url);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  triggerFileDownload(blob, filename.endsWith('.svg') ? filename : `${filename}.svg`);
}

export async function printQrCard(businessName: string, menuUrl: string): Promise<void> {
  const qrDataUrl = await generateQrDataUrl(menuUrl, 720);
  const printWindow = window.open('', '_blank', 'width=640,height=800');
  if (!printWindow) {
    throw new Error('Pop-up blocked. Please allow pop-ups to print the QR code.');
  }
  const safeName = businessName.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeUrl = menuUrl.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  printWindow.document.write(`<!doctype html>
<html>
  <head>
    <title>${safeName} — QR Menu</title>
    <style>
      body { font-family: Inter, system-ui, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #06141B; color: #CCD0CF; }
      .card { border: 2px solid #253745; border-radius: 20px; padding: 40px 36px; text-align: center; background: #11212D; max-width: 380px; }
      h1 { margin: 0 0 8px; font-size: 26px; color: #CCD0CF; }
      p { margin: 0 0 24px; color: #9BA8AB; font-size: 14px; }
      img { width: 260px; height: 260px; border-radius: 12px; display: block; margin: 0 auto 20px; }
      .url { font-size: 11px; color: #9BA8AB; word-break: break-all; margin-top: 8px; }
      .brand { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #4A5C6A; margin-top: 24px; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${safeName}</h1>
      <p>Scan to view our live digital menu</p>
      <img src="${qrDataUrl}" alt="QR Code for ${safeName}" />
      <div class="url">${safeUrl}</div>
      <div class="brand">Powered by Bizora</div>
    </div>
    <script>window.onload = function() { window.print(); };</script>
  </body>
</html>`);
  printWindow.document.close();
}
