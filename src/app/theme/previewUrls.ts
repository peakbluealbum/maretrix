export function isHttpsFullMaretrixCssUrl(url: string): boolean {
  return (
    /^https:\/\//i.test(url) &&
    /\.mrx\.css(\?|#|$)/i.test(url) &&
    !/\.preview\.mrx\.css(\?|#|$)/i.test(url)
  );
}

export function previewUrlFromFullThemeUrl(fullUrl: string): string | undefined {
  if (!/\.mrx\.css$/i.test(fullUrl)) return undefined;
  return fullUrl.replace(/\.mrx\.css$/i, '.preview.mrx.css');
}

export function fullUrlFromPreviewUrl(previewUrl: string, metaFull?: string): string | undefined {
  if (metaFull && /^https:\/\//i.test(metaFull)) return metaFull;
  if (!/\.preview\.mrx\.css(\?|#|$)/i.test(previewUrl)) return undefined;
  return previewUrl.replace(/\.preview\.mrx\.css(\?|#|$)/i, '.mrx.css$1');
}
