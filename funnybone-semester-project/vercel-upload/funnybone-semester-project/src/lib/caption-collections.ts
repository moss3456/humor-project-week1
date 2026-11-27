export const COLLECTION_NAME_MAX_LENGTH = 60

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
