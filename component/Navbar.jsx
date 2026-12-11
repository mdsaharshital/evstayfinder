"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { allCities } from "src/lib/directory";
import { FiZap, FiBatteryCharging, FiChevronDown, FiMenu, FiX } from "react-icons/fi";

export default function Navbar() {
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState(0);
  const buttonRefs = useRef({});

  const sortedCities = [...allCities].sort((a, b) =>
    a.title.localeCompare(b.title)
  );

  const cityMenuItems = [
    {
      title: "Tesla & NACS Hotels",
      slugPrefix: "tesla-charger-hotels-in",
      icon: <FiZap className="w-4 h-4 text-emerald-600" />,
      cities: sortedCities,
    },
    {
      title: "All EV Charger Hotels",
      slugPrefix: "hotels-with-ev-charging-in",
      icon: <FiBatteryCharging className="w-4 h-4 text-emerald-600" />,
      cities: sortedCities,
    },
  ];

  const currentMenu = cityMenuItems.find((m) => m.title === hoveredMenu);

  const handleMouseEnter = (title) => {
    setHoveredMenu(title);
    const button = buttonRefs.current[title];
    if (button) {
      const rect = button.getBoundingClientRect();
      setDropdownPosition(rect.left + rect.width / 2);
    }
  };

  return (
    <nav
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs"
      onMouseLeave={() => setHoveredMenu(null)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between relative">
        <Link href="/" className="flex items-center space-x-2.5 group">
          <Image
            src="/images/evstayfinder.png"
            alt="EVStayFinder Logo"
            width={34}
            height={34}
            className="rounded-lg"
          />
          <span className="font-bold text-xl tracking-tight text-slate-900 select-none">
            EVStay<span className="text-emerald-600">Finder</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center space-x-7 relative">
          {cityMenuItems.map((item) => (
            <button
              key={item.title}
              ref={(el) => (buttonRefs.current[item.title] = el)}
              onMouseEnter={() => handleMouseEnter(item.title)}
              onClick={() =>
                setHoveredMenu(hoveredMenu === item.title ? null : item.title)
              }
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              {item.icon}
              {item.title}
              <FiChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          ))}
          <Link
            href="/corridors"
            className="text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
          >
            EV Corridors
          </Link>
          <Link
            href="/charge-calculator"
            className="text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
          >
            Charge Calc
          </Link>
          <Link
            href="/all-cities"
            className="text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
          >
            All {allCities.length} Cities
          </Link>
          <Link
            href="/blog"
            className="text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
          >
            EV Guides
          </Link>
          <Link
            href="/about"
            className="text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
          >
            About
          </Link>
        </div>

        <div className="md:hidden">
          <MobileMenu cityMenuItems={cityMenuItems} cityCount={allCities.length} />
        </div>
      </div>

      {currentMenu && (
        <div
          className="hidden md:block absolute z-40"
          style={{
            left: dropdownPosition,
            transform: "translateX(-50%)",
          }}
        >
          <div className="mt-1 w-[min(740px,92vw)] bg-white rounded-2xl border border-slate-200 shadow-xl animate-fade-in">
            <div className="px-4 pt-3 pb-1 flex items-center justify-between border-b border-slate-100">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {currentMenu.title} ({currentMenu.cities.length} U.S. Cities)
              </span>
              <Link
                href="/all-cities"
                onClick={() => setHoveredMenu(null)}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                View Directory →
              </Link>
            </div>
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 p-3 max-h-[320px] overflow-y-auto">
              {currentMenu.cities.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/${currentMenu.slugPrefix}-${city.slug}`}
                    className="block px-3 py-1.5 text-sm rounded-lg text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition"
                    onClick={() => setHoveredMenu(null)}
                  >
                    {city.title}, {city.state}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </nav>
  );
}

function MobileMenu({ cityMenuItems, cityCount }) {
  const [isOpen, setIsOpen] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState(null);

  const toggleSubMenu = (title) => {
    setOpenSubMenu(openSubMenu === title ? null : title);
  };

  return (
    <>
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          setOpenSubMenu(null);
        }}
        className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none"
        aria-label="Toggle menu"
      >
        {isOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
      </button>

      {isOpen && (
        <div className="absolute top-full inset-x-0 bg-white shadow-xl border-t border-slate-200 z-40 max-h-[80vh] overflow-y-auto">
          <div className="flex flex-col p-4 space-y-3">
            {cityMenuItems.map(({ title, slugPrefix, cities }) => (
              <div key={title} className="border-b border-slate-100 pb-2">
                <button
                  onClick={() => toggleSubMenu(title)}
                  className="w-full flex justify-between items-center py-1 font-semibold text-slate-800 hover:text-emerald-700"
                >
                  <span>{title}</span>
                  <FiChevronDown
                    className={`w-4 h-4 transform transition-transform ${
                      openSubMenu === title ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {openSubMenu === title && (
                  <ul className="mt-2 grid grid-cols-2 gap-1.5 pl-2">
                    {cities.map((city) => (
                      <li key={city.slug}>
                        <Link
                          href={`/${slugPrefix}-${city.slug}`}
                          className="block py-1 text-sm text-slate-600 hover:text-emerald-700"
                          onClick={() => {
                            setIsOpen(false);
                            setOpenSubMenu(null);
                          }}
                        >
                          {city.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            <Link
              href="/corridors"
              className="block font-semibold text-slate-800 hover:text-emerald-700"
              onClick={() => setIsOpen(false)}
            >
              EV Corridors
            </Link>
            <Link
              href="/charge-calculator"
              className="block font-semibold text-slate-800 hover:text-emerald-700"
              onClick={() => setIsOpen(false)}
            >
              Charge Calculator
            </Link>
            <Link
              href="/all-cities"
              className="block font-semibold text-slate-800 hover:text-emerald-700"
              onClick={() => setIsOpen(false)}
            >
              All {cityCount} Cities
            </Link>
            <Link
              href="/blog"
              className="block font-semibold text-slate-800 hover:text-emerald-700"
              onClick={() => setIsOpen(false)}
            >
              EV Guides
            </Link>
            <Link
              href="/about"
              className="block font-semibold text-slate-800 hover:text-emerald-700"
              onClick={() => setIsOpen(false)}
            >
              About
            </Link>
            <Link
              href="/contact"
              className="block font-semibold text-slate-800 hover:text-emerald-700"
              onClick={() => setIsOpen(false)}
            >
              Contact
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
