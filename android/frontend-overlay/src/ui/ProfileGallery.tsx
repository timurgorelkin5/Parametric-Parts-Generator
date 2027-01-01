import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  Check,
  Grid2X2,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import "./profile-gallery.css";
import { mobile } from "../mobile";

export type ProfileGalleryProps = {
  open: boolean;
  current: number;
  onSelect: (kind: number) => void;
  onClose: () => void;
  profiles: readonly string[];
  profileEN: readonly string[];
  descriptions: readonly string[];
  catalog: readonly {
    kind: number;
    name: string;
    source: string;
    note?: string;
  }[];
  renderIcon: (kind: number) => ReactNode;
};

// IDs refer to the generator's profile kinds, not to the catalog row positions.
const families = [
  { name: "Втулки и посадки", ids: [0, 1, 2, 8, 11, 14, 17, 18, 24] },
  {
    name: "Трубы и шланги",
    ids: [3, 4, 5, 12, 13, 19, 21, 22, 23, 26, 31, 32, 33],
  },
  { name: "Резьбовые детали", ids: [6, 7, 16, 20, 27, 28, 29, 30] },
  {
    name: "Крепление и монтаж",
    ids: [9, 10, 15, 34, 35, 37, 38, 39, 41, 43, 44, 49],
  },
  { name: "Рукоятки и опоры", ids: [36, 40, 42, 45, 48] },
  { name: "Передача движения", ids: [25, 46, 47] },
  { name: "Шестерни и рейки", ids: [50, 51, 52, 53, 54, 55] },
  { name: "Винты и болты", ids: [56, 57, 58] },
];
const OTHER = "Другие профили";
function normalized(value: string) {
  return value
    .toLocaleLowerCase("ru")
    .replace(/ё/g, "е")
    .replace(/[‐‑‒–—−]/g, "-")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
function word(n: number) {
  return n % 100 >= 11 && n % 100 <= 14
    ? "профилей"
    : n % 10 === 1
      ? "профиль"
      : [2, 3, 4].includes(n % 10)
        ? "профиля"
        : "профилей";
}

export function ProfileGallery(props: ProfileGalleryProps) {
  return props.open ? <OpenGallery {...props} /> : null;
}

function OpenGallery({
  current,
  onSelect,
  onClose,
  profiles,
  profileEN,
  descriptions,
  catalog,
  renderIcon,
}: ProfileGalleryProps) {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const title = useId();

  const items = useMemo(() => {
    const grouped = new Map<number, (typeof catalog)[number][]>();
    for (const preset of catalog) {
      const list = grouped.get(preset.kind) || [];
      list.push(preset);
      grouped.set(preset.kind, list);
    }
    return profiles.map((name, id) => {
      const presets = grouped.get(id) || [];
      const group = families.find((f) => f.ids.includes(id))?.name || OTHER;
      const en = profileEN[id] || "";
      const about = descriptions[id] || "";
      const sources = [
        ...new Set(presets.map((p) => p.source).filter(Boolean)),
      ];
      const haystack = normalized(
        [
          name,
          en,
          about,
          group,
          ...presets.map((p) => [p.source, p.name, p.note].join(" ")),
        ].join(" "),
      );
      return { id, name, en, about, group, sources, haystack };
    });
  }, [profiles, profileEN, descriptions, catalog]);
  const chips = useMemo(
    () =>
      [...families.map((f) => f.name), OTHER]
        .map((name) => ({
          name,
          count: items.filter((p) => p.group === name).length,
        }))
        .filter((f) => f.count),
    [items],
  );
  const terms = normalized(query).split(" ").filter(Boolean);
  const visible = items.filter(
    (p) =>
      (!family || p.group === family) &&
      terms.every((t) => p.haystack.includes(t)),
  );
  useLayoutEffect(() => {
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    if (!mobile) input.current?.focus({ preventScroll: true });
    else
      element
        .querySelector<HTMLElement>(".pg-close")
        ?.focus({ preventScroll: true });
    return () => {
      element.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
  }, [query, family]);

  function onKeys(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key.toLowerCase() === "f" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      input.current?.focus();
      input.current?.select();
      return;
    }
    if (e.key === "Tab") {
      const buttons = Array.from(
        e.currentTarget.querySelectorAll<HTMLElement>(
          "button:not(:disabled), input:not(:disabled)",
        ),
      );
      const first = buttons[0],
        last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      }
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
    if (
      [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ].includes(e.key) &&
      grid.current?.contains(e.target as Node)
    ) {
      const cards = Array.from(
        grid.current.querySelectorAll<HTMLButtonElement>(".pg-card"),
      );
      const i = cards.indexOf(e.target as HTMLButtonElement);
      if (i < 0) return;
      e.preventDefault();
      const sameRow =
        cards.filter((el) => el.offsetTop === cards[0].offsetTop).length || 1;
      const next = (
        {
          ArrowLeft: i - 1,
          ArrowRight: i + 1,
          ArrowUp: i - sameRow,
          ArrowDown: i + sameRow,
          Home: 0,
          End: cards.length - 1,
        } as Record<string, number>
      )[e.key];
      cards[Math.max(0, Math.min(next, cards.length - 1))]?.focus();
    }
  }
  return (
    <dialog
      ref={dialog}
      className="pg-dialog"
      aria-labelledby={title}
      aria-modal="true"
      onKeyDown={onKeys}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="pg-head">
        <div className="pg-sign" aria-hidden="true">
          <Grid2X2 size={24} strokeWidth={1.6} />
        </div>
        <div className="pg-titles">
          <div className="pg-kicker">Библиотека форм</div>
          <h2 id={title}>Каталог профилей</h2>
        </div>
        <button
          type="button"
          className="pg-close"
          onClick={onClose}
          aria-label="Закрыть каталог"
          title="Закрыть каталог (Esc)"
        >
          <kbd>Esc</kbd>
          <X size={21} />
        </button>
      </div>
      <div className="pg-tools">
        <div className="pg-search">
          <Search aria-hidden="true" size={18} />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Поиск профилей"
            placeholder="Поиск по названию, назначению или стандарту…"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
              aria-label="Очистить поиск"
            >
              <X size={17} />
            </button>
          )}
        </div>
        <div
          className="pg-filters"
          role="group"
          aria-label="Категории профилей"
        >
          <SlidersHorizontal
            aria-hidden="true"
            className="pg-filter-icon"
            size={15}
          />
          {[{ name: "", count: items.length }, ...chips].map((c) => (
            <button
              key={c.name}
              type="button"
              className="pg-chip"
              aria-pressed={family === c.name}
              onClick={() => setFamily(c.name)}
            >
              {c.name || "Все"}
              <span>{c.count}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="pg-caption">
        <span aria-live="polite">
          {family || "Все категории"}
          <span className="pg-mid-dot">·</span>
          {visible.length} {word(visible.length)}
        </span>
        <span className="pg-help">Выберите форму для редактирования</span>
      </div>
      <div className="pg-scroll" ref={scroll}>
        <div className="pg-grid" ref={grid}>
          {visible.map((p) => (
            <button
              type="button"
              key={p.id}
              className={"pg-card" + (current === p.id ? " pg-current" : "")}
              onClick={() => {
                onSelect(p.id);
                onClose();
              }}
              aria-current={current === p.id ? "true" : undefined}
            >
              <span className="pg-figure" aria-hidden="true">
                <span className="pg-card-num">
                  {String(p.id + 1).padStart(2, "0")}
                </span>
                <span className="pg-profile-icon">{renderIcon(p.id)}</span>
                {current === p.id && (
                  <span className="pg-selected">
                    <Check size={12} strokeWidth={2.5} />
                    Выбран
                  </span>
                )}
              </span>
              <span className="pg-body">
                <span className="pg-card-title">{p.name}</span>
                <span className="pg-en" lang="en">
                  {p.en}
                </span>
                <span className="pg-about">{p.about}</span>
                <span className="pg-card-foot">
                  <span title={p.sources.join(" · ")}>
                    {p.sources[0] || p.group}
                  </span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </span>
            </button>
          ))}
        </div>
        {!visible.length && (
          <div className="pg-empty">
            <Search size={30} aria-hidden="true" />
            <strong>Ничего не найдено</strong>
            <span>Попробуйте другое название или снимите фильтры.</span>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFamily("");
                input.current?.focus();
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
