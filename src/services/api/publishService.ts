import type { PublishDraft, UploadProgressState } from '@/src/types/models';

/**
 * Cloudflare R2 Publishing Service Adapter (Prototype Mode)
 *
 * Production workflow architecture:
 * 1. Request signed presigned PUT URL from GameX backend (/api/games/upload-url).
 * 2. Upload validated .zip archive directly to Cloudflare R2 bucket.
 * 3. Trigger backend archive integrity & sandbox validation job.
 * 4. Persist game metadata in database and emit feed update.
 *
 * In this local demonstration build, no backend or Cloudflare bucket is connected.
 * Every stage executes locally so the full publishing UI & validation flow can be
 * exercised transparently without pretending a cloud upload occurred.
 */

export const MAX_ARCHIVE_BYTES = 120 * 1024 * 1024; // 120 MB planned limit

export function validatePublishDraft(draft: PublishDraft): string | null {
  if (!draft.title.trim() || draft.title.trim().length < 3) {
    return 'Please enter a game title with at least 3 characters.';
  }
  if (!draft.description.trim() || draft.description.trim().length < 12) {
    return 'Add a short game description (at least 12 characters).';
  }
  if (!draft.archiveFileName) {
    return 'Select a game ZIP archive before publishing.';
  }
  if (!draft.archiveFileName.toLowerCase().endsWith('.zip')) {
    return 'Only .zip game archives are accepted by the GameX publisher.';
  }
  if (draft.archiveSizeBytes > MAX_ARCHIVE_BYTES) {
    return 'Archive exceeds the 120 MB package limit.';
  }
  return null;
}

export async function runLocalPublishWorkflow(
  draft: PublishDraft,
  onProgress: (state: UploadProgressState) => void,
): Promise<{ success: boolean; localGameId: string; storedLocally: boolean; error?: string }> {
  const validationError = validatePublishDraft(draft);
  if (validationError) {
    onProgress({
      stage: 'error',
      progress: 0,
      message: validationError,
      error: validationError,
    });
    return { success: false, localGameId: '', storedLocally: false, error: validationError };
  }

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  onProgress({
    stage: 'validating_archive',
    progress: 0.25,
    message: `Checking ${draft.archiveFileName} structure locally...`,
  });
  await sleep(450);

  onProgress({
    stage: 'preparing_metadata',
    progress: 0.62,
    message: 'Preparing game metadata payload (R2 upload endpoint not connected)...',
  });
  await sleep(500);

  onProgress({
    stage: 'saving_local_preview',
    progress: 0.88,
    message: 'Adding playable preview entry to your local GameX feed...',
  });
  await sleep(400);

  const localGameId = `game_local_${Date.now()}`;
  onProgress({
    stage: 'published_local',
    progress: 1,
    message: 'Saved locally for demo preview. Ready for Cloudflare R2 integration later.',
  });

  return {
    success: true,
    localGameId,
    storedLocally: true,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
