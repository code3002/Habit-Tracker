import { swaggerSpec } from "../src/config/swagger";

describe("swagger docs", () => {
  it("documents the public API routes", () => {
    const spec = swaggerSpec as { paths: Record<string, unknown> };

    expect(spec.paths).toMatchObject({
      "/register": expect.any(Object),
      "/login": expect.any(Object),
      "/habits": expect.any(Object),
      "/habits/{id}": expect.any(Object),
      "/habits/{id}/track": expect.any(Object),
      "/habits/{id}/history": expect.any(Object)
    });
  });
});
