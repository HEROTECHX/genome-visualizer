import { Route, Routes } from "react-router-dom";
import { GenomeDataExplorer } from "./components/genome-data-explorer";
import { PhylogeneticTree } from "./components/phylogenetic-tree";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<GenomeDataExplorer />} />
      <Route path="/visualizer" element={<PhylogeneticTree />} />
    </Routes>
  )
}
