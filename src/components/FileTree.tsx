import React, { useState } from "react";
import { FiChevronDown, FiChevronRight, FiFolderMinus, FiFolderPlus, FiFileText, FiExternalLink, FiLink, FiTool } from "react-icons/fi";
import "./css/FileTree.css";

interface FileTreeProps {
  handleCreateBlog: (slug: string) => void;
  onBrowsePath: (path: string) => void;
  onOpenUrlShortener: () => void;
}

const pathSegment = (name: string) => name.toLowerCase().replace(/\s+/g, '-');

type TreeNode =
  | {
      type: "folder";
      name: string;
      children: TreeNode[];
      tools?: boolean;
    }
  | {
      type: "blog";
      name: string;
      slug: string;
    }
  | {
      type: "external";
      name: string;
      href: string;
    }
  | {
      type: "url-shortener";
      name: string;
    };


const blogModules = import.meta.glob("../blog/**/*.md", { as: "raw", eager: true });

function insertPath(root: TreeNode[], parts: string[], slug: string) {
  let cur = root;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const isLast = i === parts.length - 1;

    if (isLast) {
      cur.push({ type: "blog", name: part.replace(/\.md$/i, ""), slug });
      return;
    }

    let folder = cur.find(
      (n): n is Extract<TreeNode, { type: "folder" }> => n.type === "folder" && n.name === part
    );

    if (!folder) {
      folder = { type: "folder", name: part, children: [] };
      cur.push(folder);
    }
    cur = folder.children;
  }
}

const BlogFile: React.FC<{
  node: Extract<TreeNode, { type: "blog" }>;
  onOpen: (slug: string) => void;
  onBrowsePath: (path: string) => void;
}> = ({ node, onOpen, onBrowsePath }) => (
  <div className="tree-item file" onClick={() => {
    onBrowsePath(`~/portfolio/blog/${node.slug}.md`);
    onOpen(node.slug);
  }}>
    <FiFileText />
    <span>{node.name}</span>
  </div>
);

const ExternalFile: React.FC<{
  node: Extract<TreeNode, { type: "external" }>;
  path: string;
  onBrowsePath: (path: string) => void;
}> = ({ node, path, onBrowsePath }) => (
  <div className="tree-item file" onClick={() => onBrowsePath(path)}>
    <FiFileText />
    <a
      href={node.href}
      target="_blank"
      rel="noreferrer"
    >
      {node.name}
    </a>
    <FiExternalLink className="external" />
  </div>
);


function buildBlogTree(): TreeNode[] {
  const root: TreeNode[] = [];

  Object.keys(blogModules).forEach((path) => {
    // path like "../blog/2025/winter/hello.md"
    const rel = path.replace("../blog/", "");
    const parts = rel.split("/"); // ["2025","winter","hello.md"]
    const slug = rel.replace(/\.md$/i, ""); // "2025/winter/hello"

    insertPath(root, parts, slug);
  });

  // optional: sort folders first, then files
  const sortNodes = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    nodes.forEach((n) => n.type === "folder" && sortNodes(n.children));
  };
  sortNodes(root);

  return root;
}


const tree: TreeNode[] = [
  {
    type: "folder",
    name: "Links",
    children: [
      {
        type: "external",
        name: "My Blog",
        href: "https://blog.alexlu.us",
      },
      {
        type: "external",
        name: "Resume.pdf",
        href: "/downloads/Alex_Lu_Resume.pdf",
      },
    ],
  },
  {
    type: "folder",
    name: "Class Notes",
    children: [
      {
        type: "folder",
        name: "Fall 2025",
        children: [
          {
            type: "external",
            name: "CS 170",
            href: "/downloads/Class Notes/Fall 2025/CS170.pdf",
          },
          {
            type: "external",
            name: "MATH 110",
            href: "/downloads/Class Notes/Fall 2025/MATH110.pdf",
          },
          {
            type: "external",
            name: "EECS 126",
            href: "/downloads/Class Notes/Fall 2025/Stochastic Processes.pdf",
          }
        ]
      },
      {
        type: "folder",
        name: "Fall 2026",
        children: [
          {
            type: "external",
            name: "CS C182",
            href: "/downloads/Class Notes/Fall 2026/CSC182.pdf",
          },
          {
            type: "external",
            name: "CS 164",
            href: "/downloads/Class Notes/Fall 2026/CS164.pdf",
          },
          {
            type: "external",
            name: "EE 120",
            href: "/downloads/Class Notes/Fall 2026/EE120.pdf",
          },
          {
            type: "external",
            name: "MATH 113",
            href: "/downloads/Class Notes/Fall 2026/MATH113.pdf",
          },
          
        ]
      }
    ]
  },
  {
    type: "folder",
    name: "Tools",
    tools: true,
    children: [{ type: "url-shortener", name: "URL Shortener" }],
  },
  {
    type: "folder",
    name: "Blog Posts",
    children: buildBlogTree(), // returns type: "blog"
  },
];

const Folder: React.FC<Pick<FileTreeProps, "onBrowsePath" | "onOpenUrlShortener"> & {
  node: Extract<TreeNode, { type: "folder" }>;
  onOpen: (slug: string) => void;
  path: string;
}> = ({ node, onOpen, path, onBrowsePath, onOpenUrlShortener }) => {
  const [open, setOpen] = useState(true);

  return (
    <div className="tree-node">
      <button type="button" className="tree-item folder" aria-expanded={open} onClick={() => {
        onBrowsePath(path);
        setOpen(value => !value);
      }}>
        {node.tools ? <FiTool aria-hidden="true" /> : open ? <FiFolderMinus /> : <FiFolderPlus />}
        <span>{node.name}</span>
        {node.tools && (open ? <FiChevronDown className="tree-disclosure" aria-hidden="true" /> : <FiChevronRight className="tree-disclosure" aria-hidden="true" />)}
      </button>

      {open && (
        <div className="tree-children">
          {node.children.map((child, i) => {
            if (child.type === "folder") {
                return <Folder key={i} node={child} onOpen={onOpen} path={`${path}/${pathSegment(child.name)}`} onBrowsePath={onBrowsePath} onOpenUrlShortener={onOpenUrlShortener} />;
            }
            if (child.type === "blog") {
                return <BlogFile key={i} node={child} onOpen={onOpen} onBrowsePath={onBrowsePath} />;
            }
            if (child.type === "url-shortener") {
                return (
                  <button key={i} type="button" className="tree-item file" onClick={onOpenUrlShortener}>
                    <FiLink aria-hidden="true" />
                    <span>{child.name}</span>
                  </button>
                );
            }
            return <ExternalFile key={i} node={child} path={`${path}/${pathSegment(child.name)}`} onBrowsePath={onBrowsePath} />;
          })}
        </div>
      )}
    </div>
  );
};

const FileTree: React.FC<FileTreeProps> = ({ handleCreateBlog, onBrowsePath, onOpenUrlShortener }) => {
  return (
    <div className="file-tree">
      {tree.map((node, i) =>
        node.type === "folder" ? (
          <Folder key={i} node={node} onOpen={handleCreateBlog} path={`~/portfolio/${pathSegment(node.name)}`} onBrowsePath={onBrowsePath} onOpenUrlShortener={onOpenUrlShortener} />
        ) : null
      )}
    </div>
  );
};

export default FileTree;
