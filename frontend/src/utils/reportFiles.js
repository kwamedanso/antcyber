export const MAX_REPORT_FILES = 5;
export const MAX_REPORT_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const REPORT_FILE_ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.webp';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.pdf',
  '.doc',
  '.docx',
]);

const getFileExtension = (fileName = '') => {
  const idx = fileName.lastIndexOf('.');
  return idx >= 0 ? fileName.slice(idx).toLowerCase() : '';
};

export const isAllowedReportFile = (file) => {
  if (!file) return false;
  if (ALLOWED_MIME_TYPES.has(file.type)) return true;
  if (!file.type || file.type === 'application/octet-stream') {
    return ALLOWED_EXTENSIONS.has(getFileExtension(file.name));
  }
  return false;
};

export const validateAndMergeReportFiles = (existingFiles = [], incomingFiles = []) => {
  const nextFiles = [...existingFiles];
  const errors = [];

  for (const file of incomingFiles) {
    if (!isAllowedReportFile(file)) {
      errors.push(`"${file.name}" is not a supported file type (JPG, PNG, WEBP, PDF, DOC, DOCX).`);
      continue;
    }

    if (file.size > MAX_REPORT_FILE_SIZE) {
      errors.push(`"${file.name}" exceeds the 10MB file size limit.`);
      continue;
    }

    const alreadyAdded = nextFiles.some(
      (f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified
    );
    if (alreadyAdded) {
      continue;
    }

    if (nextFiles.length >= MAX_REPORT_FILES) {
      errors.push(`You can upload up to ${MAX_REPORT_FILES} files at a time.`);
      break;
    }

    nextFiles.push(file);
  }

  return { nextFiles, errors };
};

export const formatFileSize = (bytes) => {
  if (!bytes) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export const fetchReportAttachment = async (
  axiosPrivate,
  reportId,
  file,
  { inline = false } = {}
) => {
  const response = await axiosPrivate.get(
    `/api/reports/${reportId}/attachments/${file.id}/download`,
    {
      params: inline ? { inline: 1 } : undefined,
      responseType: 'blob',
    }
  );

  const blob = new Blob([response.data], {
    type: file.mime_type || response.headers?.['content-type'] || 'application/octet-stream',
  });
  const blobUrl = window.URL.createObjectURL(blob);

  if (inline) {
    const opened = window.open(blobUrl, '_blank', 'noopener,noreferrer');
    if (opened) {
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60_000);
      return;
    }
  }

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = file.file_name || 'attachment';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10_000);
};
