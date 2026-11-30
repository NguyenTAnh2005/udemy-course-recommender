import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Container from "./Container";
import Tabs from "./Tabs";
import ThemeToggle from "./ThemeToggle";
import useData from "../hooks/useData";
import { BG_PAGE, BG_HEADER, BG_FOOTER, TEXT_TITLE, TEXT_EYEBROW } from "../utils/style";

export default function Layout() {
  const { data, error } = useData();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  return (
    <div className={BG_PAGE}>
      <header className={BG_HEADER}>
        <Container>
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <p className={TEXT_EYEBROW}>KHDL · Dashboard</p>
              <h1 className={`${TEXT_TITLE} mt-1 truncate`}>Phân tích khóa học trực tuyến</h1>
            </div>
            <ThemeToggle />
          </div>
          <Tabs />
        </Container>
      </header>

      <main>
        <Container className="py-6 sm:py-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Outlet context={{ data, error }} />
            </motion.div>
          </AnimatePresence>
        </Container>
      </main>

      <footer className={BG_FOOTER}>
        <Container>
          <p>KHDL Dashboard · 8.072 khóa học · KMeans (k = 3)</p>
        </Container>
      </footer>
    </div>
  );
}
