"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface BookingRequest {
  slug: string;
  /** Unique id per click, so the same service can be requested again. */
  id: number;
}

interface BookingContextValue {
  pendingRequest: BookingRequest | null;
  requestService: (slug: string) => void;
  consumeService: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [pendingRequest, setPendingRequest] = useState<BookingRequest | null>(
    null,
  );
  const requestId = useRef(0);

  const requestService = useCallback((slug: string) => {
    requestId.current += 1;
    setPendingRequest({ slug, id: requestId.current });
  }, []);

  const consumeService = useCallback(() => {
    setPendingRequest(null);
  }, []);

  const value = useMemo(
    () => ({ pendingRequest, requestService, consumeService }),
    [pendingRequest, requestService, consumeService],
  );

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBooking(): BookingContextValue {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error("useBooking must be used within a BookingProvider.");
  }

  return context;
}
