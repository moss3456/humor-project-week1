'use client'

import type { CaptionCollection } from '@/types/caption-collection'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { FolderPlus, Loader2, Plus } from 'lucide-react'

export function CaptionCollectionPicker({
  captionId,
  collections,
  busy,
  onToggle,
  onCreate,
}: {
  captionId: string
  collections: CaptionCollection[]
  busy: boolean
  onToggle: (collectionId: string, captionId: string, included: boolean) => void
  onCreate: (captionId: string) => void
}) {
  const assignedCount = collections.filter((collection) =>
    collection.captionIds.includes(captionId)
  ).length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={busy}
          className="h-9 gap-1.5 px-2 text-white hover:bg-white/10 hover:text-white"
          aria-label="Organize caption into collections"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FolderPlus className="h-4 w-4" />}
          <span className="text-xs">Organize</span>
          {assignedCount > 0 ? (
            <span
              className="rounded-full bg-primary px-1.5 py-0.5 text-[10px]
                         text-primary-foreground"
            >
              {assignedCount}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-56">
        <DropdownMenuLabel>Add to collections</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {collections.length === 0 ? (
          <p className="px-2 py-3 text-xs text-muted-foreground">
            No collections yet. Create one for this caption.
          </p>
        ) : (
          collections.map((collection) => {
            const included = collection.captionIds.includes(captionId)
            return (
              <DropdownMenuCheckboxItem
                key={collection.id}
                checked={included}
                onSelect={(event) => event.preventDefault()}
                onCheckedChange={(checked) => onToggle(collection.id, captionId, checked === true)}
              >
                <span className="truncate">{collection.name}</span>
              </DropdownMenuCheckboxItem>
            )
          })
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => onCreate(captionId)} className="gap-2">
          <Plus className="h-4 w-4" />
          Create new collection
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
