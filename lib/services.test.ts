import { describe, expect, it } from "vitest";

import { getServicesByGroup, serviceGroups, services } from "@/lib/services";

describe("service groups", () => {
  it("atribui cada serviço a um grupo existente", () => {
    const groupValues = serviceGroups.map((group) => group.value);

    for (const service of services) {
      expect(groupValues).toContain(service.group);
    }
  });

  it("não deixa nenhum grupo vazio", () => {
    for (const group of serviceGroups) {
      expect(getServicesByGroup(group.value).length).toBeGreaterThan(0);
    }
  });

  it("distribui todos os serviços em exatamente um grupo", () => {
    const grouped = serviceGroups.flatMap((group) =>
      getServicesByGroup(group.value),
    );

    expect(grouped).toHaveLength(services.length);
    expect(new Set(grouped.map((service) => service.slug)).size).toBe(
      services.length,
    );
  });
});
