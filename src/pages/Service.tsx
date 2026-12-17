import { useState } from "react";
import { Link } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import Navbar from "../components/Navbar";
import hairPhoto from "../assets/beautyplan-hair.jpg";
import makeupPhoto from "../assets/beautyplan-makeup.jpg";
import nailsPhoto from "../assets/beautyplan-nails.jpg";
import browsPhoto from "../assets/beautyplan-brows.jpg";

const fadeIn = keyframes`from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); }`;
const checkIn = keyframes`from { opacity: 0; transform: scale(.75); } to { opacity: 1; transform: scale(1); }`;

const Page = styled.div`
  min-height: 100vh;
  background: var(--brand-background);
  color: var(--brand-text);
`;

const Container = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 70px 40px 100px;
  @media (max-width: 700px) { padding: 45px 20px 70px; }
`;

const Header = styled.div`
  max-width: 700px;
  margin-bottom: 55px;
`;

const Eyebrow = styled.p`
  font-size: 13px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--brand-secondary);
  font-weight: 600;
  margin-bottom: 20px;
`;

const Title = styled.h1`
  font-family: var(--font-serif);
  font-weight: 400;
  font-size: clamp(45px, 6vw, 70px);
  line-height: 1;
  letter-spacing: -2px;
  margin: 0 0 20px;
`;

const Description = styled.p`
  font-size: 18px;
  line-height: 1.6;
  color: var(--brand-secondary);
  max-width: 600px;
`;

const ServicesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  animation: ${fadeIn} .5s ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

const ServiceCard = styled.button<{ $selected: boolean }>`
  position: relative;
  text-align: left;
  border: 1px solid
    ${({ $selected }) => ($selected ? "var(--brand-primary)" : "var(--brand-border)")};

  background: ${({ $selected }) => ($selected ? "var(--brand-selected)" : "var(--brand-background)")};
  box-shadow: ${({ $selected }) => ($selected ? "inset 0 0 0 1px var(--brand-primary)" : "none")};

  border-radius: 28px;
  padding: 32px;

  cursor: pointer;
  transition: all 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    border-color: var(--brand-primary);
    background: var(--brand-selected);
    box-shadow: inset 0 0 0 1px var(--brand-primary);
  }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) { transition: none; &:hover { transform: none; } }
`;

const ServicePhoto = styled.div`
  overflow: hidden;
  aspect-ratio: 2 / 1;
  border-radius: 18px;
  margin-bottom: 22px;
  background: var(--brand-lemon);
  img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .6s ease; }
  ${ServiceCard}:hover & img { transform: scale(1.04); }
  @media (prefers-reduced-motion: reduce) { img { transition: none; } ${ServiceCard}:hover & img { transform: none; } }
`;

const Icon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--brand-soft);
  color: var(--brand-primary);

  display: flex;
  align-items: center;
  justify-content: center;

  font-size: 22px;
  margin-bottom: 25px;
`;

const ServiceTitle = styled.h2`
  color: var(--brand-primary);
  font-size: 24px;
  margin: 0 0 10px;
`;

const ServiceDescription = styled.p`
  color: var(--brand-secondary);
  line-height: 1.5;
  margin: 0;
`;

const Selected = styled.span`
  position: absolute;
  top: 25px;
  right: 25px;
  z-index: 1;

  width: 28px;
  height: 28px;
  border-radius: 50%;

  background: var(--brand-primary);
  color: var(--brand-card);

  display: flex;
  align-items: center;
  justify-content: center;

  font-size: 14px;
  animation: ${checkIn} .25s ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const BottomBar = styled.div`
  margin-top: 50px;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;

  padding: 25px 30px;

  background: var(--brand-card);
  border-radius: 24px;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const SelectedText = styled.div`
  color: var(--brand-secondary);

  strong {
    color: var(--brand-text);
  }
`;

const ContinueButton = styled(Link)`
  padding: 15px 25px;
  background: var(--brand-primary);
  color: var(--brand-card);

  border-radius: 30px;
  text-decoration: none;

  text-align: center;

  transition: all 0.2s ease;

  &:hover {
    background: var(--brand-hover);
    transform: translateY(-2px);
  }
  &:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) { transition: none; &:hover { transform: none; } }
`;

const services = [
  {
    id: "hair",
    image: hairPhoto,
    imageAlt: "Burgundy silk ribbon arranged in a flowing sculptural loop",
    title: "Hair",
    description: "Hairstyling, blowout, curls and more.",
  },
  {
    id: "makeup",
    image: makeupPhoto,
    imageAlt: "Burgundy cosmetic pigment brushed across champagne ceramic",
    title: "Makeup",
    description: "Natural, soft glam or full glam makeup.",
  },
  {
    id: "nails",
    image: nailsPhoto,
    imageAlt: "Burgundy manicure holding an ivory ceramic form",
    title: "Nails",
    description: "Manicure, gel nails and nail art.",
  },
  {
    id: "brows",
    image: browsPhoto,
    imageAlt: "Eye and brow reflected in a curved mirror",
    title: "Brows & Lashes",
    description: "Brows, lash lift and extensions.",
  },
];

function Services() {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const toggleService = (id: string) => {
    setSelectedServices((current) =>
      current.includes(id)
        ? current.filter((service) => service !== id)
        : [...current, id]
    );
  };

  return (
    <Page>
      <Navbar />

      <Container>
        <Header>
          <Eyebrow>Build your look</Eyebrow>

          <Title>What do you need for your special day?</Title>

          <Description>
            Choose the beauty services you want and we'll help you
            turn them into one organized Beauty Plan.
          </Description>
        </Header>

        <ServicesGrid>
          {services.map((service) => {
            const isSelected = selectedServices.includes(service.id);

            return (
              <ServiceCard
                key={service.id}
                type="button"
                $selected={isSelected}
                aria-pressed={isSelected}
                onClick={() => toggleService(service.id)}
              >
                {isSelected && <Selected>✓</Selected>}

                <ServicePhoto><img src={service.image} alt={service.imageAlt} loading="lazy" /></ServicePhoto>

                <Icon aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    {service.id === "hair" ? <><circle cx="6" cy="18" r="3" /><circle cx="18" cy="18" r="3" /><path d="M8 16 19 3M16 16 5 3" /></> :
                      service.id === "makeup" ? <><path d="M9 22h6V10H9zM9 10l2-6h2l2 6M9 15h6" /></> :
                      service.id === "nails" ? <><path d="M8 20V9a4 4 0 0 1 8 0v11M8 11h8M10 6V4m4 2V4M7 20h10" /></> :
                      <path d="M3 14c3-4 6-5 9-5s6 1 9 5M5 16l-1 2m5-3-.5 2.5m6-2.5.5 2.5m4-1.5 1 2M5 7c4-3 10-3 14 0" />}
                  </svg>
                </Icon>

                <ServiceTitle>{service.title}</ServiceTitle>

                <ServiceDescription>
                  {service.description}
                </ServiceDescription>
              </ServiceCard>
            );
          })}
        </ServicesGrid>

        <BottomBar>
          <SelectedText>
            <strong>{selectedServices.length}</strong>{" "}
            {selectedServices.length === 1
              ? "service selected"
              : "services selected"}
          </SelectedText>

          <ContinueButton to="/beauty-plan">
            Continue to Beauty Plan →
          </ContinueButton>
        </BottomBar>
      </Container>
    </Page>
  );
}

export default Services;
