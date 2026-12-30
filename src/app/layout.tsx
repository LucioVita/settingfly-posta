import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://settingfly.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Settingfly | Asistente Virtual con IA para Instagram",
  description:
    "Convierte comentarios y mensajes directos de Instagram en videollamadas agendadas 24/7 con IA cualificada en tiempo real.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Settingfly | Asistente Virtual con IA para Instagram",
    description:
      "Convierte comentarios y mensajes directos de Instagram en videollamadas agendadas 24/7 con IA cualificada en tiempo real.",
    url: siteUrl,
    siteName: "Settingfly",
    locale: "es_LA",
    type: "website",
    images: [
      {
        url: "/logo-settingfly.png",
        width: 1200,
        height: 630,
        alt: "Settingfly - Asistente Virtual con IA para Instagram",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Settingfly | Asistente Virtual con IA para Instagram",
    description:
      "Convierte comentarios y mensajes directos de Instagram en videollamadas agendadas 24/7 con IA cualificada en tiempo real.",
    images: ["/logo-settingfly.png"],
  },
  icons: {
    icon: "/logo-settingfly-icon.png",
  },
};

const jsonLdData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://settingfly.com/#organization",
      "name": "Settingfly",
      "url": "https://settingfly.com",
      "logo": "https://settingfly.com/logo-settingfly.png",
      "description":
        "Plataforma SaaS de Asistentes Virtuales con IA que cualifican prospectos y agendan videollamadas en piloto automático vía Instagram Direct y comentarios.",
      "email": "contacto@settingfly.com",
      "telephone": "+54-9-2657-284903",
      "contactPoint": [
        {
          "@type": "ContactPoint",
          "telephone": "+54-9-2657-284903",
          "contactType": "customer service",
          "email": "contacto@settingfly.com",
          "availableLanguage": ["Spanish", "English"],
        },
      ],
      "sameAs": [
        "https://www.instagram.com/settingfly",
        "https://www.linkedin.com/company/settingfly",
        "https://x.com/settingfly",
        "https://github.com/LucioVita/settingfly-posta",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://settingfly.com/#website",
      "url": "https://settingfly.com",
      "name": "Settingfly",
      "publisher": {
        "@id": "https://settingfly.com/#organization",
      },
      "inLanguage": "es",
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://settingfly.com/#software",
      "name": "Settingfly - Asistente Virtual con IA",
      "operatingSystem": "All (Web SaaS)",
      "applicationCategory": "BusinessApplication",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "description": "Prueba inicial con integraciones para Instagram Business",
      },
      "description":
        "Asistente autónomo de ventas con Inteligencia Artificial que atiende, cualifica leads y agenda reuniones directamente por Instagram DMs.",
      "publisher": {
        "@id": "https://settingfly.com/#organization",
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/png" href="/logo-settingfly-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&family=Roboto+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-[#0b0f19] text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
