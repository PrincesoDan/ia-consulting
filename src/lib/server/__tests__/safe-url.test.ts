import { describe, expect, it } from "vitest";
import { assertPublicHttpUrl, isPrivateAddress, UnsafeUrlError } from "../safe-url";

describe("isPrivateAddress", () => {
  it.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "169.254.169.254",
    "0.0.0.0",
    "100.64.0.1",
    "::1",
    "fc00::1",
    "fe80::1",
    "::ffff:127.0.0.1",
  ])("%s is private", (ip) => {
    expect(isPrivateAddress(ip)).toBe(true);
  });

  it.each(["8.8.8.8", "172.32.0.1", "1.1.1.1", "2606:4700:4700::1111"])("%s is public", (ip) => {
    expect(isPrivateAddress(ip)).toBe(false);
  });
});

describe("assertPublicHttpUrl", () => {
  const publicResolver = async (): Promise<string[]> => ["93.184.216.34"];

  it("accepts a public https URL and adds https:// to bare domains", async () => {
    await expect(assertPublicHttpUrl("example.com", publicResolver)).resolves.toBe("https://example.com/");
  });

  it.each(["ftp://example.com", "file:///etc/passwd", "javascript:alert(1)"])("rejects scheme %s", async (url) => {
    await expect(assertPublicHttpUrl(url, publicResolver)).rejects.toBeInstanceOf(UnsafeUrlError);
  });

  it("rejects localhost and literal private IPs", async () => {
    await expect(assertPublicHttpUrl("http://localhost:3000", publicResolver)).rejects.toBeInstanceOf(UnsafeUrlError);
    await expect(assertPublicHttpUrl("http://169.254.169.254/latest", publicResolver)).rejects.toBeInstanceOf(UnsafeUrlError);
  });

  it("rejects hostnames that resolve to private addresses (DNS rebinding)", async () => {
    await expect(assertPublicHttpUrl("https://evil.test", async () => ["10.0.0.5"])).rejects.toBeInstanceOf(UnsafeUrlError);
  });

  it("rejects credentials in the URL", async () => {
    await expect(assertPublicHttpUrl("https://user:pw@example.com", publicResolver)).rejects.toBeInstanceOf(UnsafeUrlError);
  });
});
