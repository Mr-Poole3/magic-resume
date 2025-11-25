import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import LandingHeader from "@/components/home/LandingHeader";
import NewsAlert from "@/components/home/NewsAlert";
import HeroSection from "@/components/home/HeroSection";
import FeaturesSection from "@/components/home/FeaturesSection";
import CTASection from "@/components/home/CTASection";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";

export default async function HomePage() {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <LandingHeader />
      <main>
        <div className="mx-auto max-w-[1200px] px-4">
          <NewsAlert className="mt-4" />
        </div>
        <HeroSection />
        <FeaturesSection />
        <CTASection />
        <FAQSection />
      </main>
      <Footer />
    </NextIntlClientProvider>
  );
}
