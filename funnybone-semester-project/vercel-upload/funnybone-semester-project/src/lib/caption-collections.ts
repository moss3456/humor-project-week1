export const COLLECTION_NAME_MAX_LENGTH = 60
export const COLLECTION_BATCH_MAX_SIZE = 50

export function validateCollectionBatchCaptionIds(values: readonly string[]) {
  const captionIds = Array.from(new Set(values))

  if (captionIds.length === 0) {
    return { captionIds, error: 'Select at least one caption.' }
  }

  if (captionIds.length > COLLECTION_BATCH_MAX_SIZE) {
    return {
      captionIds,
      error: `Select ${COLLECTION_BATCH_MAX_SIZE} captions or fewer at a time.`,
    }
  }

  return { captionIds, error: null }
}

export function getUnorganizedCaptionIds(
  savedCaptionIds: readonly string[],
  collectionCaptionIdGroups: readonly (readonly string[])[]
) {
  const organizedCaptionIds = new Set(collectionCaptionIdGroups.flat())

  return savedCaptionIds.filter((captionId) => !organizedCaptionIds.has(captionId))
}

export function normalizeCollectionName(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

export function validateCollectionName(value: string) {
  const name = normalizeCollectionName(value)

  if (!name) {
    return { name, error: 'Enter a collection name.' }
  }

  if (name.length > COLLECTION_NAME_MAX_LENGTH) {
    return {
      name,
      error: `Collection names must be ${COLLECTION_NAME_MAX_LENGTH} characters or fewer.`,
    }
  }

  return { name, error: null }
}
