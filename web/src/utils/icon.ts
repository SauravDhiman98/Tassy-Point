export const isImageIcon = (icon?: string | null): boolean =>
  !!icon && /^(\/|https?:\/\/|data:image\/)/i.test(icon.trim())
