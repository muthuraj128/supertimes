"use client";

import React from "react";
import Link from "next/link";
import { Clock, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { SuperTimesLogo } from "@/components/SuperTimesLogo";
import { useStore } from "@/context/StoreContext";
import { sanitizeWhatsAppNumber } from "@/lib/whatsapp";

export function Footer() {
  const { settings } = useStore();
  const cleanWa = sanitizeWhatsAppNumber(settings.whatsapp_number);

  return (
    <>
      <footer className="bg-[#0B1117] text-slate-300 mt-16 border-t border-slate-800">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="mb-4">
              <SuperTimesLogo
                size={46}
                shopName={settings.shop_name}
                dark={true}
              />
            </div>
            <p className="text-base text-slate-400 leading-relaxed">
              {settings.tagline}. Browse our live store inventory and confirm your watch order directly via WhatsApp.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Official Brands
            </h4>
            <ul className="space-y-3 text-base">
              <li>
                <Link
                  href="/catalogue?brand=Titan"
                  className="hover:text-[#5CE1E6] transition-colors"
                >
                  Titan Watches
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogue?brand=Sonata"
                  className="hover:text-[#5CE1E6] transition-colors"
                >
                  Sonata Watches
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogue?brand=Fastrack"
                  className="hover:text-[#5CE1E6] transition-colors"
                >
                  Fastrack Watches
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogue"
                  className="hover:text-[#5CE1E6] transition-colors"
                >
                  Explore All Watches
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Visit &amp; Store Hours
            </h4>
            <ul className="space-y-3 text-base text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-[#5CE1E6] shrink-0 mt-1" />
                <span>{settings.store_address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-5 h-5 text-[#5CE1E6] shrink-0 mt-1" />
                <span>{settings.store_hours}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Direct WhatsApp Desk
            </h4>
            <p className="text-base text-slate-400 mb-4">
              Have a model in mind? Message us directly for same-day stock confirmation and store pickup or delivery.
            </p>
            <a
              href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                "Hello SuperTimes! I have a watch inquiry."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#00A8C6] hover:bg-[#0284A8] text-white font-bold text-sm px-6 py-3 rounded-full transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order on WhatsApp
            </a>
          </div>
        </div>

        <div className="border-t border-slate-800/90">
          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
            <p>
              © {new Date().getFullYear()} {settings.shop_name}. Authorized Retailer for Titan, Sonata &amp; Fastrack.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#5CE1E6]" />
              Store Admin Panel
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Concierge Pill */}
      <a
        href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
          "Hello SuperTimes! I'd like to inquire about a watch."
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2 bg-[#00A8C6] hover:bg-[#0284A8] text-white font-brand text-sm font-bold tracking-wider uppercase px-6 py-3.5 rounded-full shadow-lg hover:shadow-xl transition-all"
      >
        <MessageCircle className="w-4 h-4" />
        WHATSAPP
      </a>
    </>
  );
}
