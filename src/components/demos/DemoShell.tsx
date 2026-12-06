"use client";

import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import s from "./demo.module.css";

export interface NavItem<T extends string> {
  id: T;
  label: string;
  icon: IconName;
  badge?: number;
}

interface Props<T extends string> {
  name: string;
  domain: string;
  accent: string;
  accentSoft: string;
  workspace: string;
  user: { initials: string; name: string; role: string };
  nav: NavItem<T>[];
  active: T;
  onNavigate: (id: T) => void;
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
}

/**
 * Shared application chrome for all product concept previews: window bar,
 * sidebar navigation, breadcrumb and page header. Each product supplies its
 * own navigation items, accent colour and views.
 */
export function DemoShell<T extends string>(props: Props<T>) {
  const { name, domain, accent, accentSoft, workspace, user, nav, active, onNavigate, title, subtitle, actions, children } =
    props;
  const activeLabel = nav.find((n) => n.id === active)?.label ?? "";
  const style = { "--demo-accent": accent, "--demo-accent-soft": accentSoft } as CSSProperties;

  return (
    <figure className={s.window} style={style} aria-label={`${name} interactive concept preview with illustrative sample data`}>
      <div className={s.bar}>
        <span className={s.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.domain}>{domain}</span>
        <span className={s.sampleTag}>Sample data</span>
      </div>

      <div className={s.shell}>
        <nav className={s.sidebar} aria-label={`${name} preview sections`}>
          <div className={s.brand}>
            <span className={s.brandMark} aria-hidden="true">
              {name.charAt(0)}
            </span>
            <span>{name.toLowerCase()}</span>
          </div>
          <p className={s.workspace}>{workspace}</p>
          <p className={s.navLabel}>Workspace</p>
          <ul className={s.navList}>
            {nav.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={s.navItem}
                  aria-current={item.id === active ? "page" : undefined}
                  onClick={() => onNavigate(item.id)}
                >
                  <Icon name={item.icon} size={17} />
                  <span>{item.label}</span>
                  {item.badge ? <em aria-label={`${item.badge} open`}>{item.badge}</em> : null}
                </button>
              </li>
            ))}
          </ul>
          <div className={s.user}>
            <span className={s.avatar} aria-hidden="true">
              {user.initials}
            </span>
            <span>
              <b>{user.name}</b>
              <small>{user.role}</small>
            </span>
          </div>
        </nav>

        <div className={s.main}>
          <div className={s.topline}>
            <span>
              {workspace} / <b>{activeLabel}</b>
            </span>
            <span className={s.topIcons} aria-hidden="true">
              <Icon name="search" size={16} />
              <Icon name="bell" size={16} />
              <span className={s.avatarSm}>{user.initials}</span>
            </span>
          </div>
          <div className={s.pageHead}>
            <div>
              <p className={s.pageTitle}>{title}</p>
              <p className={s.pageSub}>{subtitle}</p>
            </div>
            {actions ? <div className={s.pageActions}>{actions}</div> : null}
          </div>
          {/* key forces a subtle enter animation on every view change */}
          <div key={active} className={s.view}>
            {children}
          </div>
        </div>
      </div>
    </figure>
  );
}
