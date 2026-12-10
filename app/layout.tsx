import { Figtree, Geist_Mono, Playfair_Display } from "next/font/google"
import type { Metadata, Viewport } from "next"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { DemoAuthProvider } from "@/lib/demo-auth"
import { cn } from "@/lib/utils"

const figtree = Figtree({ subsets: ["latin"], variable: "--font-sans" })
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "DeliPlus — Plataforma de Delivery",
  description:
    "Plataforma SaaS completa para gestão de delivery, cardápio digital e pedidos em tempo real.",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        figtree.variable,
        playfair.variable
      )}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                function createStorageMock() {
                  var store = {};
                  return {
                    getItem: function(key) { return store[key] !== undefined ? store[key] : null; },
                    setItem: function(key, val) { store[key] = String(val); },
                    removeItem: function(key) { delete store[key]; },
                    clear: function() { store = {}; },
                    key: function(i) { return Object.keys(store)[i] || null; },
                    get length() { return Object.keys(store).length; }
                  };
                }
                try {
                  var test = window.localStorage;
                  if (!test) throw new Error();
                  test.getItem("__test__");
                } catch (e) {
                  try {
                    Object.defineProperty(window, "localStorage", {
                      value: createStorageMock(),
                      configurable: true,
                      enumerable: true,
                      writable: true
                    });
                  } catch (err) {}
                }
                try {
                  var testSession = window.sessionStorage;
                  if (!testSession) throw new Error();
                  testSession.getItem("__test__");
                } catch (e) {
                  try {
                    Object.defineProperty(window, "sessionStorage", {
                      value: createStorageMock(),
                      configurable: true,
                      enumerable: true,
                      writable: true
                    });
                  } catch (err) {}
                }
              })();
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning className="bg-background text-foreground transition-colors duration-150">
        <DemoAuthProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </DemoAuthProvider>
      </body>
    </html>
  )
}
