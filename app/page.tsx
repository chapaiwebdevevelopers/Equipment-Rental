import Navbar from "@/components/shared/nav";

import {
    HeroBanner,
    FeaturedEquipment,
    Categories,
    WhyChooseUs,
    CustomerReviews,
    HowItWorks,
    TrustedOwners,
    FaqSection,
} from "@/components/home";

/**
 * Home page (public). Layout: Header + Dynamic content + Footer.
 * Footer intentionally omitted (added later).
 */
export default function Page() {
    return (
        <>
            <Navbar />

            <main>
                
            </main>

            {/* Footer omitted for now */}
        </>
    );
}
