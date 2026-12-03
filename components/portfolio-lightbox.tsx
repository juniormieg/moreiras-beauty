"use client";

import Image from "next/image";
import { useRef, type KeyboardEvent, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  portfolioCategories,
  type PortfolioItem,
} from "@/lib/portfolio";

interface PortfolioLightboxProps {
  items: PortfolioItem[];
  index: number | null;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  onRestoreFocus: () => void;
}

function getCategoryLabel(category: PortfolioItem["category"]): string {
  return (
    portfolioCategories.find((option) => option.value === category)?.label ??
    category
  );
}

const SWIPE_THRESHOLD = 48;

export function PortfolioLightbox({
  items,
  index,
  onClose,
  onIndexChange,
  onRestoreFocus,
}: PortfolioLightboxProps) {
  const touchStartX = useRef<number | null>(null);
  const item = index === null ? undefined : items[index];
  const position = index === null ? 0 : index + 1;

  function goTo(offset: number) {
    if (index === null || items.length === 0) {
      return;
    }

    onIndexChange((index + offset + items.length) % items.length);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(-1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(1);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const startX = touchStartX.current;
    touchStartX.current = null;

    if (startX === null) {
      return;
    }

    const endX = event.changedTouches[0]?.clientX;

    if (endX === undefined) {
      return;
    }

    const delta = endX - startX;

    if (Math.abs(delta) >= SWIPE_THRESHOLD) {
      goTo(delta > 0 ? -1 : 1);
    }
  }

  return (
    <Dialog
      open={item !== undefined}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        onKeyDown={handleKeyDown}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onRestoreFocus();
        }}
        className="fixed inset-0 top-0 left-0 flex h-[100dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overscroll-contain rounded-none bg-foreground p-0 text-background ring-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(88dvh,46rem)] sm:w-[min(92vw,56rem)] sm:max-w-none sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:ring-1 sm:ring-background/10"
      >
        <DialogTitle className="sr-only">Galeria de trabalhos</DialogTitle>
        <DialogDescription className="sr-only">
          Use as setas do teclado, os botões ou deslize para trocar de foto.
          Pressione Esc para fechar.
        </DialogDescription>

        {item ? (
          <>
            <div className="flex items-center justify-between gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 sm:px-6">
              <div className="min-w-0">
                <p className="truncate font-heading text-lg leading-tight">
                  {getCategoryLabel(item.category)}
                </p>
                <p
                  aria-live="polite"
                  className="text-sm text-background/70 tabular-nums"
                >
                  {position} de {items.length}
                </p>
              </div>

              <DialogClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-lg"
                  aria-label="Fechar galeria"
                  className="size-11 text-background hover:bg-background/10 hover:text-background focus-visible:ring-background/60"
                >
                  <X className="size-5" aria-hidden="true" />
                </Button>
              </DialogClose>
            </div>

            <div
              className="relative min-h-0 flex-1 touch-pan-y select-none"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(min-width: 640px) 90vw, 100vw"
                draggable={false}
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
              <Button
                type="button"
                variant="ghost"
                onClick={() => goTo(-1)}
                disabled={items.length < 2}
                aria-label="Foto anterior"
                className="h-11 gap-2 px-4 text-background hover:bg-background/10 hover:text-background focus-visible:ring-background/60"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
                Anterior
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => goTo(1)}
                disabled={items.length < 2}
                aria-label="Próxima foto"
                className="h-11 gap-2 px-4 text-background hover:bg-background/10 hover:text-background focus-visible:ring-background/60"
              >
                Próxima
                <ChevronRight className="size-5" aria-hidden="true" />
              </Button>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
