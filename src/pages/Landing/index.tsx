import { SiteHeader } from "../../components/landing/SiteHeader";
import { Hero } from "../../components/landing/Hero";
import { Features } from "../../components/landing/Features";
import { DashboardPreview } from "../../components/landing/DashboardPreview";
import { SavingsGoals } from "../../components/landing/SavingsGoals";
import { FamilyCollaboration } from "../../components/landing/FamilyCollaboration";
import { Reports } from "../../components/landing/Reports";
import { PwaSupport } from "../../components/landing/PwaSupport";
import { Testimonials } from "../../components/landing/Testimonials";
import { Faq } from "../../components/landing/Faq";
import { Contact } from "../../components/landing/Contact";
import { SiteFooter } from "../../components/landing/SiteFooter";
import { MoneyFlow } from "../../components/landing/MoneyFlow";
import { Loans } from "../../components/landing/Loans";
import { BudgetsBills } from "../../components/landing/BudgetsBills";
import { Investments } from "../../components/landing/Investments";
import { AiAdvisor } from "../../components/landing/AiAdvisor";
import { VoiceAssistant } from "../../components/landing/VoiceAssistant";
import { Security } from "../../components/landing/Security";
import { Comparison } from "../../components/landing/Comparison";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
       <Hero />
        <Features />
        <DashboardPreview />
        <SavingsGoals />
        <FamilyCollaboration />
        <MoneyFlow />
        <Loans />
        <BudgetsBills />
        <Investments />
        <AiAdvisor />
        <VoiceAssistant />
        <Reports />
        <PwaSupport />
        <Security />
        <Comparison />
        <Testimonials />
        <Faq />
        <Contact />
      </main>
      <SiteFooter />
    </div>
  );
}