import { Link } from 'react-router-dom';
import { PhoneCall } from 'lucide-react';

const links = {
  Product: ['Features', 'Pricing', 'Security', 'Integrations', 'API Docs'],
  Company: ['About', 'Careers', 'Blog', 'Contact', 'Partners'],
  Legal: ['Privacy Policy', 'Terms of Service', 'Data Residency', 'Cookie Policy'],
  Support: ['Help Centre', 'Status Page', 'Community', 'Release Notes'],
};

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 no-underline mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <PhoneCall className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">CallVault</span>
            </Link>
            <p className="text-sm leading-relaxed">
              Secure call analytics platform built for Australian organisations.
              All data hosted in Australian data centres.
            </p>
          </div>

          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-sm font-semibold text-white mb-4">{category}</h4>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors no-underline">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm">&copy; 2024 CallVault Pty Ltd. All rights reserved. ABN 12 345 678 901</p>
          <p className="text-sm">Made with care in Sydney, Australia</p>
        </div>
      </div>
    </footer>
  );
}
