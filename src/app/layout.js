import { Geist, Geist_Mono, Pacifico, Passion_One, Archivo, Playwrite_AR } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { SiteModeProvider } from "../context/SiteModeContext";
import { getDefaultSiteMode, MODE_ASSETS, SITE_MODES, SITE_URL } from "../config/siteMode";
import { fetchFreelanceWelcome } from "../services/freelanceUtils";
import BackdropCursor from "../components/BackdropCursor/BackdropCursor";
import { LoadingOverlay } from "../components/LoadingScreen/LoadingScreen";
import AchievementClock from "../components/AchievementClock/AchievementClock";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const pacifico = Pacifico({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pacifico",
});

const passionOne = Passion_One({
  weight: ["400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-passion-one",
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
});

const playwriteAR = Playwrite_AR({
  variable: "--font-playwrite-ar",
});

const carpenter = localFont({
  src: "../assets/fonts/Carpenter/Carpenter-Regular.woff2",
  variable: "--font-carpenter",
});

export async function generateMetadata() {
  // The freelance deploy speaks in its own words (freelance welcome data); the recruiter copy if they can't be fetched
  const welcome = getDefaultSiteMode() === SITE_MODES.freelance ? await fetchFreelanceWelcome() : null;
  const title = welcome ? `Mudit Garg | ${welcome.brief}` : "Mudit Garg | Software Engineer";
  const description = welcome?.summary ?? "Portfolio of Mudit Garg, a Software Engineer specializing in building high-performance scalable applications.";

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: "%s | Mudit Garg"
    },
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: welcome ? title : "Mudit Garg | Portfolio",
      description: welcome ? description : "Software Engineer Portfolio",
      url: SITE_URL,
      siteName: "Mudit Garg",
      locale: "en_US",
      type: "website",
    },
  };
}

export default function RootLayout({ children }) {
  const defaultMode = getDefaultSiteMode();
  const modeAssets = MODE_ASSETS[defaultMode];

  return (
    <html
      lang="en"
      data-mode={defaultMode}
      className={`${geist.variable} ${geistMono.variable} ${pacifico.variable} ${passionOne.variable} ${archivo.variable} ${carpenter.variable} ${playwriteAR.variable}`}
    >
      <head>
        <link id="favicon" rel="icon" href={modeAssets.favicon} />
        <link id="apple-touch-icon" rel="apple-touch-icon" href={modeAssets.appleTouchIcon} />
        <meta name="theme-color" content={modeAssets.themeColor} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "name": "Mudit Garg",
              "url": SITE_URL,
              "jobTitle": "Software Engineer",
              "sameAs": [
                "https://github.com/muditgarg48",
                "https://linkedin.com/in/muditgarg48"
              ],
              "description": "Software Engineer specializing in building high-performance scalable applications and full-stack web solutions."
            })
          }}
        />
        <BackdropCursor />
        <AchievementClock />
        <SiteModeProvider>
          {children}
        </SiteModeProvider>
        {/* The site's one loading screen: first load, every page change, anything holding it (useLoadingHold) */}
        <LoadingOverlay />
      </body>
    </html>
  );
}