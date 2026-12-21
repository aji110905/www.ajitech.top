import { useState, useEffect, useRef, useCallback } from 'react';
import { useLang } from '../context/LanguageContext';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const useNavbarAnimation = () => {
  const navbarRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useGSAP(() => {
    if (hasAnimated) return;
    setHasAnimated(true);

    gsap.fromTo(
      navbarRef.current,
      { y: -60, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
        delay: 0.3,
      }
    );
  }, [hasAnimated]);

  return { navbarRef };
};

const MenuIcon = ({ open }) => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    {open ? (
      <path d="M6 6l12 12M6 18L18 6" />
    ) : (
      <path d="M4 7h16M4 12h16M4 17h16" />
    )}
  </svg>
);

const Navbar = () => {
  const { messages, lang, changeLang, languages } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [barHeight, setBarHeight] = useState(60);
  const dropdownRef = useRef(null);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const barRef = useRef(null);
  const { navbarRef } = useNavbarAnimation();
  const scrollTimeoutRef = useRef(null);

  const handleScroll = useCallback(() => {
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      setScrolled(window.scrollY > 50);
    }, 16);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [handleScroll]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
     }
      // 菜单开关按钮不在面板内部，需排除，否则 mousedown 先关闭、click 再翻回开启
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        !(menuButtonRef.current && menuButtonRef.current.contains(event.target))
      ) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 移动端菜单展开时锁定页面滚动
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  // 视口变宽到桌面断点时自动收起移动端菜单
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const handleChange = (event) => {
      if (event.matches) {
        setIsMenuOpen(false);
        setIsDropdownOpen(false);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // hash 变化（含浏览器前进 / 后退）时收起移动端菜单
  useEffect(() => {
    const handleHashChange = () => setIsMenuOpen(false);
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, []);

  // 测量导航条实际高度，供移动端面板定位使用（避免写死偏移量）
  useEffect(() => {
    const measure = () => {
      setBarHeight(barRef.current?.offsetHeight ?? 60);
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, []);

  const navItems = [
    { key: 'home', href: '#home' },
    { key: 'projects', href: '#projects' },
    { key: 'links', href: '#links' },
    { key: 'donate', href: '#donate' },
  ];

  const currentLang = languages.find((l) => l.code === lang);

  return (
    <>
      <nav
        ref={navbarRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled || isMenuOpen
            ? 'bg-dark-bg/80 backdrop-blur-xl border-b border-accent/20'
            : 'bg-transparent'
        }`}
      >
        <div ref={barRef} className="max-w-container mx-auto px-4 md:px-8 py-3 md:py-4">
          <div className="flex items-center justify-between md:justify-end">
            {/* 桌面端导航链接 */}
            <div className="hidden md:flex items-center gap-8">
              {navItems.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  className="text-text-secondary hover:text-accent transition-colors duration-300 text-sm uppercase tracking-widest"
                >
                  {messages.nav[item.key]}
                </a>
              ))}
            </div>

            {/* 移动端左上角品牌标识 */}
            <a
              href="#home"
              className="md:hidden flex items-center h-10 -ml-2 px-2 text-text-primary font-black text-lg tracking-tight"
              onClick={() => setIsMenuOpen(false)}
            >
              {messages.hero.title}
            </a>

            <div className="flex items-center gap-3 md:gap-8">
              {/* 桌面端语言下拉 */}
              <div ref={dropdownRef} className="hidden md:block relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="group flex items-center gap-1.5 px-3 py-1.5 text-text-secondary hover:text-accent transition-all duration-300 text-xs uppercase tracking-wider hover:bg-accent/5 rounded-lg"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>{currentLang?.label}</span>
                  <svg
                    className={`w-3 h-3 transition-transform duration-300 ${
                      isDropdownOpen ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-44 bg-dark-card/95 backdrop-blur-xl border border-accent/20 rounded-lg shadow-2xl overflow-hidden z-50">
                    <div className="py-1">
                      {languages.map((language) => (
                        <button
                          key={language.code}
                          onClick={() => {
                            changeLang(language.code);
                            setIsDropdownOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 text-left text-xs transition-all duration-200 flex items-center justify-between uppercase tracking-wider ${
                            lang === language.code
                              ? 'bg-accent/15 text-accent'
                              : 'text-text-secondary hover:bg-accent/5 hover:text-text-primary'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-accent/70">{language.label}</span>
                            <span>{language.name}</span>
                          </div>
                          {lang === language.code && (
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 移动端汉堡菜单按钮 */}
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setIsMenuOpen((open) => !open)}
                aria-label={isMenuOpen ? '关闭菜单' : '打开菜单'}
                aria-expanded={isMenuOpen}
                className="md:hidden flex items-center justify-center w-10 h-10 -mr-2 text-text-secondary hover:text-accent transition-colors duration-300"
              >
                <MenuIcon open={isMenuOpen} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 移动端展开式导航面板（nav 的同级节点，避免受 nav 定位上下文影响） */}
      {isMenuOpen && (
        <div
          ref={menuRef}
          className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-dark-bg/95 backdrop-blur-xl overflow-y-auto overscroll-contain"
          style={{ top: barHeight }}
        >
          <div className="px-4 py-6 flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="text-text-secondary hover:text-accent transition-colors duration-300 text-base uppercase tracking-widest py-3.5 border-b border-dark-card/70"
              >
                {messages.nav[item.key]}
              </a>
            ))}

            <div className="mt-5">
              <div className="text-xs uppercase tracking-widest text-text-secondary/60 mb-3">
                Language
              </div>
              <div className="flex flex-col gap-1">
                {languages.map((language) => (
                  <button
                    key={language.code}
                    type="button"
                    onClick={() => {
                      changeLang(language.code);
                      setIsMenuOpen(false);
                    }}
                    className={`flex items-center justify-between text-left text-sm uppercase tracking-wider px-4 py-3 rounded-lg transition-all duration-200 ${
                      lang === language.code
                        ? 'bg-accent/15 text-accent'
                        : 'text-text-secondary bg-dark-card/60 hover:bg-accent/5 hover:text-text-primary'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-accent/70">{language.label}</span>
                      <span>{language.name}</span>
                    </div>
                    {lang === language.code && (
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
