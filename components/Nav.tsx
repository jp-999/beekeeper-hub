'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Bee, HiveLogo, SearchIcon } from './Icons';
import Search, { type SearchStrings, type Suggestion } from './Search';

export interface NavItem { href: string; label: string }
export interface NavGroup { id: string; label: string; items: NavItem[] }

export interface NavStrings {
  brand: string;
  home: string;
  openMenu: string;
  closeMenu: string;
  newTab: string;
  batchLabel: string;
  batch: string;
  batchTitle: string;
  batchHref: string;
  search: SearchStrings;
}

const trim = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

/**
 * The top navigation: brand, Home, the dropdown groups, the War Room link (once it is
 * published), the batch pill and search. On phones the groups move into a menu.
 * A bee flies along the bar whenever you change page.
 */
export default function Nav({ groups, pageLink, hiveTool, warRoom, strings, suggestions }: {
  groups: NavGroup[];
  pageLink?: NavItem | null;
  hiveTool: { label: string; href: string } | null;
  warRoom: { label: string; href: string } | null;
  strings: NavStrings;
  suggestions: Suggestion[];
}) {
  const pathname = trim(usePathname() || '/');
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mac, setMac] = useState(false);
  const navbee = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  const isActive = (href: string) => {
    const base = trim(href.split('#')[0]);
    return base === '/' ? pathname === '/' : pathname === base || pathname.startsWith(base + '/');
  };
  const groupActive = (g: NavGroup) => g.items.some((it) => isActive(it.href));

  // Route change: close menus and send the bee along the bar.
  useEffect(() => {
    setOpenGroup(null);
    setDrawer(false);
    if (first.current) { first.current = false; return; }
    const b = navbee.current;
    if (!b || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    b.classList.remove('go');
    void b.offsetWidth;
    b.classList.add('go');
  }, [pathname]);

  useEffect(() => { setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)); }, []);
  useEffect(() => { document.documentElement.classList.toggle('lock', drawer || searchOpen); }, [drawer, searchOpen]);

  // Close dropdowns on outside click; keyboard shortcuts for search; Escape closes menus.
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t?.closest('[data-nav-group]')) setOpenGroup(null);
      const open = t?.closest?.('[data-open-search]');
      if (open) { e.preventDefault(); setSearchOpen(true); }
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setSearchOpen((o) => !o); return; }
      if (e.key === '/' && !typing && !searchOpen) { e.preventDefault(); setSearchOpen(true); return; }
      if (e.key === 'Escape' && !searchOpen) { setOpenGroup(null); setDrawer(false); }
    };
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onKey); };
  }, [searchOpen]);

  const external = (label: string, href: string, cls: string) => (
    <a className={cls} href={href} target="_blank" rel="noopener noreferrer">
      {label}<span aria-hidden="true"> ↗</span><span className="sr-only"> {strings.newTab}</span>
    </a>
  );

  return (
    <>
      <nav className="topnav" aria-label="Main navigation">
        <div className="topnav-in">
          <Link className="brand" href="/" aria-label={`${strings.brand}, ${strings.home}`}>
            <HiveLogo />
            <span>{strings.brand}</span>
          </Link>

          <div className="nav-links">
            <Link className={'nav-link' + (pathname === '/' ? ' on' : '')} href="/">{strings.home}</Link>
            {groups.map((g) => (
              <div key={g.id} className="nav-group" data-nav-group>
                <button type="button" className={'nav-link' + (groupActive(g) || openGroup === g.id ? ' on' : '')}
                  aria-haspopup="true" aria-expanded={openGroup === g.id}
                  onClick={() => setOpenGroup((cur) => (cur === g.id ? null : g.id))}>
                  {g.label}<span className="caret" aria-hidden="true">▾</span>
                </button>
                {openGroup === g.id && (
                  <div className="dropdown" role="menu">
                    {g.items.map((it) => (
                      <Link key={it.href} href={it.href} role="menuitem" className={isActive(it.href) ? 'on' : undefined}>{it.label}</Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {pageLink && <Link className={'nav-link' + (isActive(pageLink.href) ? ' on' : '')} href={pageLink.href}>{pageLink.label}</Link>}
            {hiveTool && external(hiveTool.label, hiveTool.href, 'nav-link')}
            {warRoom && external(warRoom.label, warRoom.href, 'nav-link')}
          </div>

          <div className="nav-right">
            <Link className="pill-batch" href={strings.batchHref} title={strings.batchTitle}>
              <span aria-hidden="true">🗂️</span>
              <span className="pill-k">{strings.batchLabel}:</span>
              <b>{strings.batch}</b>
            </Link>
            <button type="button" className="pill-search" onClick={() => setSearchOpen(true)} aria-label={strings.search.label}>
              <SearchIcon size={15} /><span>{strings.search.button}</span><kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>
          </div>

          <button type="button" className="nav-burger" aria-label={drawer ? strings.closeMenu : strings.openMenu}
            aria-expanded={drawer} aria-controls="mobile-nav" onClick={() => setDrawer((d) => !d)}>
            {drawer ? '✕' : '☰'}
          </button>
        </div>
        <span className="navbee" ref={navbee} aria-hidden="true"><Bee id="navbee-clip" /></span>
      </nav>

      {drawer && (
        <div id="mobile-nav" className="mnav" role="dialog" aria-modal="true" aria-label={strings.openMenu}>
          <Link className={'mnav-link' + (pathname === '/' ? ' on' : '')} href="/">{strings.home}</Link>
          {groups.map((g) => (
            <div key={g.id} className="mnav-group">
              <p className="mnav-h">{g.label}</p>
              {g.items.map((it) => (
                <Link key={it.href} href={it.href} className={'mnav-link sub' + (isActive(it.href) ? ' on' : '')}>{it.label}</Link>
              ))}
            </div>
          ))}
          {pageLink && <div className="mnav-group"><Link href={pageLink.href} className={'mnav-link' + (isActive(pageLink.href) ? ' on' : '')}>{pageLink.label}</Link></div>}
          {hiveTool && <div className="mnav-group">{external(hiveTool.label, hiveTool.href, 'mnav-link')}</div>}
          {warRoom && <div className="mnav-group">{external(warRoom.label, warRoom.href, 'mnav-link')}</div>}
          <div className="mnav-foot">
            <Link className="pill-batch" href={strings.batchHref} title={strings.batchTitle}>
              <span aria-hidden="true">🗂️</span><span className="pill-k">{strings.batchLabel}:</span><b>{strings.batch}</b>
            </Link>
          </div>
        </div>
      )}

      <Search open={searchOpen} onClose={() => setSearchOpen(false)} strings={strings.search} suggestions={suggestions} />
    </>
  );
}
