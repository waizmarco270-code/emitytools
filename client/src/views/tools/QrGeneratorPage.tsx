'use client';

import React, { useState, useEffect, useMemo } from 'react';
import QRCode from 'qrcode';
import {
  Globe,
  Type,
  Wifi,
  Mail,
  Phone,
  Contact,
  Download,
  Copy,
  Check,
  ShieldCheck,
  Palette,
} from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Breadcrumbs } from '../../components/seo/Breadcrumbs';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { useToast } from '../../components/common/Toast';

type QrPayloadType = 'url' | 'text' | 'wifi' | 'email' | 'phone' | 'vcard';

export const QrGeneratorPage: React.FC = () => {
  const { success, error } = useToast();
  const [payloadType, setPayloadType] = useState<QrPayloadType>('url');

  // Form states
  const [urlInput, setUrlInput] = useState('https://emitytools.com');
  const [textInput, setTextInput] = useState('');
  // Wifi
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);
  // Email
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  // Phone
  const [phoneNumber, setPhoneNumber] = useState('');
  // vCard
  const [vcardName, setVcardName] = useState('');
  const [vcardOrg, setVcardOrg] = useState('');
  const [vcardPhone, setVcardPhone] = useState('');
  const [vcardEmail, setVcardEmail] = useState('');
  const [vcardUrl, setVcardUrl] = useState('');

  // Styling & Options
  const [fgColor, setFgColor] = useState('#FFFFFF');
  const [bgColor, setBgColor] = useState('#080808');
  const [errorCorrection, setErrorCorrection] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [qrSize, setQrSize] = useState<number>(512);

  // Preview data
  const [svgString, setSvgString] = useState<string>('');
  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Compute raw payload string
  const qrString = useMemo(() => {
    switch (payloadType) {
      case 'url':
        return urlInput.trim() || 'https://emitytools.com';
      case 'text':
        return textInput.trim() || 'EmityTools';
      case 'wifi':
        return `WIFI:S:${wifiSsid};T:${wifiEncryption};P:${wifiPassword};H:${wifiHidden ? 'true' : 'false'};;`;
      case 'email': {
        const queryParams: string[] = [];
        if (emailSubject) queryParams.push(`subject=${encodeURIComponent(emailSubject)}`);
        if (emailBody) queryParams.push(`body=${encodeURIComponent(emailBody)}`);
        const q = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
        return `mailto:${emailTo.trim()}${q}`;
      }
      case 'phone':
        return `tel:${phoneNumber.trim()}`;
      case 'vcard':
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `FN:${vcardName.trim()}`,
          vcardOrg.trim() ? `ORG:${vcardOrg.trim()}` : '',
          vcardPhone.trim() ? `TEL:${vcardPhone.trim()}` : '',
          vcardEmail.trim() ? `EMAIL:${vcardEmail.trim()}` : '',
          vcardUrl.trim() ? `URL:${vcardUrl.trim()}` : '',
          'END:VCARD',
        ]
          .filter(Boolean)
          .join('\n');
      default:
        return 'https://emitytools.com';
    }
  }, [
    payloadType,
    urlInput,
    textInput,
    wifiSsid,
    wifiPassword,
    wifiEncryption,
    wifiHidden,
    emailTo,
    emailSubject,
    emailBody,
    phoneNumber,
    vcardName,
    vcardOrg,
    vcardPhone,
    vcardEmail,
    vcardUrl,
  ]);

  // Generate QR Code on any input change
  useEffect(() => {
    let isCancelled = false;

    const generateQR = async () => {
      try {
        const opts: QRCode.QRCodeToStringOptions = {
          type: 'svg',
          errorCorrectionLevel: errorCorrection,
          margin: 2,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        };

        const svg = await QRCode.toString(qrString, opts);
        if (!isCancelled) setSvgString(svg);

        const dataUrl = await QRCode.toDataURL(qrString, {
          width: qrSize,
          margin: 2,
          errorCorrectionLevel: errorCorrection,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        });
        if (!isCancelled) setPngDataUrl(dataUrl);
      } catch (err) {
        console.error(err);
      }
    };

    generateQR();
    return () => {
      isCancelled = true;
    };
  }, [qrString, fgColor, bgColor, errorCorrection, qrSize]);

  const handleDownloadPNG = () => {
    if (!pngDataUrl) return;
    const a = document.createElement('a');
    a.href = pngDataUrl;
    a.download = `qrcode_${payloadType}_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    success('QR Code PNG downloaded!');
  };

  const handleDownloadSVG = () => {
    if (!svgString) return;
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qrcode_${payloadType}_${Date.now()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    success('Vector SVG QR Code downloaded!');
  };

  const handleCopyImage = async () => {
    try {
      if (!pngDataUrl) return;
      const res = await fetch(pngDataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      setIsCopied(true);
      success('QR Code copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      error('Direct image clipboard copy is not supported in this browser.');
    }
  };

  return (
    <>
      <SEOHead
        title="QR Code Generator — Free Custom Monochrome QR Codes"
        description="Generate high-precision QR codes for URLs, Wi-Fi networks, vCards, text, and emails. Download SVG and PNG formats instantly with zero tracking."
        canonical="/tools/qr-generator"
        breadcrumbs={[
          { label: 'Explore Tools', href: '/tools' },
          { label: 'QR Code Generator' },
        ]}
      />

      <div className="max-w-5xl 2xl:max-w-6xl 3xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: 'Explore Tools', href: '/tools' },
            { label: 'QR Code Generator' },
          ]}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-text-muted bg-surface px-2.5 py-1 rounded-md border border-border">
              Productivity
            </span>
            <Badge variant="subtle">Vector SVG &amp; PNG</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            QR Code Generator
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
            Create high-precision monochrome QR codes for website links, Wi-Fi access, contact cards, and text.
          </p>
        </div>

        {/* Payload Type Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar border-b border-border">
          {[
            { id: 'url', label: 'Website URL', icon: Globe },
            { id: 'text', label: 'Plain Text', icon: Type },
            { id: 'wifi', label: 'Wi-Fi Network', icon: Wifi },
            { id: 'email', label: 'Email Message', icon: Mail },
            { id: 'phone', label: 'Phone Call', icon: Phone },
            { id: 'vcard', label: 'Contact Card (vCard)', icon: Contact },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = payloadType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPayloadType(tab.id as QrPayloadType)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 ${
                  active
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'bg-surface text-text-secondary border border-border hover:border-border-hover hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Grid: Left Config, Right Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Inputs Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <Card variant="elevated" padding="lg">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <span>Configure Payload</span>
              </h3>

              {/* URL MODE */}
              {payloadType === 'url' && (
                <div className="space-y-4">
                  <Input
                    label="Target Website URL"
                    placeholder="https://example.com"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    helperText="Enter a fully-qualified URL including https://"
                  />
                </div>
              )}

              {/* TEXT MODE */}
              {payloadType === 'text' && (
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary">Text Content</label>
                  <textarea
                    rows={4}
                    placeholder="Enter any text, code snippet, or notes..."
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    className="w-full bg-surface text-sm text-white p-3 rounded-xl border border-border focus:border-white/40 outline-none"
                  />
                </div>
              )}

              {/* WIFI MODE */}
              {payloadType === 'wifi' && (
                <div className="space-y-4">
                  <Input
                    label="Network Name (SSID) *"
                    placeholder="MyHomeWifi"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                  />
                  <Input
                    label="Password"
                    type="password"
                    placeholder="Network password"
                    value={wifiPassword}
                    onChange={(e) => setWifiPassword(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-text-secondary block mb-1">
                        Encryption
                      </label>
                      <select
                        value={wifiEncryption}
                        onChange={(e) => setWifiEncryption(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                        className="w-full bg-surface text-sm text-white p-2.5 rounded-lg border border-border focus:border-white/40 outline-none"
                      >
                        <option value="WPA">WPA / WPA2</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">None (Open)</option>
                      </select>
                    </div>
                    <div className="flex items-center pt-6">
                      <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
                        <input
                          type="checkbox"
                          checked={wifiHidden}
                          onChange={(e) => setWifiHidden(e.target.checked)}
                          className="rounded bg-surface border-border"
                        />
                        <span>Hidden Network</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* EMAIL MODE */}
              {payloadType === 'email' && (
                <div className="space-y-4">
                  <Input
                    label="Recipient Email Address"
                    type="email"
                    placeholder="recipient@example.com"
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                  />
                  <Input
                    label="Subject Line"
                    placeholder="Meeting Follow-up"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                  />
                  <div>
                    <label className="text-xs font-medium text-text-secondary block mb-1">
                      Body Message
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Hi there..."
                      value={emailBody}
                      onChange={(e) => setEmailBody(e.target.value)}
                      className="w-full bg-surface text-sm text-white p-3 rounded-lg border border-border focus:border-white/40 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* PHONE MODE */}
              {payloadType === 'phone' && (
                <div className="space-y-4">
                  <Input
                    label="Phone Number"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    helperText="Include country code for international compatibility."
                  />
                </div>
              )}

              {/* VCARD MODE */}
              {payloadType === 'vcard' && (
                <div className="space-y-4">
                  <Input
                    label="Full Name *"
                    placeholder="Jane Doe"
                    value={vcardName}
                    onChange={(e) => setVcardName(e.target.value)}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Organization / Company"
                      placeholder="Acme Corp"
                      value={vcardOrg}
                      onChange={(e) => setVcardOrg(e.target.value)}
                    />
                    <Input
                      label="Phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={vcardPhone}
                      onChange={(e) => setVcardPhone(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Email"
                      type="email"
                      placeholder="jane@example.com"
                      value={vcardEmail}
                      onChange={(e) => setVcardEmail(e.target.value)}
                    />
                    <Input
                      label="Website"
                      placeholder="https://example.com"
                      value={vcardUrl}
                      onChange={(e) => setVcardUrl(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </Card>

            {/* Customization Card */}
            <Card variant="default" padding="lg">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Palette className="w-4 h-4 text-text-muted" />
                <span>Monochrome Styling &amp; Correction</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                {/* Foreground color */}
                <div>
                  <label className="text-xs font-medium text-text-secondary block mb-1.5">
                    Foreground Color (QR Modules)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-9 h-9 rounded-lg bg-transparent border border-border cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="flex-1 bg-surface text-xs font-mono text-white p-2 rounded-lg border border-border uppercase"
                    />
                  </div>
                </div>

                {/* Background color */}
                <div>
                  <label className="text-xs font-medium text-text-secondary block mb-1.5">
                    Background Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-9 h-9 rounded-lg bg-transparent border border-border cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="flex-1 bg-surface text-xs font-mono text-white p-2 rounded-lg border border-border uppercase"
                    />
                  </div>
                </div>
              </div>

              {/* Error Correction & Dimension */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border">
                <div>
                  <label className="text-xs font-medium text-text-secondary block mb-1.5">
                    Error Correction Level
                  </label>
                  <select
                    value={errorCorrection}
                    onChange={(e) =>
                      setErrorCorrection(e.target.value as 'L' | 'M' | 'Q' | 'H')
                    }
                    className="w-full bg-surface text-xs text-white p-2.5 rounded-lg border border-border outline-none"
                  >
                    <option value="L">Low (7% recovery)</option>
                    <option value="M">Medium (15% recovery)</option>
                    <option value="Q">Quartile (25% recovery)</option>
                    <option value="H">High (30% recovery)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-text-secondary block mb-1.5">
                    Export Resolution
                  </label>
                  <select
                    value={qrSize}
                    onChange={(e) => setQrSize(parseInt(e.target.value, 10))}
                    className="w-full bg-surface text-xs text-white p-2.5 rounded-lg border border-border outline-none font-mono"
                  >
                    <option value={256}>256 × 256 px</option>
                    <option value={512}>512 × 512 px</option>
                    <option value={1024}>1024 × 1024 px (Print HD)</option>
                  </select>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Live Preview Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4 sticky top-24">
            <Card variant="elevated" padding="lg" className="flex flex-col items-center">
              <span className="text-xs font-mono uppercase tracking-wider text-text-muted mb-4">
                Real-Time Preview
              </span>

              {/* QR Code Container */}
              <div
                className="p-5 rounded-2xl border border-white/10 shadow-luxury transition-all duration-300 max-w-[280px] w-full aspect-square flex items-center justify-center overflow-hidden"
                style={{ backgroundColor: bgColor }}
                dangerouslySetInnerHTML={{ __html: svgString }}
              />

              <div className="mt-4 text-center">
                <span className="text-[11px] text-text-muted font-mono block">
                  Scan to test with camera
                </span>
              </div>

              {/* Download Buttons */}
              <div className="w-full mt-6 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={handleDownloadPNG}
                    rightIcon={<Download className="w-4 h-4" />}
                  >
                    Download PNG
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={handleDownloadSVG}
                    rightIcon={<Download className="w-4 h-4" />}
                  >
                    Download SVG
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={handleCopyImage}
                  leftIcon={isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                >
                  {isCopied ? 'Copied to Clipboard' : 'Copy Image to Clipboard'}
                </Button>
              </div>
            </Card>

            <div className="p-4 rounded-xl bg-surface border border-border flex items-center gap-2.5 text-xs text-text-muted">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Static QR codes generated offline with zero redirect servers.</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
