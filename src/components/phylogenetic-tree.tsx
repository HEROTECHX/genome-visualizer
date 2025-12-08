import React, { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { Link } from 'react-router-dom';

// Tree data structure
interface TreeNode {
  id: string;
  generation: number;
  fitness: number;
  genome: number[];
  children: TreeNode[];
  parentId?: string;
}

// Extended node type with position data
interface PositionedNode extends TreeNode {
  x: number;
  y: number;
}

// SVG margin configuration
interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

// Generate sample tree data
const generateTreeData = (): TreeNode => {
  let idCounter = 0;
  
  const createNode = (gen: number, parentFitness: number = 50): TreeNode => {
    const genome: number[] = Array.from({ length: 5 }, () => Math.random());
    const fitness: number = parentFitness + (Math.random() - 0.3) * 20;
    
    const node: TreeNode = {
      id: `org_${idCounter++}`,
      generation: gen,
      fitness: Math.max(0, Math.min(100, fitness)),
      genome,
      children: []
    };
    
    if (gen < 5) {
      const numChildren: number = Math.floor(Math.random() * 3) + 1;
      for (let i = 0; i < numChildren; i++) {
        const child: TreeNode = createNode(gen + 1, node.fitness);
        child.parentId = node.id;
        node.children.push(child);
      }
    }
    
    return node;
  };
  
  return createNode(0);
};

export const PhylogeneticTree: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [treeData, setTreeData] = useState<TreeNode>(() => generateTreeData());
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<TreeNode | null>(null);
  
  useEffect(() => {
    if (!svgRef.current) return;
    
    const svg: SVGSVGElement = svgRef.current;
    const width: number = 800;
    const margin: Margin = { top: 20, right: 120, bottom: 20, left: 40 };
    
    // Clear previous content
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }
    
    // Create SVG group
    const g: SVGGElement = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${margin.left},${margin.top})`);
    svg.appendChild(g);
    
    // Flatten tree to get all nodes with positions
    const nodes: PositionedNode[] = [];
    
    const traverse = (node: TreeNode, x: number, y: number, xOffset: number): void => {
      nodes.push({ ...node, x, y });
      
      const childSpacing: number = xOffset / (node.children.length + 1);
      node.children.forEach((child: TreeNode, i: number) => {
        const childX: number = x - xOffset / 2 + childSpacing * (i + 1);
        const childY: number = y + 100;
        traverse(child, childX, childY, xOffset * 0.5);
      });
    };
    
    traverse(treeData, (width - margin.left - margin.right) / 2, 0, 400);
    
    // Draw links (edges)
    nodes.forEach((node: PositionedNode) => {
      node.children.forEach((child: TreeNode) => {
        const childNode: PositionedNode | undefined = nodes.find((n: PositionedNode) => n.id === child.id);
        if (childNode) {
          const line: SVGLineElement = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', node.x.toString());
          line.setAttribute('y1', (node.y + 20).toString());
          line.setAttribute('x2', childNode.x.toString());
          line.setAttribute('y2', (childNode.y - 20).toString());
          line.setAttribute('stroke', '#4B5563');
          line.setAttribute('stroke-width', '2');
          g.appendChild(line);
        }
      });
    });
    
    // Draw nodes
    nodes.forEach((node: PositionedNode) => {
      const group: SVGGElement = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      group.setAttribute('transform', `translate(${node.x},${node.y})`);
      group.style.cursor = 'pointer';
      
      // Node circle
      const circle: SVGCircleElement = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', '15');
      const fitnessColor: string = `hsl(${node.fitness * 1.2}, 70%, 50%)`;
      circle.setAttribute('fill', fitnessColor);
      circle.setAttribute('stroke', selectedNode?.id === node.id ? '#fff' : '#1F2937');
      circle.setAttribute('stroke-width', selectedNode?.id === node.id ? '3' : '2');
      
      // Hover effect
      group.addEventListener('mouseenter', (): void => {
        circle.setAttribute('r', '18');
        setHoveredNode(node);
      });
      
      group.addEventListener('mouseleave', (): void => {
        circle.setAttribute('r', '15');
        setHoveredNode(null);
      });
      
      group.addEventListener('click', (): void => {
        setSelectedNode(node);
      });
      
      group.appendChild(circle);
      
      // Generation label
      const text: SVGTextElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dy', '4');
      text.setAttribute('fill', '#fff');
      text.setAttribute('font-size', '10');
      text.setAttribute('font-weight', 'bold');
      text.textContent = `G${node.generation}`;
      group.appendChild(text);
      
      g.appendChild(group);
    });
    
  }, [treeData, selectedNode]);
  
  const handleGenerateNewTree = (): void => {
    setTreeData(generateTreeData());
  };
  
  return (
    <div className="p-6 bg-gray-900 text-white min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Interactive Phylogenetic Tree</h1>
      <Link to={'/'}>
        <Button className='capitalize'>
          Genome Data
        </Button>
      </Link>
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Evolutionary Tree</h2>
              <button
                onClick={handleGenerateNewTree}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm"
              >
                Generate New Tree
              </button>
            </div>
            <div className="overflow-x-auto">
              <svg
                ref={svgRef}
                width="800"
                height="600"
                className="bg-gray-900 rounded"
              />
            </div>
            <div className="mt-4 flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ background: 'hsl(0, 70%, 50%)' }} />
                <span>Low Fitness</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ background: 'hsl(60, 70%, 50%)' }} />
                <span>Medium Fitness</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ background: 'hsl(120, 70%, 50%)' }} />
                <span>High Fitness</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          {/* Hovered Node Info */}
          {hoveredNode && (
            <div className="bg-gray-800 p-4 rounded-lg border-2 border-blue-500">
              <h3 className="text-sm font-semibold text-blue-400 mb-2">HOVERING</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-400">ID:</span>
                  <span className="ml-2 font-mono">{hoveredNode.id}</span>
                </div>
                <div>
                  <span className="text-gray-400">Generation:</span>
                  <span className="ml-2">{hoveredNode.generation}</span>
                </div>
                <div>
                  <span className="text-gray-400">Fitness:</span>
                  <span className="ml-2 font-bold">{hoveredNode.fitness.toFixed(1)}</span>
                </div>
                <div>
                  <span className="text-gray-400">Children:</span>
                  <span className="ml-2">{hoveredNode.children.length}</span>
                </div>
              </div>
            </div>
          )}
          
          {/* Selected Node Details */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-4">
              {selectedNode ? 'Selected Organism' : 'Click a node to view details'}
            </h3>
            
            {selectedNode ? (
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-gray-400 mb-1">Organism ID</div>
                  <div className="font-mono text-sm">{selectedNode.id}</div>
                </div>
                
                <div>
                  <div className="text-xs text-gray-400 mb-1">Generation</div>
                  <div className="text-2xl font-bold">{selectedNode.generation}</div>
                </div>
                
                <div>
                  <div className="text-xs text-gray-400 mb-1">Fitness Score</div>
                  <div className="text-2xl font-bold text-green-400">
                    {selectedNode.fitness.toFixed(2)}
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{ width: `${selectedNode.fitness}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="text-xs text-gray-400 mb-2">Genome</div>
                  <div className="grid grid-cols-5 gap-1">
                    {selectedNode.genome.map((gene: number, idx: number) => (
                      <div key={idx}>
                        <div className="text-xs text-center mb-1">{idx}</div>
                        <div className="bg-gray-700 h-16 rounded relative overflow-hidden">
                          <div
                            className="absolute bottom-0 w-full bg-blue-500"
                            style={{ height: `${gene * 100}%` }}
                          />
                        </div>
                        <div className="text-xs text-center mt-1">{gene.toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <div className="text-xs text-gray-400 mb-1">Offspring</div>
                  <div className="text-lg font-semibold">{selectedNode.children.length} children</div>
                </div>
                
                {selectedNode.parentId && (
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Parent</div>
                    <div className="font-mono text-sm">{selectedNode.parentId}</div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-500 text-sm text-center py-8">
                Hover over nodes to preview<br/>Click to see full details
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="mt-8 bg-gray-800 p-4 rounded">
        <h3 className="font-bold mb-2">How to Read This Tree</h3>
        <ul className="text-sm text-gray-300 space-y-1">
          <li>• <strong>Vertical Position</strong>: Generation (top = earlier, bottom = later)</li>
          <li>• <strong>Color</strong>: Fitness level (red = low, green = high)</li>
          <li>• <strong>Lines</strong>: Parent-child relationships (inheritance)</li>
          <li>• <strong>Branching</strong>: Multiple offspring from one parent</li>
        </ul>
      </div>
    </div>
  );
};