// Cloud Storage Service for Google Drive, Dropbox, and Microsoft OneDrive

export interface CloudAccount {
  id: string;
  user_id: string;
  provider: 'google_drive' | 'dropbox' | 'onedrive';
  account_email: string;
  account_name: string;
  quota_used_gb: number;
  quota_total_gb: number;
  is_connected: number;
  connected_at: string;
}

export interface CloudFile {
  id: string;
  provider: 'google_drive' | 'dropbox' | 'onedrive';
  name: string;
  size_bytes: number;
  mime_type: string;
  folder: string;
  file_data?: string;
  modified_at: string;
}

// Fetch connected accounts
export async function getCloudAccounts(userId: string): Promise<CloudAccount[]> {
  try {
    const res = await fetch(`/api/cloud/accounts?userId=${encodeURIComponent(userId)}`);
    if (!res.ok) throw new Error('Failed to fetch cloud accounts');
    const data = await res.json();
    return data.accounts || [];
  } catch (err) {
    console.error('Error fetching cloud accounts:', err);
    return [];
  }
}

// Connect a cloud provider
export async function connectCloudAccount(
  userId: string, 
  provider: 'google_drive' | 'dropbox' | 'onedrive',
  email?: string,
  name?: string
): Promise<CloudAccount[]> {
  const res = await fetch('/api/cloud/connect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      provider,
      accountEmail: email,
      accountName: name
    })
  });
  if (!res.ok) throw new Error('Failed to connect cloud account');
  const data = await res.json();
  return data.accounts || [];
}

// Disconnect a cloud provider
export async function disconnectCloudAccount(userId: string, provider: 'google_drive' | 'dropbox' | 'onedrive'): Promise<CloudAccount[]> {
  const res = await fetch('/api/cloud/disconnect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, provider })
  });
  if (!res.ok) throw new Error('Failed to disconnect cloud account');
  const data = await res.json();
  return data.accounts || [];
}

// Fetch files from cloud storage
export async function getCloudFiles(userId: string, provider?: string, typeFilter?: string): Promise<CloudFile[]> {
  try {
    let url = `/api/cloud/files?userId=${encodeURIComponent(userId)}`;
    if (provider) url += `&provider=${encodeURIComponent(provider)}`;
    if (typeFilter) url += `&type=${encodeURIComponent(typeFilter)}`;
    
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch cloud files');
    const data = await res.json();
    return data.files || [];
  } catch (err) {
    console.error('Error fetching cloud files:', err);
    return [];
  }
}

// Save/Export a file to cloud storage
export async function saveFileToCloud(params: {
  userId: string;
  provider: 'google_drive' | 'dropbox' | 'onedrive';
  fileName: string;
  fileData?: string;
  mimeType?: string;
  sizeBytes?: number;
  folder?: string;
}): Promise<{ success: boolean; cloudUrl: string; message: string }> {
  const res = await fetch('/api/cloud/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) throw new Error('Failed to upload to cloud storage');
  return await res.json();
}

// Helper to convert a remote/data URL cloud file into a real browser File object
export async function cloudFileToFile(cloudFile: CloudFile): Promise<File> {
  try {
    if (cloudFile.file_data && cloudFile.file_data.startsWith('http')) {
      const response = await fetch(cloudFile.file_data);
      const blob = await response.blob();
      return new File([blob], cloudFile.name, { type: cloudFile.mime_type || blob.type });
    } else if (cloudFile.file_data && cloudFile.file_data.startsWith('data:')) {
      const res = await fetch(cloudFile.file_data);
      const blob = await res.blob();
      return new File([blob], cloudFile.name, { type: cloudFile.mime_type });
    } else {
      // Create a dummy text/file payload if mock placeholder
      const content = cloudFile.file_data || `Mock cloud content for ${cloudFile.name} from ${cloudFile.provider}`;
      const blob = new Blob([content], { type: cloudFile.mime_type || 'text/plain' });
      return new File([blob], cloudFile.name, { type: cloudFile.mime_type || 'text/plain' });
    }
  } catch (err) {
    console.warn('Could not fetch real blob from cloud URL, creating fallback File:', err);
    const blob = new Blob([`Content for ${cloudFile.name}`], { type: cloudFile.mime_type || 'text/plain' });
    return new File([blob], cloudFile.name, { type: cloudFile.mime_type || 'text/plain' });
  }
}
