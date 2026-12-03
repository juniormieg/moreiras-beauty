"use client";

import { useBooking } from "@/components/booking-context";
import { Button } from "@/components/ui/button";

interface ServiceBookButtonProps {
  slug: string;
  serviceTitle: string;
}

export function ServiceBookButton({
  slug,
  serviceTitle,
}: ServiceBookButtonProps) {
  const { requestService } = useBooking();

  function handleClick() {
    requestService(slug);

    const section = document.getElementById("agendamento");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    section?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <div className="mt-auto pt-5">
      <Button
        type="button"
        variant="outline"
        onClick={handleClick}
        aria-label={`Agendar ${serviceTitle}`}
        className="w-full sm:w-auto"
      >
        Agendar
      </Button>
    </div>
  );
}
