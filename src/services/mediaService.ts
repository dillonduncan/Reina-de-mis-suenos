const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

interface CloudinaryUploadResponse {
  secure_url?: string;
  error?: { message?: string };
}

export async function uploadTimelineImage(file: File): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Faltan VITE_CLOUDINARY_CLOUD_NAME o VITE_CLOUDINARY_UPLOAD_PRESET.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'reina-de-mis-suenos/timeline');

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  const data = (await response.json()) as CloudinaryUploadResponse;
  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message || 'Error subiendo a Cloudinary.');
  }

  return data.secure_url;
}

export async function uploadLocalAssetToCloudinary(
  assetPath: string,
  resourceType: 'image' | 'video' = 'image'
): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      'Faltan VITE_CLOUDINARY_CLOUD_NAME o VITE_CLOUDINARY_UPLOAD_PRESET en el entorno.'
    );
  }

  // Si ya es URL remota (Cloudinary, YouTube, Drive, etc.), no la vuelvas a subir
  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }

  const normalizedPath = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  const fileResponse = await fetch(encodeURI(normalizedPath));

  if (!fileResponse.ok) {
    throw new Error(`No se pudo cargar el archivo local (${fileResponse.status}): ${normalizedPath}`);
  }

  const blob = await fileResponse.blob();
  const rawName = normalizedPath.split('/').pop() || 'recuerdo';
  const fileName = decodeURIComponent(rawName);

  const formData = new FormData();
  formData.append('file', blob, fileName);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'reina-de-mis-suenos/migracion');

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`;
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  const data = (await response.json()) as CloudinaryUploadResponse;
  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message || `Error subiendo ${normalizedPath} a Cloudinary.`);
  }

  return data.secure_url;
}