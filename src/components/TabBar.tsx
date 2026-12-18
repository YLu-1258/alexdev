import React, { useEffect, useRef } from "react";
import { Tab } from "./types";
import { FiFileText, FiInfo, FiAward, FiLayers, FiBriefcase, FiTool, FiX, FiBook, FiCheckSquare, FiLink } from "react-icons/fi";
import "./css/TabBar.css";

interface TabBarProps {
  tabs: Tab[];
  onCloseTab: (id: string) => void;
  activeTabId: string;
  onActivateTab: (id: string) => void;
}

const iconFor = (type: Tab["type"]) => {
  switch (type) {
    case "blog":
      return <FiFileText className="tab-icon" />; // blog icon
    case "about":
      return <FiInfo className="tab-icon" />;
    case "awards":
      return <FiAward className="tab-icon" />;
    case "projects":
      return <FiLayers className="tab-icon" />;
    case "experience":
      return <FiBriefcase className="tab-icon" />;
    case "skills":
      return <FiTool className="tab-icon" />;
    case "research":
      return <FiBook className="tab-icon" />;
    case "courses":
      return <FiCheckSquare className="tab-icon" />;
    case "url-shortener":
      return <FiLink className="tab-icon" />;
    default:
      return null;
  }
};

const TabBar: React.FC<TabBarProps> = ({ tabs, onCloseTab, activeTabId, onActivateTab }) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const activeToolRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeToolRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeTabId]);

  // Optional: wheel scroll horizontally when hovering the bar (nice on mouse wheels)
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      // If user is scrolling vertically, translate into horizontal scroll
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        el.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel as any);
  }, []);

  return (
    <div className="tab-bar">
      <div className="tab-scroll" ref={scrollerRef}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            ref={tab.id === activeTabId && tab.type === "url-shortener" ? activeToolRef : undefined}
            className={`tab ${tab.id === activeTabId ? "active" : ""}`}
            onClick={() => onActivateTab(tab.id)}
            title={tab.title}
          >
            {iconFor(tab.type)}
            <span className="tab-title">{tab.title}</span>

            <button
              className="close-btn"
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab.id);
              }}
              aria-label="Close tab"
            >
              <FiX />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TabBar;
