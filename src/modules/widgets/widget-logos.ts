import { Directory, File } from "expo-file-system";
import { widgetsDirectory } from "expo-widgets";

import { logoUrl } from "@/modules/services";

const safeName = (domain: string) => domain.replaceAll(/[^a-z0-9.-]/gi, "_");

const downloaded = async (folder: Directory, domain: string) => {
  const file = new File(folder, `${safeName(domain)}.png`);
  if (file.exists) return file.uri;
  try {
    const saved = await File.downloadFileAsync(logoUrl(domain), file);
    return saved.uri;
  } catch {
    return null;
  }
};

// why: a widget cannot load web images; it reads files the app saved into the folder shared with widgets.
export const widgetLogos = async (domains: readonly string[]) => {
  const logos = new Map<string, string>();
  if (widgetsDirectory === "") return logos;
  const folder = new Directory(widgetsDirectory, "logos");
  folder.create({ intermediates: true, idempotent: true });
  const unique = [...new Set(domains)];
  const uris = await Promise.all(unique.map(domain => downloaded(folder, domain)));
  unique.forEach((domain, index) => {
    const uri = uris[index];
    if (uri !== undefined && uri !== null) logos.set(domain, uri);
  });
  return logos;
};
