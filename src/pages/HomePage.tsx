import styled from "styled-components";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import beautyImage from "../assets/beautyplan-hero.jpg";

const Page = styled.div`
  min-height: 100vh;
  background: var(--brand-background);
  color: var(--brand-text);
`;

const Hero = styled.main`
  max-width: 1280px;
  margin: 0 auto;
  padding: 70px 50px 100px;

  display: grid;
  grid-template-columns: 1fr 0.9fr;
  gap: 80px;
  align-items: center;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    padding: 50px 25px;
  }
`;

const Content = styled.div`
  max-width: 650px;
`;

const Eyebrow = styled.p`
  font-size: 13px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--brand-secondary);
  font-weight: 600;
  margin-bottom: 25px;
`;

const Title = styled.h1`
  color: var(--brand-text);
  font-family: var(--font-serif);
  font-size: clamp(52px, 6vw, 82px);
  line-height: 0.98;
  letter-spacing: -3px;
  font-weight: 400;
  margin: 0 0 30px;
`;

const Highlight = styled.span`
  color: var(--brand-hover);
  font-style: italic;
`;

const Description = styled.p`
  max-width: 520px;
  font-size: 18px;
  line-height: 1.7;
  color: var(--brand-secondary);
  margin-bottom: 35px;
`;

const Button = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: 17px 30px;

  background: var(--brand-primary);
  color: var(--brand-card);

  border-radius: 40px;

  text-decoration: none;
  font-size: 15px;
  font-weight: 500;

  transition: all 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    background: var(--brand-hover);
  }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) { transition: none; &:hover { transform: none; } }
`;

const Services = styled.div`
  display: flex;
  gap: 25px;
  margin-top: 55px;
  flex-wrap: wrap;
`;

const Service = styled.span`
  font-size: 14px;
  color: var(--brand-secondary);

  &::before {
    content: "✦";
    color: var(--brand-primary);
    margin-right: 8px;
  }
`;

const ImageWrapper = styled.div`
  position: relative;
`;

const ImageCard = styled.div`
  height: 620px;
  border-radius: 180px 180px 30px 30px;
  background: var(--brand-selected);

  display: flex;
  align-items: center;
  justify-content: center;

  overflow: hidden;

  @media (max-width: 900px) {
    height: 500px;
  }
`;

const Image = styled.img`
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  object-fit: cover;
  transition: transform var(--transition-image) ease;
  &:hover { transform: scale(1.035); }
  @media (prefers-reduced-motion: reduce) { transition: none; &:hover { transform: none; } }
`;

const FloatingCard = styled.div`
  position: absolute;
  left: -35px;
  bottom: 35px;

  background: var(--brand-selected);
  padding: 20px 24px;
  border-radius: 18px;

  border: var(--border-subtle);

  @media (max-width: 900px) {
    left: 20px;
  }
`;

const FloatingTitle = styled.p`
  margin: 0 0 5px;
  font-size: 12px;
  color: var(--brand-secondary);
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const FloatingText = styled.p`
  margin: 0;
  font-size: 15px;
  font-weight: 600;
`;

function Home() {
  return (
    <Page>
      <Navbar />

      <Hero>
        <Content>
          <Eyebrow>Beauty planning, made simple</Eyebrow>

          <Title>
            Your special day,
            <br />
            <Highlight>beautifully planned.</Highlight>
          </Title>

          <Description>
            Hair, makeup, nails and more — organize everything
            you need for your special day in one beautiful plan.
          </Description>

          <Button to="/beauty-plan" state={{ newPlan: true }}>
            Create my Beauty Plan →
          </Button>

          <Services>
            <Service>Hair</Service>
            <Service>Makeup</Service>
            <Service>Nails</Service>
            <Service>Brows</Service>
          </Services>
        </Content>

        <ImageWrapper>
          <ImageCard>
            <Image src={beautyImage} alt="Burgundy lipstick balanced against sculptural ivory ceramic" fetchPriority="high" />
          </ImageCard>

          <FloatingCard>
            <FloatingTitle>Your special day</FloatingTitle>
            <FloatingText>Everything in one plan ✦</FloatingText>
          </FloatingCard>
        </ImageWrapper>
      </Hero>
    </Page>
  );
}

export default Home;
