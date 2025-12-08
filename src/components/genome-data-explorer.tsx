import React, { useState } from 'react';
import { Button } from './ui/button';
import { Link } from 'react-router-dom';

// Type Definitions
interface Mutation {
  geneIndex: number;
  oldValue: number;
  newValue: number;
  generation: number;
}

interface Organism {
  id: string;
  generation: number;
  parentIds: string[];
  genome: number[];
  fitness: number;
  mutations: Mutation[];
}

interface GenerationData {
  generation: number;
  organisms: Organism[];
  avgFitness: number;
  maxFitness: number;
}

// Sample Data Generator
const generateSampleData = (generations: number = 10): GenerationData[] => {
  const data: GenerationData[] = [];
  let orgCounter: number = 0;
  
  for (let gen = 0; gen < generations; gen++) {
    const popSize: number = gen === 0 ? 5 : 8;
    const organisms: Organism[] = [];
    
    for (let i = 0; i < popSize; i++) {
      const parentIds: string[] = gen === 0 ? [] : [
        `org_${Math.floor(Math.random() * data[gen - 1].organisms.length) + (orgCounter - data[gen - 1].organisms.length)}`
      ];
      
      const genome: number[] = Array.from({ length: 5 }, () => 
        gen === 0 ? Math.random() : Math.random() * 0.3 + 0.5
      );
      
      const fitness: number = genome.reduce((sum: number, val: number) => sum + val, 0) * 20 + Math.random() * 10;
      
      const mutations: Mutation[] = gen > 0 ? [{
        geneIndex: Math.floor(Math.random() * 5),
        oldValue: Math.random(),
        newValue: genome[Math.floor(Math.random() * 5)],
        generation: gen
      }] : [];
      
      organisms.push({
        id: `org_${orgCounter++}`,
        generation: gen,
        parentIds,
        genome,
        fitness,
        mutations
      });
    }
    
    const avgFitness: number = organisms.reduce((sum: number, org: Organism) => sum + org.fitness, 0) / organisms.length;
    const maxFitness: number = Math.max(...organisms.map((org: Organism) => org.fitness));
    
    data.push({ generation: gen, organisms, avgFitness, maxFitness });
  }
  
  return data;
};

// Main Component
export const GenomeDataExplorer: React.FC = () => {
  const [data] = useState<GenerationData[]>(() => generateSampleData(10));
  const [selectedGen, setSelectedGen] = useState<number>(0);
  const [selectedOrg, setSelectedOrg] = useState<Organism | null>(null);
  
  const currentGeneration: GenerationData | undefined = data[selectedGen];
  
  const handleGenerationChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSelectedGen(Number(e.target.value));
  };
  
  const handleOrganismSelect = (org: Organism): void => {
    setSelectedOrg(org);
  };
  
  return (
    <div className="p-6 bg-gray-900 text-white min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Genome Data Structure Explorer</h1>
      <Link to={'/visualizer'}>
        <Button className='capitalize'>
          visualizer
        </Button>
      </Link>
      {/* Generation Selector */}
      <div className="mb-6">
        <label className="block mb-2 text-sm font-medium">
          Select Generation: {selectedGen}
        </label>
        <input
          type="range"
          min="0"
          max={data.length - 1}
          value={selectedGen}
          onChange={handleGenerationChange}
          className="w-full"
        />
      </div>
      
      {/* Statistics Panel */}
      {currentGeneration && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-800 p-4 rounded">
            <div className="text-gray-400 text-sm">Population Size</div>
            <div className="text-2xl font-bold">{currentGeneration.organisms.length}</div>
          </div>
          <div className="bg-gray-800 p-4 rounded">
            <div className="text-gray-400 text-sm">Average Fitness</div>
            <div className="text-2xl font-bold">{currentGeneration.avgFitness.toFixed(2)}</div>
          </div>
          <div className="bg-gray-800 p-4 rounded">
            <div className="text-gray-400 text-sm">Best Fitness</div>
            <div className="text-2xl font-bold text-green-400">{currentGeneration.maxFitness.toFixed(2)}</div>
          </div>
        </div>
      )}
      
      {/* Organism List */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <h2 className="text-xl font-bold mb-4">Organisms in Generation {selectedGen}</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {currentGeneration?.organisms.map((org: Organism) => (
              <button
                key={org.id}
                onClick={() => handleOrganismSelect(org)}
                className={`w-full text-left p-3 rounded transition-colors ${
                  selectedOrg?.id === org.id
                    ? 'bg-blue-600'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                <div className="font-mono text-sm">{org.id}</div>
                <div className="text-xs text-gray-400">
                  Fitness: {org.fitness.toFixed(2)} | 
                  Parents: {org.parentIds.length > 0 ? org.parentIds.join(', ') : 'None (Origin)'}
                </div>
              </button>
            ))}
          </div>
        </div>
        
        {/* Organism Details */}
        <div>
          <h2 className="text-xl font-bold mb-4">Organism Details</h2>
          {selectedOrg ? (
            <div className="bg-gray-800 p-4 rounded space-y-4">
              <div>
                <div className="text-sm text-gray-400">ID</div>
                <div className="font-mono">{selectedOrg.id}</div>
              </div>
              
              <div>
                <div className="text-sm text-gray-400 mb-2">Genome</div>
                <div className="flex gap-2">
                  {selectedOrg.genome.map((gene: number, idx: number) => (
                    <div key={idx} className="flex-1">
                      <div className="text-xs text-gray-400 mb-1">Gene {idx}</div>
                      <div className="bg-gray-700 rounded h-20 relative overflow-hidden">
                        <div 
                          className="absolute bottom-0 w-full bg-gradient-to-t from-blue-500 to-blue-400"
                          style={{ height: `${gene * 100}%` }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                          {gene.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <div className="text-sm text-gray-400">Fitness Score</div>
                <div className="text-2xl font-bold text-green-400">{selectedOrg.fitness.toFixed(2)}</div>
              </div>
              
              <div>
                <div className="text-sm text-gray-400 mb-2">Mutations</div>
                {selectedOrg.mutations.length > 0 ? (
                  <div className="space-y-2">
                    {selectedOrg.mutations.map((mut: Mutation, idx: number) => (
                      <div key={idx} className="bg-gray-700 p-2 rounded text-sm">
                        <div>Gene {mut.geneIndex}: {mut.oldValue.toFixed(3)} → {mut.newValue.toFixed(3)}</div>
                        <div className="text-xs text-gray-400">Generation {mut.generation}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-gray-500">No mutations recorded</div>
                )}
              </div>
              
              <div>
                <div className="text-sm text-gray-400">Parent(s)</div>
                <div className="text-sm">
                  {selectedOrg.parentIds.length > 0 
                    ? selectedOrg.parentIds.join(', ')
                    : 'Origin organism (no parents)'}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-800 p-4 rounded text-gray-500 text-center">
              Select an organism to view details
            </div>
          )}
        </div>
      </div>
    </div>
  );
};