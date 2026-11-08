export const fallback = (value, emptyLabel = 'Non renseigné') =>
  value === null || value === undefined || value === ''
    ? emptyLabel
    : value;

export const formatFileSize = (bytes) =>
  bytes == null ? null : `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
