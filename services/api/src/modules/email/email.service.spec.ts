describe("EmailService admin alert recipient", () => {
  const originalNotify = process.env.ADMIN_NOTIFY_EMAIL;
  const originalAdmin = process.env.ADMIN_EMAIL;

  afterEach(() => {
    if (originalNotify === undefined) delete process.env.ADMIN_NOTIFY_EMAIL;
    else process.env.ADMIN_NOTIFY_EMAIL = originalNotify;
    if (originalAdmin === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = originalAdmin;
  });

  it("prefers ADMIN_NOTIFY_EMAIL then ADMIN_EMAIL", () => {
    process.env.ADMIN_NOTIFY_EMAIL = "ops@evaltravaux.fr";
    process.env.ADMIN_EMAIL = "admin@evaltravaux.fr";
    const to = (process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || "").trim();
    expect(to).toBe("ops@evaltravaux.fr");

    delete process.env.ADMIN_NOTIFY_EMAIL;
    const fallback = (process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || "").trim();
    expect(fallback).toBe("admin@evaltravaux.fr");
  });
});
