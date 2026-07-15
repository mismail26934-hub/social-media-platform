"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Search, X, LogOut } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Logo } from "@/components/brand/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppDispatch, useAppSelector } from "@/store";
import { logout } from "@/store/authSlice";
import { clearSession } from "@/components/providers/AppProviders";
import { searchUsers } from "@/lib/api/users";
import { avatarFallback } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  AddIcon,
  CloseIcon,
  HomeIcon,
  MenuIcon,
  ProfileIcon,
} from "@/components/icons/AppIcons";

type AppHeaderProps = {
  onAddPost?: () => void;
};

export function AppHeader({ onAddPost }: AppHeaderProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const token = useAppSelector((s) => s.auth.token);
  const hydrated = useAppSelector((s) => s.auth.hydrated);
  const isAuthenticated = hydrated && !!token;
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const { data: results = [], isFetching, isFetched } = useQuery({
    queryKey: ["search-users", debouncedQuery],
    queryFn: () => searchUsers(debouncedQuery),
    enabled: debouncedQuery.length >= 2 && isAuthenticated,
  });

  const handleLogout = () => {
    clearSession();
    dispatch(logout());
    router.push("/login");
  };

  return (
    <header
      className="app-header"
      data-node-id={menuOpen ? "41447:5708" : "41444:4539"}
      data-name={menuOpen ? "Before Login / Open Menu" : "Before Login"}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-[1440px] flex-col",
          !isAuthenticated && menuOpen ? "bg-black" : undefined,
        )}
      >
        {/* Header bar — mobile 64px / desktop 80px */}
        <div className="flex h-16 w-full items-center justify-between gap-4 px-4 md:h-20 md:px-[120px]">
          <Logo href="/feed" />

          {/* Desktop search */}
          <div
            ref={containerRef}
            className="relative mx-4 hidden min-w-0 flex-1 sm:mx-0 sm:block sm:max-w-[491px]"
          >
            {isAuthenticated ? (
              <>
                <div className="search-pill">
                  <Search className="size-5 shrink-0 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setOpen(true);
                    }}
                    onFocus={() => setOpen(true)}
                    placeholder="Search"
                    className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-[#535862]"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setOpen(false);
                      }}
                      aria-label="Clear search"
                    >
                      <X className="size-4 text-muted-foreground" />
                    </button>
                  ) : null}
                </div>

                {open && debouncedQuery.length >= 2 ? (
                  <div
                    data-node-id="41447:8510"
                    data-name="Content"
                    className="absolute top-[calc(100%+8px)] z-50 flex w-full flex-col items-start overflow-hidden rounded-[20px] border border-[#181d27] bg-[#0a0d12] p-5 shadow-xl"
                  >
                    {isFetching && !results.length ? (
                      <div className="flex h-[155px] w-full items-center justify-center">
                        <p className="text-sm text-[#a4a7ae]">Searching...</p>
                      </div>
                    ) : results.length ? (
                      <div className="flex max-h-[320px] w-full flex-col gap-1 overflow-y-auto">
                        {results.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className="flex w-full items-center gap-2 rounded-lg px-1 py-2 text-left hover:bg-white/5"
                            onClick={() => {
                              router.push(`/u/${item.username}`);
                              setOpen(false);
                              setQuery("");
                            }}
                          >
                            <Avatar className="size-12 shrink-0">
                              <AvatarImage src={item.avatarUrl ?? undefined} />
                              <AvatarFallback>
                                {avatarFallback(item.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex min-w-0 flex-1 flex-col items-start justify-center text-sm leading-7">
                              <p className="w-full truncate font-bold tracking-[-0.14px] text-[#fdfdfd]">
                                {item.name || item.username}
                              </p>
                              <p className="w-full truncate font-normal tracking-[-0.28px] text-[#a4a7ae]">
                                {item.username}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : isFetched ? (
                      /* Not found content — Figma 41447:8764 */
                      <div
                        data-node-id="41447:8764"
                        data-name="content"
                        className="flex h-[155px] w-full flex-col items-start justify-center gap-1 text-center"
                      >
                        <p className="w-full text-center text-[16px] font-bold leading-[30px] tracking-[-0.32px] text-[#FDFDFD]">
                          No results found
                        </p>
                        <p className="w-full text-center text-sm font-normal leading-7 tracking-[-0.28px] text-[#a4a7ae]">
                          Change your keyword
                        </p>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </>
            ) : (
              <div className="search-pill opacity-60">
                <Search className="size-5 text-muted-foreground" />
                <span className="text-sm text-[#535862]">Search</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-4">
            {isAuthenticated && user ? (
              <>
                <Link
                  href="/users/search"
                  className="flex size-5 items-center justify-center text-[#fdfdfd] sm:hidden"
                  aria-label="Search users"
                >
                  <Search className="size-5" />
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-3 rounded-full transition hover:opacity-80"
                    >
                      <Avatar className="size-10 md:size-12">
                        <AvatarImage src={user.avatarUrl ?? undefined} />
                        <AvatarFallback>
                          {avatarFallback(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden font-bold text-foreground md:inline">
                        {user.name}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="border-border bg-[#0a0d12]"
                  >
                    <DropdownMenuItem asChild>
                      <Link href="/me">My Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/me/edit">Edit Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="size-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                {/* Mobile guest: Search + Hamburger/Close — Figma 41444:4539 / 41447:5708 */}
                <Link
                  href="/users/search"
                  className="flex size-5 items-center justify-center text-[#fdfdfd] md:hidden"
                  aria-label="Search"
                >
                  <Search className="size-5" />
                </Link>
                <button
                  type="button"
                  className="flex size-6 items-center justify-center text-[#fdfdfd] md:hidden"
                  aria-label={menuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((prev) => !prev)}
                >
                  {menuOpen ? (
                    <CloseIcon className="size-6" />
                  ) : (
                    <MenuIcon className="size-6" />
                  )}
                </button>

                {/* Desktop guest: Login / Register — Figma 41423:13720 / 41423:13746 */}
                <div
                  className="hidden items-center gap-3 md:flex"
                  data-node-id="41423:13757"
                >
                  <Button
                    asChild
                    variant="outline"
                    data-node-id="41423:13720"
                    data-name="Button"
                    className="h-11 w-[130px] rounded-[100px] border border-solid border-[#181d27] bg-transparent p-2 text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd] hover:bg-white/5"
                  >
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button
                    asChild
                    data-node-id="41423:13746"
                    data-name="Button"
                    className="h-11 w-[130px] rounded-[100px] border-transparent bg-[#6936f2] p-2 text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd] hover:bg-[#7f51f9]"
                  >
                    <Link href="/register">Register</Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mobile open menu — Figma 41447:5708 */}
        {!isAuthenticated && menuOpen ? (
          <div
            data-node-id="41447:5667"
            className="flex w-full items-center gap-3 px-4 pb-4 md:hidden"
          >
            <Button
              asChild
              variant="outline"
              className="h-10 flex-1 rounded-full border-[#181d27] bg-transparent p-2 text-sm font-bold leading-7 tracking-[-0.14px] text-[#fdfdfd] hover:bg-white/5"
            >
              <Link href="/login" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
            </Button>
            <Button
              asChild
              className="h-10 flex-1 rounded-full bg-brand p-2 text-sm font-bold leading-7 tracking-[-0.14px] text-[#fdfdfd] hover:bg-brand/90"
            >
              <Link href="/register" onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </Button>
          </div>
        ) : null}
      </div>
    </header>
  );
}

export function MobileNav({
  active,
  onAddPost,
}: {
  active: "home" | "profile" | "search" | "none";
  onAddPost?: () => void;
}) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastY.current;
    const scrollingDown = latest > previous;
    const scrollingUp = latest < previous;

    if (scrollingDown && latest > 64) {
      setHidden(true);
    } else if (scrollingUp) {
      setHidden(false);
    }

    lastY.current = latest;
  });

  return (
    <div className="mobile-nav-shell">
      <motion.nav
        className={cn("mobile-nav", hidden && "pointer-events-none")}
        data-node-id="41423:13840"
        data-name="Menu"
        initial={false}
        animate={{
          y: hidden ? 120 : 0,
          opacity: hidden ? 0 : 1,
        }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
      >
        <Link
          href="/feed"
          className={cn(
            "flex w-[94px] flex-col items-center justify-center gap-0.5 text-xs tracking-normal md:gap-1 md:text-base md:tracking-[-0.32px]",
            active === "home"
              ? "font-bold text-brand-soft"
              : active === "none"
                ? "font-bold text-[#fdfdfd]"
                : "font-normal text-[#a4a7ae]",
          )}
        >
          <HomeIcon
            className={cn(
              "size-5 md:size-6",
              active === "home"
                ? "text-brand-soft"
                : active === "none"
                  ? "text-[#fdfdfd]"
                  : "text-[#a4a7ae]",
            )}
          />
          Home
        </Link>

        <button
          type="button"
          onClick={onAddPost}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white md:size-12"
          aria-label="Add post"
        >
          <AddIcon className="size-5 md:size-6" />
        </button>

        <Link
          href="/me"
          className={cn(
            "flex w-[94px] flex-col items-center justify-center gap-0.5 text-xs tracking-normal md:gap-1 md:text-base md:tracking-[-0.32px]",
            active === "profile"
              ? "font-normal text-brand-soft"
              : "font-normal text-[#fdfdfd]",
          )}
        >
          <ProfileIcon
            className={cn(
              "size-5 md:size-6",
              active === "profile" ? "text-brand-soft" : "text-[#fdfdfd]",
            )}
          />
          Profile
        </Link>
      </motion.nav>
    </div>
  );
}
