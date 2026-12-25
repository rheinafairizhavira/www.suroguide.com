import React from 'react';
import { Mail, MapPin, Phone, Smartphone } from 'lucide-react';
import type { SGPageId } from '../../data/figmaData';
import { SGLogo } from './SGLogo';

interface SGFooterProps {
  onNavigate: (page: SGPageId) => void;
  onSelectDestinationName: (name: string) => void;
  onOpenMobile: () => void;
  onOpenInfoToast: (title: string) => void;
}

export const SGFooter: React.FC<SGFooterProps> = ({
  onNavigate,
  onSelectDestinationName,
  onOpenMobile,
  onOpenInfoToast,
}) => {
  const topDestinations = [
    'Kota Lama Surabaya',
    'Kebun Binatang Surabaya',
    'Monumen Kapal Selam',
    'Alun-alun Surabaya',
    'Jalan Tunjungan',
  ];

  return (
    <footer
      className="w-full text-white pt-12 pb-8"
      style={{ backgroundColor: '#196C15' }}
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Brand column */}
        <div className="space-y-3">
          <SGLogo onClick={() => onNavigate('home')} />
          <p className="text-[12.5px] text-white/85 leading-relaxed max-w-[220px]">
            Jelajahi Surabaya dengan mudah melalui SuroGuide
          </p>
          <button
            type="button"
            onClick={onOpenMobile}
            className="inline-flex items-center gap-2 mt-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-[12px] font-semibold transition-colors"
          >
            <Smartphone className="w-3.5 h-3.5" />
            Buka Versi Mobile App
          </button>
          <div className="flex items-center gap-2.5 pt-2">
            {['FB', 'IG', 'YT', 'X'].map((social) => (
              <button
                key={social}
                type="button"
                onClick={() => onOpenInfoToast(`Membuka kanal ${social} SuroGuide`)}
                aria-label={social}
                className="w-8 h-8 rounded-full bg-white text-[#196C15] font-display text-[10px] font-extrabold flex items-center justify-center hover:scale-105 transition-transform"
              >
                {social}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-display text-[15px] font-bold mb-3">Quick Links</h3>
          <ul className="space-y-2 text-[13px] text-white/85">
            <li>
              <button type="button" onClick={() => onNavigate('home')} className="hover:text-white">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('travel')} className="hover:text-white">
                Destinations
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('itinerary')} className="hover:text-white">
                Smart Itinerary
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('budget')} className="hover:text-white">
                Smart Budget
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('ar-outfit')} className="hover:text-white">
                AR Outfit
              </button>
            </li>
          </ul>
        </div>

        {/* Top Destination */}
        <div>
          <h3 className="font-display text-[15px] font-bold mb-3">Top Destination</h3>
          <ul className="space-y-2 text-[13px] text-white/85">
            {topDestinations.map((dest) => (
              <li key={dest}>
                <button
                  type="button"
                  onClick={() => onSelectDestinationName(dest)}
                  className="hover:text-white text-left"
                >
                  {dest}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h3 className="font-display text-[15px] font-bold mb-3">Support</h3>
          <ul className="space-y-2 text-[13px] text-white/85">
            {['FAQs', 'Booking Guide', 'Terms & Conditions', 'Privacy Policy'].map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => onOpenInfoToast(`Membuka panduan ${item}`)}
                  className="hover:text-white"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Us */}
        <div>
          <h3 className="font-display text-[15px] font-bold mb-3">Contact US</h3>
          <ul className="space-y-2.5 text-[12.5px] text-white/90">
            <li className="flex items-start gap-2">
              <Phone className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="tabular-nums">+62 819 988 723 61</span>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="break-all">suroguidetravel@gmail.com</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Jalan Ketintang, Kec Jambangan, Surabaya, Indonesia</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-5 md:px-8 mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-white/75">
        <span>© 2026 SuroGuide Surabaya · All rights reserved.</span>
        <span>Desktop Web & Mobile PWA</span>
      </div>
    </footer>
  );
};
