import { promises as dns } from "node:dns";

export interface DnsReport {
  hostname: string;
  a: string[];
  aaaa: string[];
  cname: string[];
  mx: { exchange: string; priority: number }[];
  txt: string[][];
  ns: string[];
  errors: string[];
}

/**
 * Standard DNS resolution — the same lookups any browser or mail client
 * performs before connecting. Not a zone transfer, not brute-force
 * subdomain enumeration.
 */
export async function analyzeDns(hostname: string): Promise<DnsReport> {
  const report: DnsReport = {
    hostname,
    a: [],
    aaaa: [],
    cname: [],
    mx: [],
    txt: [],
    ns: [],
    errors: [],
  };

  const tasks: Promise<void>[] = [
    dns
      .resolve4(hostname)
      .then((r) => void (report.a = r))
      .catch((e) => void report.errors.push(`A: ${e.code ?? e.message}`)),
    dns
      .resolve6(hostname)
      .then((r) => void (report.aaaa = r))
      .catch((e) => void report.errors.push(`AAAA: ${e.code ?? e.message}`)),
    dns
      .resolveCname(hostname)
      .then((r) => void (report.cname = r))
      .catch((e) => void report.errors.push(`CNAME: ${e.code ?? e.message}`)),
    dns
      .resolveMx(hostname)
      .then((r) => void (report.mx = r))
      .catch((e) => void report.errors.push(`MX: ${e.code ?? e.message}`)),
    dns
      .resolveTxt(hostname)
      .then((r) => void (report.txt = r))
      .catch((e) => void report.errors.push(`TXT: ${e.code ?? e.message}`)),
    dns
      .resolveNs(hostname)
      .then((r) => void (report.ns = r))
      .catch((e) => void report.errors.push(`NS: ${e.code ?? e.message}`)),
  ];

  await Promise.all(tasks);
  return report;
}
