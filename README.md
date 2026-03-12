# AcademiaGen - AI Research Paper Assistant

AcademiaGen is a high-performance research paper generator and editor built with Next.js, Tailwind CSS, and Google Gemini (via Genkit). It is designed to assist scholars, students, and researchers in drafting structured academic papers with real-time data access.

## 🚀 Key Features

- **Full Paper Generation**: Create a complete, structured draft (Abstract to Conclusion) from a single thesis or topic.
- **Real-time Research**: Integrates live web search (2024-2025) to ensure your data and citations are current.
- **Scholarly AI Tools**:
  - **Formalize Tone**: Convert informal prose to PhD-level academic writing.
  - **Expand Section**: Add theoretical depth and complexity to existing drafts.
  - **Summarize**: Condense long sections into core scholarly arguments.
- **Citation Intelligence**: Suggests credible sources from CrossRef and arXiv based on your paper's content.
- **Multi-Format Export**: Save your work as Markdown or structured text for further editing.

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + ShadCN UI
- **AI Engine**: Google Gemini 2.5 Flash
- **Orchestration**: Genkit 1.x
- **Icons**: Lucide React

## 🏁 Getting Started

### Prerequisites

- Node.js 20+
- A Google Gemini API Key

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/rithanr5127/academiagen.git
   cd academiagen
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root and add your Gemini API key:
   ```env
   GOOGLE_GENAI_API_KEY=your_api_key_here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open the app**:
   Navigate to `http://localhost:9002` to start researching.

## 📖 Usage

1. **Dashboard/Landing**: Click "Get Started" to enter the Editor.
2. **Generate**: Click the "Full Paper Gen" button in the toolbar to create a new draft from scratch.
3. **Refine**: Select a section in the editor and use the "AI Tools" panel on the right to enhance the text.
4. **Cite**: Use the "Sources" tab to find and add real-world references to your bibliography.
5. **Export**: Use the "Export" button to download your final paper as a `.md` file.

## ⚖️ License

MIT License. See the [LICENSE](./LICENSE) file for details. Built for the future of ethical AI-assisted research.
