'use server'

import {
  validateCollectionBatchCaptionIds,
  validateCollectionName,
} from '@/lib/caption-collections'
import type { CaptionCollection } from '@/types/caption-collection'
import { createClient } from '@/utils/supabase/server'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function requireUuid(value: string, label: string) {
  if (!UUID_PATTERN.test(value)) {
    throw new Error(`Invalid ${label}.`)
  }
}

async function authenticatedClient() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('You must be signed in to manage collections.')
  }

  return { supabase, user }
}

function friendlyCollectionError(error: { code?: string; message: string }) {
  if (error.code === '23505') {
    return new Error('You already have a collection with that name.')
  }

  if (error.code === '42P01' || error.message.includes('schema cache')) {
    return new Error(
      'Collections are not configured yet. Apply the caption collections migration first.'
    )
  }

  return new Error(error.message || 'The collection could not be updated.')
}

export async function fetchCaptionCollectionsAction(): Promise<CaptionCollection[]> {
  const { supabase, user } = await authenticatedClient()
  const { data: collectionRows, error: collectionsError } = await supabase
    .from('caption_collections')
    .select('id, name, created_datetime_utc, modified_datetime_utc')
    .eq('profile_id', user.id)
    .order('created_datetime_utc', { ascending: true })

  if (collectionsError) {
    throw friendlyCollectionError(collectionsError)
  }

  if (!collectionRows?.length) {
    return []
  }

  const collectionIds = collectionRows.map((collection) => collection.id)
  const { data: itemRows, error: itemsError } = await supabase
    .from('caption_collection_items')
    .select('collection_id, caption_id')
    .eq('profile_id', user.id)
    .in('collection_id', collectionIds)

  if (itemsError) {
    throw friendlyCollectionError(itemsError)
  }

  const captionIdsByCollection = new Map<string, string[]>()
  for (const item of itemRows ?? []) {
    const current = captionIdsByCollection.get(item.collection_id) ?? []
    current.push(item.caption_id)
    captionIdsByCollection.set(item.collection_id, current)
  }

  return collectionRows.map((collection) => ({
    id: collection.id,
    name: collection.name,
    captionIds: captionIdsByCollection.get(collection.id) ?? [],
    createdAt: collection.created_datetime_utc,
    modifiedAt: collection.modified_datetime_utc,
  }))
}

export async function createCaptionCollectionAction(
  requestedName: string
): Promise<CaptionCollection> {
  const { name, error: validationError } = validateCollectionName(requestedName)
  if (validationError) {
    throw new Error(validationError)
  }

  const { supabase, user } = await authenticatedClient()
  const { data, error } = await supabase
    .from('caption_collections')
    .insert({
      name,
      profile_id: user.id,
      created_by_user_id: user.id,
      modified_by_user_id: user.id,
    })
    .select('id, name, created_datetime_utc, modified_datetime_utc')
    .single()

  if (error) {
    throw friendlyCollectionError(error)
  }

  return {
    id: data.id,
    name: data.name,
    captionIds: [],
    createdAt: data.created_datetime_utc,
    modifiedAt: data.modified_datetime_utc,
  }
}

export async function renameCaptionCollectionAction(
  collectionId: string,
  requestedName: string
): Promise<CaptionCollection> {
  requireUuid(collectionId, 'collection')
  const { name, error: validationError } = validateCollectionName(requestedName)
  if (validationError) {
    throw new Error(validationError)
  }

  const { supabase, user } = await authenticatedClient()
  const { data, error } = await supabase
    .from('caption_collections')
    .update({
      name,
      modified_by_user_id: user.id,
      modified_datetime_utc: new Date().toISOString(),
    })
    .eq('id', collectionId)
    .eq('profile_id', user.id)
    .select('id, name, created_datetime_utc, modified_datetime_utc')
    .maybeSingle()

  if (error) {
    throw friendlyCollectionError(error)
  }
  if (!data) {
    throw new Error('Collection not found.')
  }

  const currentCollections = await fetchCaptionCollectionsAction()
  const updatedCollection = currentCollections.find((collection) => collection.id === data.id)

  return (
    updatedCollection ?? {
      id: data.id,
      name: data.name,
      captionIds: [],
      createdAt: data.created_datetime_utc,
      modifiedAt: data.modified_datetime_utc,
    }
  )
}

export async function deleteCaptionCollectionAction(collectionId: string) {
  requireUuid(collectionId, 'collection')
  const { supabase, user } = await authenticatedClient()
  const { data, error } = await supabase
    .from('caption_collections')
    .delete()
    .eq('id', collectionId)
    .eq('profile_id', user.id)
    .select('id')
    .maybeSingle()

  if (error) {
    throw friendlyCollectionError(error)
  }
  if (!data) {
    throw new Error('Collection not found.')
  }

  return { id: data.id }
}

export async function setCaptionCollectionMembershipAction(
  collectionId: string,
  captionId: string,
  shouldInclude: boolean
) {
  requireUuid(collectionId, 'collection')
  requireUuid(captionId, 'caption')
  const { supabase, user } = await authenticatedClient()

  const { data: collection, error: collectionError } = await supabase
    .from('caption_collections')
    .select('id')
    .eq('id', collectionId)
    .eq('profile_id', user.id)
    .maybeSingle()

  if (collectionError) {
    throw friendlyCollectionError(collectionError)
  }
  if (!collection) {
    throw new Error('Collection not found.')
  }

  if (!shouldInclude) {
    const { error } = await supabase
      .from('caption_collection_items')
      .delete()
      .eq('collection_id', collectionId)
      .eq('caption_id', captionId)
      .eq('profile_id', user.id)

    if (error) {
      throw friendlyCollectionError(error)
    }
    return { collectionId, captionId, included: false }
  }

  const { data: captionSave, error: saveError } = await supabase
    .from('caption_saves')
    .select('id')
    .eq('caption_id', captionId)
    .eq('profile_id', user.id)
    .maybeSingle()

  if (saveError) {
    throw friendlyCollectionError(saveError)
  }
  if (!captionSave) {
    throw new Error('Save this caption before adding it to a collection.')
  }

  const { error } = await supabase.from('caption_collection_items').upsert(
    {
      collection_id: collectionId,
      caption_save_id: captionSave.id,
      caption_id: captionId,
      profile_id: user.id,
      created_by_user_id: user.id,
    },
    {
      onConflict: 'collection_id,caption_id',
      ignoreDuplicates: true,
    }
  )

  if (error) {
    throw friendlyCollectionError(error)
  }

  return { collectionId, captionId, included: true }
}

export async function addCaptionsToCollectionAction(
  collectionId: string,
  requestedCaptionIds: string[]
) {
  requireUuid(collectionId, 'collection')
  const { captionIds, error: validationError } =
    validateCollectionBatchCaptionIds(requestedCaptionIds)

  if (validationError) {
    throw new Error(validationError)
  }
  captionIds.forEach((captionId) => requireUuid(captionId, 'caption'))

  const { supabase, user } = await authenticatedClient()
  const { data: collection, error: collectionError } = await supabase
    .from('caption_collections')
    .select('id, name')
    .eq('id', collectionId)
    .eq('profile_id', user.id)
    .maybeSingle()

  if (collectionError) {
    throw friendlyCollectionError(collectionError)
  }
  if (!collection) {
    throw new Error('Collection not found.')
  }

  const { data: captionSaves, error: savesError } = await supabase
    .from('caption_saves')
    .select('id, caption_id')
    .eq('profile_id', user.id)
    .in('caption_id', captionIds)

  if (savesError) {
    throw friendlyCollectionError(savesError)
  }

  const saveIdByCaptionId = new Map(
    (captionSaves ?? []).map((captionSave) => [captionSave.caption_id, captionSave.id])
  )
  const missingCaption = captionIds.some((captionId) => !saveIdByCaptionId.has(captionId))

  if (missingCaption) {
    throw new Error('One or more selected captions are no longer saved. Refresh and try again.')
  }

  const { error } = await supabase.from('caption_collection_items').upsert(
    captionIds.map((captionId) => ({
      collection_id: collectionId,
      caption_save_id: saveIdByCaptionId.get(captionId)!,
      caption_id: captionId,
      profile_id: user.id,
      created_by_user_id: user.id,
    })),
    {
      onConflict: 'collection_id,caption_id',
      ignoreDuplicates: true,
    }
  )

  if (error) {
    throw friendlyCollectionError(error)
  }

  return {
    collectionId,
    collectionName: collection.name,
    captionIds,
    addedCount: captionIds.length,
  }
}

export async function removeCaptionsFromCollectionAction(
  collectionId: string,
  requestedCaptionIds: string[]
) {
  requireUuid(collectionId, 'collection')
  const { captionIds, error: validationError } =
    validateCollectionBatchCaptionIds(requestedCaptionIds)

  if (validationError) {
    throw new Error(validationError)
  }
  captionIds.forEach((captionId) => requireUuid(captionId, 'caption'))

  const { supabase, user } = await authenticatedClient()
  const { data: collection, error: collectionError } = await supabase
    .from('caption_collections')
    .select('id, name')
    .eq('id', collectionId)
    .eq('profile_id', user.id)
    .maybeSingle()

  if (collectionError) {
    throw friendlyCollectionError(collectionError)
  }
  if (!collection) {
    throw new Error('Collection not found.')
  }

  const { error } = await supabase
    .from('caption_collection_items')
    .delete()
    .eq('collection_id', collectionId)
    .eq('profile_id', user.id)
    .in('caption_id', captionIds)

  if (error) {
    throw friendlyCollectionError(error)
  }

  return {
    collectionId,
    collectionName: collection.name,
    captionIds,
    removedCount: captionIds.length,
  }
}
