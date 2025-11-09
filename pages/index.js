import Navigation from '../components/Navigation';
import HeroSlider from '../components/HeroSlider';
import StorySection from '../components/StorySection';
import ReviewSection from '../components/ReviewSection';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-light-white">
      <Navigation />
      <HeroSlider />
      <StorySection />
      <ReviewSection />
      <Footer />
    </div>
  );
}

