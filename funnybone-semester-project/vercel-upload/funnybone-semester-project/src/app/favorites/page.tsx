'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteSaveAction, fetchSavedCaptionsAction } from '@/app/actions/captions'
import {
  createCaptionCollectionAction,
  deleteCaptionCollectionAction,
  fetchCaptionCollectionsAction,
  renameCaptionCollectionAction,
  setCaptionCollectionMembershipAction,
} from '@/app/actions/collections'
import { checkAuthStatusAction } from '@/app/actions/auth/check-auth-status'
import { useToast } from '@/hooks/use-toast'
import { IconChevronDown } from '@tabler/icons-react'
import { Bookmark, Folder, FolderPlus, Inbox, Pencil, Plus, Trash2 } from 'lucide-react'
import ShareModal from '@/components/share-modal'
import { FavoritesGridSkeleton } from '@/components/ui/image-grid-skeleton'
import { CaptionModal } from '@/components/ui/caption-modal'
import { BookmarkButton } from '@/components/ui/bookmark-button'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { buildCaptionShareUrl } from '@/utils/site-url'
import { BrandImage } from '@/components/brand-image'
import { Input } from '@/components/ui/input'
import { CaptionCollectionPicker } from '@/components/favorites/caption-collection-picker'
import { getUnorganizedCaptionIds } from '@/lib/caption-collections'
import type { CaptionCollection } from '@/types/caption-collection'

const THUMBNAIL_SIZES = [320, 480, 640, 750, 828, 1080, 1200, 1920, 2048, 3840] as const
const UNORGANIZED_FILTER_ID = 'unorganized'

type SavedCaption = {
  id: string
  content: string
  image_id: string
  image_url: string
  image_description?: string | null
  image_additional_context?: string | null
  image_celebrity_recognition?: string | null
}

const parseImageUrl = (url: string) => {
  // expects: https://images.domain.com/<userId>/<imageId>.<ext>
  const m = url.match(/https?:\/\/[^\/]+\/([^\/]+)\/([^\/\?]+)\.([^\/\?\s]+)/)
  if (!m) return null
  const [, userId, imageId, extension] = m
  return { userId, imageId, extension }
}

const generateThumbnailUrls = (
  baseUrl: string,
  userId: string,
  imageId: string,
  extension: string
) => {
  const basePath = `${baseUrl}/${userId}/${imageId}`
  return {
    original: `${basePath}.${extension}`,
    srcSet: THUMBNAIL_SIZES.map((size) => `${basePath}-${size}.${extension} ${size}w`).join(', '),
    gridUrl: `${basePath}-${THUMBNAIL_SIZES.find((s) => s >= 640) || 640}.${extension}`,
  }
}

export default function SavedCaptionsPage() {
  const [savedCaptions, setSavedCaptions] = useState<SavedCaption[]>([])
  const [collections, setCollections] = useState<CaptionCollection[]>([])
  const [selectedCollectionId, setSelectedCollectionId] = useState('all')
  const [collectionDialogOpen, setCollectionDialogOpen] = useState(false)
  const [collectionDialogMode, setCollectionDialogMode] = useState<'create' | 'rename'>('create')
  const [collectionName, setCollectionName] = useState('')
  const [editingCollectionId, setEditingCollectionId] = useState<string | null>(null)
  const [collectionSeedCaptionId, setCollectionSeedCaptionId] = useState<string | null>(null)
  const [deletingCollection, setDeletingCollection] = useState<CaptionCollection | null>(null)
  const [isSavingCollection, setIsSavingCollection] = useState(false)
  const [busyCaptionId, setBusyCaptionId] = useState<string | null>(null)
  const { toast } = useToast()
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [visibleCount, setVisibleCount] = useState(8)
  const [itemsPerPage, setItemsPerPage] = useState(8)
  const [searchTerm, setSearchTerm] = useState('')
  const router = useRouter()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const normalizedSearchTerm = searchTerm.trim().toLowerCase()
  const selectedCollection = collections.find(
    (collection) => collection.id === selectedCollectionId
  )
  const isUnorganizedSelected = selectedCollectionId === UNORGANIZED_FILTER_ID
  const unorganizedCaptionIds = new Set(
    getUnorganizedCaptionIds(
      savedCaptions.map((caption) => caption.id),
      collections.map((collection) => collection.captionIds)
    )
  )
  const collectionCaptionIds = new Set(selectedCollection?.captionIds ?? [])
  const filteredCaptions = savedCaptions.filter((caption) => {
    if (isUnorganizedSelected && !unorganizedCaptionIds.has(caption.id)) {
      return false
    }
    if (selectedCollection && !collectionCaptionIds.has(caption.id)) {
      return false
    }
    if (!normalizedSearchTerm) return true
    return [
      caption.content,
      caption.image_id,
      caption.image_url,
      caption.id,
      caption.image_description,
      caption.image_additional_context,
      caption.image_celebrity_recognition,
    ]
      .filter((value): value is string => typeof value === 'string' && value.length > 0)
      .some((value) => value.toLowerCase().includes(normalizedSearchTerm))
  })

  useEffect(() => {
    let isActive = true
    const fetchCaptions = async () => {
      try {
        setIsLoading(true)
        const auth = await checkAuthStatusAction()
        if (!auth.isAuthenticated || auth.isAnonymous) {
          router.push('/login')
          return
        }
        const [captions, loadedCollections] = await Promise.all([
          fetchSavedCaptionsAction(),
          fetchCaptionCollectionsAction(),
        ])
        if (isActive) {
          setSavedCaptions(captions)
          setCollections(loadedCollections)
        }
      } catch (error) {
        console.error('Error fetching saved captions:', error)
        const auth = await checkAuthStatusAction()
        if (!auth.isAuthenticated || auth.isAnonymous) {
          router.push('/login')
          return
        }
        toast({
          title: 'Error',
          description: 'Failed to load your favorite captions.',
        })
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    fetchCaptions()
    return () => {
      isActive = false
    }
  }, [toast, router])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedIndex !== null) {
        setSelectedIndex(null)
      }
    }

    const handleArrowKeys = (event: KeyboardEvent) => {
      if (selectedIndex === null) return

      if (event.key === 'ArrowLeft') {
        setSelectedIndex((prev) => {
          if (prev === null) return null
          return prev === 0 ? filteredCaptions.length - 1 : prev - 1
        })
      } else if (event.key === 'ArrowRight') {
        setSelectedIndex((prev) => {
          if (prev === null) return null
          return prev === filteredCaptions.length - 1 ? 0 : prev + 1
        })
      }
    }

    document.addEventListener('keydown', handleEscape)
    document.addEventListener('keydown', handleArrowKeys)
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.removeEventListener('keydown', handleArrowKeys)
    }
  }, [selectedIndex, filteredCaptions.length])

  const handleSlideSave = async (captionId: string) => {
    try {
      await deleteSaveAction(captionId)
      setSavedCaptions((prev) => prev.filter((caption) => caption.id !== captionId))
      setCollections((prev) =>
        prev.map((collection) => ({
          ...collection,
          captionIds: collection.captionIds.filter((id) => id !== captionId),
        }))
      )
      setSelectedIndex(null)
    } catch (error) {
      console.error('Error unsaving caption:', error)
      toast({
        title: 'Error',
        description: 'Failed to unsave the caption.',
      })
    }
  }

  const handleImageClick = (index: number) => {
    setSelectedIndex(index)
  }

  const handleCloseCarousel = () => {
    setSelectedIndex(null)
  }

  const loadMore = () => {
    setVisibleCount((prev) => prev + itemsPerPage)
  }

  const handleItemsPerPageChange = (value: string) => {
    const newValue = parseInt(value)
    setItemsPerPage(newValue)
    setVisibleCount(newValue)
  }

  const visibleCaptions = filteredCaptions.slice(0, visibleCount)
  const hasMore = visibleCount < filteredCaptions.length
  const displayCount = filteredCaptions.length

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    setVisibleCount(itemsPerPage)
    setSelectedIndex(null)
  }

  const selectCollection = (collectionId: string) => {
    setSelectedCollectionId(collectionId)
    setVisibleCount(itemsPerPage)
    setSelectedIndex(null)
  }

  const openCreateCollectionDialog = (captionId?: string) => {
    setCollectionDialogMode('create')
    setEditingCollectionId(null)
    setCollectionSeedCaptionId(captionId ?? null)
    setCollectionName('')
    setCollectionDialogOpen(true)
  }

  const openRenameCollectionDialog = (collection: CaptionCollection) => {
    setCollectionDialogMode('rename')
    setEditingCollectionId(collection.id)
    setCollectionSeedCaptionId(null)
    setCollectionName(collection.name)
    setCollectionDialogOpen(true)
  }

  const saveCollection = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSavingCollection(true)

    try {
      if (collectionDialogMode === 'create') {
        let created = await createCaptionCollectionAction(collectionName)
        let captionWasAdded = false

        if (collectionSeedCaptionId) {
          try {
            await setCaptionCollectionMembershipAction(created.id, collectionSeedCaptionId, true)
            created = { ...created, captionIds: [collectionSeedCaptionId] }
            captionWasAdded = true
          } catch (error) {
            console.error('Collection created but caption was not added:', error)
          }
        }

        setCollections((prev) => [...prev, created])
        if (captionWasAdded) {
          setSelectedCollectionId(created.id)
        }
        toast({
          title: 'Collection created',
          description: collectionSeedCaptionId
            ? captionWasAdded
              ? `This caption was added to ${created.name}.`
              : `${created.name} was created, but the caption could not be added. ` +
                'Try Organize again.'
            : `${created.name} is ready. Use Organize on a caption to add it.`,
        })
      } else if (editingCollectionId) {
        const updated = await renameCaptionCollectionAction(editingCollectionId, collectionName)
        setCollections((prev) =>
          prev.map((collection) => (collection.id === updated.id ? updated : collection))
        )
        toast({
          title: 'Collection renamed',
          description: `The collection is now called ${updated.name}.`,
        })
      }

      setCollectionDialogOpen(false)
      setCollectionSeedCaptionId(null)
    } catch (error) {
      toast({
        title: 'Collection not saved',
        description: error instanceof Error ? error.message : 'Please try again.',
      })
    } finally {
      setIsSavingCollection(false)
    }
  }

  const confirmDeleteCollection = async () => {
    if (!deletingCollection) return
    setIsSavingCollection(true)

    try {
      await deleteCaptionCollectionAction(deletingCollection.id)
      setCollections((prev) => prev.filter((collection) => collection.id !== deletingCollection.id))
      if (selectedCollectionId === deletingCollection.id) {
        setSelectedCollectionId('all')
      }
      toast({
        title: 'Collection deleted',
        description: 'Your captions are still saved in All favorites.',
      })
      setDeletingCollection(null)
    } catch (error) {
      toast({
        title: 'Collection not deleted',
        description: error instanceof Error ? error.message : 'Please try again.',
      })
    } finally {
      setIsSavingCollection(false)
    }
  }

  const toggleCollectionMembership = async (
    collectionId: string,
    captionId: string,
    included: boolean
  ) => {
    setBusyCaptionId(captionId)
    try {
      await setCaptionCollectionMembershipAction(collectionId, captionId, included)
      setCollections((prev) =>
        prev.map((collection) => {
          if (collection.id !== collectionId) return collection
          const captionIds = included
            ? Array.from(new Set([...collection.captionIds, captionId]))
            : collection.captionIds.filter((id) => id !== captionId)
          return { ...collection, captionIds }
        })
      )
      const target = collections.find((collection) => collection.id === collectionId)
      toast({
        title: included ? 'Added to collection' : 'Removed from collection',
        description: target?.name,
      })
    } catch (error) {
      toast({
        title: 'Collection not updated',
        description: error instanceof Error ? error.message : 'Please try again.',
      })
    } finally {
      setBusyCaptionId(null)
    }
  }

  return (
    <div className="flex-1 w-full flex flex-col gap-8 p-4 relative">
      <div className="w-full">
        <div className="w-full max-w-7xl mx-auto px-4 space-y-3">
          {/* Left Header */}
          <h1 className="text-base sm:text-2xl font-normal flex items-center gap-2 text-primary">
            Your Favorite Captions
            <span className="text-primary/75 text-base sm:text-lg">({displayCount})</span>
          </h1>
          <div className="flex items-center justify-between gap-3 text-sm">
            <Input
              value={searchTerm}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search captions"
              className="h-[40px] max-w-[220px] text-left"
              aria-label="Search favorite captions"
            />
            <div className="flex items-center gap-2 sm:gap-4">
              <span className="text-muted-foreground hidden sm:inline">Show</span>
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex h-10 items-center gap-2 bg-background/30 border border-primary/20
                             rounded-lg px-3 text-sm text-primary
                             hover:border-primary/40 transition-colors duration-200"
                >
                  {itemsPerPage}
                  <IconChevronDown className="w-4 h-4" />
                </button>
                {isDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-20 bg-background/90 border
                                  border-primary/20 rounded-lg shadow-lg overflow-hidden z-50"
                  >
                    {[4, 8, 12, 16, 20, 24].map((value) => (
                      <button
                        key={value}
                        onClick={() => {
                          handleItemsPerPageChange(value.toString())
                          setIsDropdownOpen(false)
                        }}
                        className="w-full px-3 py-2 text-sm text-primary hover:bg-primary/10
                                   transition-colors duration-200 text-left"
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <span className="text-muted-foreground text-xs sm:text-sm">per page</span>
            </div>
          </div>
        </div>
      </div>

      {!isLoading ? (
        <section
          className="mx-auto w-full max-w-7xl rounded-2xl border border-primary/15
                     bg-background/55 p-4 shadow-sm backdrop-blur"
          aria-labelledby="collections-heading"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="collections-heading" className="flex items-center gap-2 font-semibold">
                  <Folder className="h-5 w-5 text-primary" />
                  Collections
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Group favorites by topic or occasion. A caption can belong to more than one.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                className="shrink-0 gap-1.5"
                onClick={() => openCreateCollectionDialog()}
              >
                <Plus className="h-4 w-4" />
                New collection
              </Button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1" role="list">
              <button
                type="button"
                onClick={() => selectCollection('all')}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-sm
                  transition-colors ${
                    selectedCollectionId === 'all'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-primary/15 bg-background hover:border-primary/35'
                  }`}
                aria-pressed={selectedCollectionId === 'all'}
              >
                <Bookmark className="h-4 w-4" />
                All favorites
                <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-xs dark:bg-white/10">
                  {savedCaptions.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => selectCollection(UNORGANIZED_FILTER_ID)}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-sm
                  transition-colors ${
                    isUnorganizedSelected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-primary/15 bg-background hover:border-primary/35'
                  }`}
                aria-pressed={isUnorganizedSelected}
              >
                <Inbox className="h-4 w-4" />
                Unorganized
                <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-xs dark:bg-white/10">
                  {unorganizedCaptionIds.size}
                </span>
              </button>

              {collections.map((collection) => {
                const isSelected = selectedCollectionId === collection.id
                return (
                  <div
                    key={collection.id}
                    className={`flex shrink-0 items-center rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-primary/15 bg-background hover:border-primary/35'
                    }`}
                    role="listitem"
                  >
                    <button
                      type="button"
                      onClick={() => selectCollection(collection.id)}
                      className="flex items-center gap-2 py-2 pl-3 text-sm"
                      aria-pressed={isSelected}
                    >
                      <Folder className="h-4 w-4" />
                      <span className="max-w-40 truncate">{collection.name}</span>
                      <span
                        className="rounded-full bg-black/10 px-1.5 py-0.5 text-xs
                                   dark:bg-white/10"
                      >
                        {collection.captionIds.length}
                      </span>
                    </button>
                    <div className="ml-1 flex items-center border-l border-current/15 px-1">
                      <button
                        type="button"
                        className="rounded-md p-1.5 hover:bg-black/10 dark:hover:bg-white/10"
                        onClick={() => openRenameCollectionDialog(collection)}
                        aria-label={`Rename ${collection.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        className="rounded-md p-1.5 hover:bg-black/10 dark:hover:bg-white/10"
                        onClick={() => setDeletingCollection(collection)}
                        aria-label={`Delete ${collection.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {collections.length === 0 ? (
              <div
                className="flex items-center gap-2 rounded-xl border border-dashed
                           border-primary/20 px-3 py-3 text-sm text-muted-foreground"
              >
                <FolderPlus className="h-4 w-4" />
                Use Organize on any caption to create a collection and add it in one step.
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {isLoading ? (
        <div className="w-full max-w-7xl mx-auto p-4">
          <FavoritesGridSkeleton count={itemsPerPage} />
        </div>
      ) : filteredCaptions.length > 0 ? (
        <>
          <div className="w-full max-w-7xl mx-auto p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {visibleCaptions.map((caption, index) => {
                // generate our thumbnail urls
                const info = parseImageUrl(caption.image_url)
                let displayUrl = caption.image_url

                let srcSet: string | undefined
                if (info) {
                  const baseUrl = caption.image_url.split('/').slice(0, 3).join('/')
                  const t = generateThumbnailUrls(
                    baseUrl,
                    info.userId,
                    info.imageId,
                    info.extension
                  )
                  displayUrl = t.gridUrl
                  srcSet = t.srcSet
                }

                const shareUrl = buildCaptionShareUrl(caption.id)

                return (
                  <div
                    key={caption.id}
                    className="relative cursor-pointer group w-full h-full flex"
                    onClick={() => handleImageClick(index)}
                  >
                    <div
                      className="relative bg-[#1a1a1a] rounded-lg overflow-hidden shadow-lg
                                  hover:shadow-xl transition-all duration-300 flex flex-col
                                  w-full sm:max-w-[350px] sm:mx-auto h-full"
                    >
                      {/* Top Section - Branding */}
                      <div className="p-3 flex justify-between items-center flex-shrink-0">
                        {/* Left: Crackd branding */}
                        <div className="flex items-center gap-2">
                          <BrandImage variant="mark" alt="Crackd" className="w-6 h-6" />
                          <span className="text-primary text-sm font-bold">Crackd</span>
                        </div>
                      </div>

                      {/* Caption Text - Below header */}
                      <div className="px-3 pb-3 flex-shrink-0">
                        <p
                          className="line-clamp-3 text-base font-medium leading-relaxed
                                     text-white"
                        >
                          {caption.content}
                        </p>
                      </div>

                      {/* Main Image */}
                      <div className="w-full flex-1 min-h-[320px] px-3 pb-3">
                        <div className="relative w-full h-full">
                          <img
                            src={displayUrl}
                            srcSet={srcSet}
                            sizes="(max-width: 640px) 320px, (max-width: 768px) 320px, 320px"
                            alt={`Caption Image ${caption.id}`}
                            className="absolute inset-0 h-full w-full rounded object-contain
                                       sm:object-cover"
                            loading="lazy"
                          />
                        </div>
                      </div>

                      {/* Bottom Action Bar */}
                      <div className="p-3 bg-[#1a1a1a] border-t border-white/10 flex-shrink-0">
                        <div className="flex items-center justify-between">
                          <div
                            className="p-2 hover:bg-white/10 rounded transition-colors
                                        flex items-center justify-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <BookmarkButton
                              bookmarked={true}
                              onClick={() => {
                                handleSlideSave(caption.id)
                              }}
                              size={20}
                            />
                          </div>
                          <div onClick={(event) => event.stopPropagation()}>
                            <CaptionCollectionPicker
                              captionId={caption.id}
                              collections={collections}
                              busy={busyCaptionId === caption.id}
                              onToggle={toggleCollectionMembership}
                              onCreate={openCreateCollectionDialog}
                            />
                          </div>
                          <div
                            className="p-2 hover:bg-white/10 rounded transition-colors
                                        flex items-center justify-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ShareModal shareUrl={shareUrl} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            {hasMore && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={loadMore}
                  className="px-6 py-2 bg-primary/20 hover:bg-primary/30 text-primary
                             rounded-full transition-colors duration-200"
                >
                  Load More
                </button>
              </div>
            )}
          </div>

          {/* Modal */}
          {selectedIndex !== null && (
            <CaptionModal
              items={filteredCaptions.map((caption) => ({
                id: caption.id,
                content: caption.content,
                imageUrl: caption.image_url,
              }))}
              currentIndex={selectedIndex}
              onClose={handleCloseCarousel}
              onIndexChange={(index) => setSelectedIndex(index)}
              savedCaptionIds={savedCaptions.map((caption) => caption.id)}
              onSave={handleSlideSave}
              wrapNavigation
            />
          )}
        </>
      ) : (
        <div className="text-center space-y-4">
          {isUnorganizedSelected ? (
            <Inbox className="w-16 h-16 text-muted-foreground mx-auto" />
          ) : selectedCollection ? (
            <Folder className="w-16 h-16 text-muted-foreground mx-auto" />
          ) : (
            <Bookmark className="w-16 h-16 text-muted-foreground mx-auto" />
          )}
          {normalizedSearchTerm ? (
            <p className="text-xl text-muted-foreground">No captions match your search.</p>
          ) : isUnorganizedSelected && savedCaptions.length > 0 ? (
            <>
              <p className="text-xl text-muted-foreground">Everything is organized.</p>
              <p className="text-sm text-muted-foreground">
                Every favorite caption is in at least one collection.
              </p>
            </>
          ) : selectedCollection ? (
            <>
              <p className="text-xl text-muted-foreground">{selectedCollection.name} is empty.</p>
              <p className="text-sm text-muted-foreground">
                Choose All favorites, then use Organize to add captions here.
              </p>
            </>
          ) : (
            <>
              <p className="text-xl text-muted-foreground">No favorite captions yet!</p>
              <p className="text-sm text-muted-foreground">
                Start bookmarking captions to see them here
              </p>
            </>
          )}
        </div>
      )}

      <Dialog
        open={collectionDialogOpen}
        onOpenChange={(open) => {
          setCollectionDialogOpen(open)
          if (!open) setCollectionSeedCaptionId(null)
        }}
      >
        <DialogContent>
          <form onSubmit={saveCollection} className="space-y-5">
            <DialogHeader>
              <DialogTitle>
                {collectionDialogMode === 'create' ? 'Create a collection' : 'Rename collection'}
              </DialogTitle>
              <DialogDescription>
                {collectionDialogMode === 'create' && collectionSeedCaptionId
                  ? 'Name the collection. This caption will be added automatically.'
                  : 'Use a short name that will help you find these captions later.'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <label htmlFor="collection-name" className="text-sm font-medium">
                Collection name
              </label>
              <Input
                id="collection-name"
                value={collectionName}
                onChange={(event) => setCollectionName(event.target.value)}
                placeholder="e.g. School jokes"
                maxLength={60}
                autoFocus
                required
              />
              <p className="text-right text-xs text-muted-foreground">
                {collectionName.trim().length}/60
              </p>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCollectionDialogOpen(false)
                  setCollectionSeedCaptionId(null)
                }}
                disabled={isSavingCollection}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSavingCollection || !collectionName.trim()}>
                {isSavingCollection
                  ? 'Saving...'
                  : collectionDialogMode === 'create'
                    ? 'Create collection'
                    : 'Save name'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deletingCollection)}
        onOpenChange={(open) => {
          if (!open) setDeletingCollection(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {deletingCollection?.name}?</DialogTitle>
            <DialogDescription>
              This removes the collection only. Its captions will remain saved in All favorites.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingCollection(null)}
              disabled={isSavingCollection}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDeleteCollection}
              disabled={isSavingCollection}
            >
              {isSavingCollection ? 'Deleting...' : 'Delete collection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
