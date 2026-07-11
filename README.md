# ImageLink2PDF 🚀

A modern, high-performance, and secure web application to convert public image links (including Instagram carousels), web gallery links, direct image URLs, and local files into highly optimized PDF documents.

![ImageLink2PDF Dashboard Mockup](public/app_snapshot.png)


Built entirely using **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, processing is executed directly inside the user's browser whenever possible to guarantee maximum privacy and speed.

---

## ✨ Features

- **Instagram Carousels**: Safely extracts and preserves the order of images from public Instagram carousel posts.
- **Web Gallery Crawler**: Crawls public web page galleries to discover and collect content images (filtering out logos, banners, navigation icons, and tiny assets).
- **Direct Image Links**: Processes direct links of various image formats (JPG, JPEG, PNG, WEBP, GIF, BMP, TIFF, SVG).
- **Local Upload & Drag-and-Drop**: Easily upload single files, folders, or drag-and-drop assets directly into the viewport.
- **Clipboard Paste Support**: Paste copied images directly using `Ctrl + V` from anywhere.
- **Sortable Previews**: Drag-and-drop to reorder images, rotate individual slides by 90° increments, and view original dimensions and file sizes.
- **Flexible PDF Options**:
  - **Page Sizes**: A3, A4, Letter, Legal, Auto (fit to image), Original, or Custom dimensions.
  - **Orientation**: Portrait, Landscape, or Auto (detects image aspect ratio).
  - **Margins**: None, Small, Medium, Large, or Custom.
  - **Image Fit**: Fit, Fill, Stretch, or Keep Original.
  - **Compression & Quality**: Options to compress files and optimize output size.
  - **Details**: Optional custom header and footer labels, background colors (White, Black, Transparent), and page numbers.
- **Privacy First & Offline Ready**: All uploaded files are normalized on the client side using the Canvas API and compiled to PDF locally using `pdf-lib` without sending image data to any external server.
- **CORS Image Proxy**: Streams remote images securely to avoid CORS issues during browser compiling.

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Library**: [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **PDF Compilation**: [pdf-lib](https://pdf-lib.js.org/)
- **Image Operations**: Browser Canvas API (Client-side) & [sharp](https://sharp.pixelplumbing.com/) (Server-side metadata extraction and fallback compiling)
- **Form & Validation**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/) & [canvas-confetti](https://github.com/catdad/canvas-confetti)
- **File Ingest**: [React Dropzone](https://react-dropzone.js.org/)

---

## 🚀 Getting Started

### Prerequisites

Make sure you have Node.js (v18+) and npm installed.

### Installation

1. Clone the repository:
   ```bash
   git clone git@github.com:shashiazad/link2pdf.git
   cd link2pdf
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

---

## 🔒 Security & Privacy

- **No Upload Storage**: User-uploaded images are processed directly in-memory via JavaScript and object URLs. Files are never sent to or stored on a backend server.
- **SSRF Protection**: Remote link crawler requests resolve DNS addresses and validate that the resolved IP does not belong to private, link-local, or loopback networks (blocking Server-Side Request Forgery).
- **Sanitized Headers**: Fetches mimic standard browser User-Agents and enforce protocol-level sanitization.
