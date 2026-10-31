import HeroSection from "../../components/home/HeroSection.jsx";
import PlatformStats from "../../components/home/PlatformStats.jsx";
import CategoriesSection from "../../components/home/CategoriesSection.jsx";
import FeaturedProjects from "../../components/home/FeaturedProjects.jsx";
import TopFreelancers from "../../components/home/TopFreelancers.jsx";
import HowItWorks from "../../components/home/HowItWorks.jsx";
import Testimonials from "../../components/home/Testimonials.jsx";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PlatformStats />
      <CategoriesSection />
      <FeaturedProjects />
      <TopFreelancers />
      <HowItWorks />
      <Testimonials />
    </>
  );
}
