import Header from "@/components/home/header";
import { FeaturedEquipment } from "@/components/home/featured-equipment";
import { PopularCategories } from "@/components/home/popular-categories";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { HowItWorks } from "@/components/home/how-it-works";
import { TrustedOwners } from "@/components/home/trusted-owners";
import { CustomerReviews } from "@/components/home/customer-reviews";
import { Footer } from "@/components/home/footer";

/**
 * Home page (public). Layout: Header + landing sections + Footer.
 */
export default function Page() {
  return (
    <>
      <Header />
      <FeaturedEquipment />
      <PopularCategories />
      <WhyChooseUs />
      <HowItWorks />
      <TrustedOwners />
      <CustomerReviews />
      <Footer />
    </>
  );
}
