import { Activity, CircleDot, Dumbbell, LandPlot, LayoutGrid, Table2, WavesLadder } from 'lucide-react';

const categoryIcons = {
  all: LayoutGrid,
  basketball: CircleDot,
  table_tennis: Table2,
  lawn_tennis: LandPlot,
  swimming_pool: WavesLadder,
  gym: Dumbbell,
};

export default function FacilityCategoryIcon({ category, className = 'h-4 w-4' }) {
  const Icon = categoryIcons[category] || Activity;
  return <Icon aria-hidden="true" className={className} />;
}
