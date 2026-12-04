"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { cn } from "cn";

import {
  buildWhatsAppChatUrl,
  defaultWhatsAppMessage,
} from "@/lib/whatsapp";

export function WhatsAppButton() {
  const [hidden, setHidden] = useState(false);
  const isIntersecting = useRef(false);
  const url = buildWhatsAppChatUrl(defaultWhatsAppMessage);

  useEffect(() => {
    const section = document.getElementById("agendamento");

    if (!section) {
      return;
    }

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const update = () => {
      setHidden(mobileQuery.matches && isIntersecting.current);
    };

    const observer = new IntersectionObserver((entries) => {
      isIntersecting.current = entries[0]?.isIntersecting ?? false;
      update();
    });

    observer.observe(section);
    mobileQuery.addEventListener("change", update);

    return () => {
      observer.disconnect();
      mobileQuery.removeEventListener("change", update);
    };
  }, []);

  if (!url) {
    return null;
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Agendar pelo WhatsApp"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={cn(
        "whatsapp-pulse fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 inline-flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-[color,background-color,opacity,transform,translate,scale] duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 motion-reduce:active:scale-100",
        hidden && "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <MessageCircle className="size-6" aria-hidden="true" />
    </a>
  );
}
