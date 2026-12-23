import type { ApiProvider, Provider } from "../types/provider";

function getCategory(serviceName: string): string | null {
  const name = serviceName.toLowerCase();

  if (name.includes("makeup")) {
    return "Makeup";
  }

  if (
    name.includes("hair") ||
    name.includes("blow-dry")
  ) {
    return "Hair";
  }

  if (
    name.includes("manicure") ||
    name.includes("pedicure") ||
    name.includes("nails")
  ) {
    return "Nails";
  }

  if (
    name.includes("brow") ||
    name.includes("lash")
  ) {
    return "Brows & Lashes";
  }

  return null;
}

export function mapProviders(
  providers: ApiProvider[]
): Provider[] {
  return providers.flatMap((provider) =>
    provider.services.flatMap((service) => {
      const category = getCategory(service.name);

      if (!category) return [];

      return [{
        id: `${provider.id}:${service.name}`,
        providerId: provider.id,
        name: provider.name,
        service: category,
        serviceName: service.name,
        duration: service.durationMinutes,
        price: service.price,
        availableSlots: [
          ...new Set(
            provider.availableTimeSlots.map(
              (slot) => slot.startTime
            )
          ),
        ],
      }];
    })
  );
}
