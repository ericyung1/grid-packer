'use client'

import React, { useState, useCallback } from 'react'
import Grid, { ResultSquare } from '@/components/Grid'
import ControlPanel from '@/components/ControlPanel'
import { optimizeSquarePacking, PackingResult, SquareConstraint } from '@/utils/packingAlgorithm'
import { GridPreset } from '@/utils/presetManager'

export default function Home() {
  const [gridSize, setGridSize] = useState(30)
  const [inputGrid, setInputGrid] = useState<boolean[][]>(() => 
    Array(30).fill(null).map(() => Array(30).fill(false))
  )
  const [resultGrid, setResultGrid] = useState<boolean[][]>(() => 
    Array(30).fill(null).map(() => Array(30).fill(false))
  )
  const [resultSquares, setResultSquares] = useState<ResultSquare[]>([])
  const [constraints, setConstraints] = useState<SquareConstraint[]>([])
  const [optimizeSize, setOptimizeSize] = useState(3)
  const [fillRemainingSpace, setFillRemainingSpace] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [packingResult, setPackingResult] = useState<PackingResult | null>(null)

  const handleGridSizeChange = useCallback((newSize: number) => {
    setGridSize(newSize)
    // Create new grids with the new size
    const newInputGrid = Array(newSize).fill(null).map(() => Array(newSize).fill(false))
    const newResultGrid = Array(newSize).fill(null).map(() => Array(newSize).fill(false))
    
    // Copy over existing data if the new size is larger
    for (let i = 0; i < Math.min(newSize, inputGrid.length); i++) {
      for (let j = 0; j < Math.min(newSize, inputGrid[0].length); j++) {
        newInputGrid[i][j] = inputGrid[i][j]
        newResultGrid[i][j] = resultGrid[i][j]
      }
    }
    
    setInputGrid(newInputGrid)
    setResultGrid(newResultGrid)
  }, [inputGrid, resultGrid])

  const handleInputGridChange = useCallback((newGrid: boolean[][]) => {
    setInputGrid(newGrid)
  }, [])

  const handleSolve = useCallback(async () => {
    setIsLoading(true)
    
    try {
      // Add a small delay to show loading state
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const result = optimizeSquarePacking(inputGrid, gridSize, constraints, optimizeSize, fillRemainingSpace)
      
      // Create result grid based on input grid
      const newResultGrid = inputGrid.map(row => [...row])
      setResultGrid(newResultGrid)
      setResultSquares(result.squares)
      setPackingResult(result)
    } catch (error) {
      console.error('Error solving packing:', error)
    } finally {
      setIsLoading(false)
    }
  }, [inputGrid, gridSize, constraints, optimizeSize, fillRemainingSpace])

  const handleClear = useCallback(() => {
    const emptyGrid = Array(gridSize).fill(null).map(() => Array(gridSize).fill(false))
    setInputGrid(emptyGrid)
    setResultGrid(emptyGrid)
    setResultSquares([])
    setPackingResult(null)
  }, [gridSize])

  const handleLoadPreset = useCallback((preset: GridPreset) => {
    // If preset has different grid size, update the grid size first
    if (preset.gridSize !== gridSize) {
      setGridSize(preset.gridSize)
    }

    // Create new grids with the preset size
    const newInputGrid = Array(preset.gridSize).fill(null).map(() => Array(preset.gridSize).fill(false))
    const newResultGrid = Array(preset.gridSize).fill(null).map(() => Array(preset.gridSize).fill(false))
    
    // Copy preset data
    for (let i = 0; i < preset.gridSize; i++) {
      for (let j = 0; j < preset.gridSize; j++) {
        newInputGrid[i][j] = preset.grid[i][j]
      }
    }
    
    setInputGrid(newInputGrid)
    setResultGrid(newResultGrid)
    setResultSquares([])
    setPackingResult(null)
  }, [gridSize])

  return (
    <div className="min-h-screen">
      {/* Modern Navigation Bar */}
      <nav className="bg-indigo-900/30 backdrop-blur-xl border-b border-indigo-400/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </div>
              <span className="text-xl font-semibold text-white">Grid Packer</span>
            </div>
            <div className="hidden md:flex items-center space-x-6">
              <span className="text-sm text-white/70">v1.1</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Modern Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            <span className="gradient-text">Grid Packer</span>
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto leading-relaxed">
            Advanced square packing optimization with intelligent constraints. 
            Design your shape, set your rules, and let our algorithm find the perfect solution.
          </p>
          <div className="flex items-center justify-center space-x-4 mt-8">
            <div className="flex items-center space-x-2 text-sm text-white/80">
              <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Real-time optimization</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-white/80">
              <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Custom constraints</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-white/80">
              <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Visual feedback</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col xl:flex-row gap-8 items-start">
          {/* Left side - Grids */}
          <div className="flex-1 space-y-8">
            <div className="grid md:grid-cols-1 gap-8">
              <div className="modern-card p-8">
                <Grid
                  size={gridSize}
                  grid={inputGrid}
                  onGridChange={handleInputGridChange}
                  isResult={false}
                />
              </div>
              
              <div className="modern-card p-8">
                <Grid
                  size={gridSize}
                  grid={resultGrid}
                  onGridChange={() => {}} // Result grid is read-only
                  isResult={true}
                  resultSquares={resultSquares}
                />
              </div>
            </div>

            {/* Results Summary */}
            {packingResult && (
              <div className="modern-card p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900">Optimization Results</h3>
                    <p className="text-sm text-slate-600">Your packing solution summary</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-slate-50 rounded-xl">
                    <div className="text-2xl font-bold text-slate-900">{packingResult.totalSquares}</div>
                    <div className="text-sm text-slate-600">Total Squares</div>
                  </div>
                  <div className="text-center p-4 bg-indigo-50 rounded-xl">
                    <div className="text-2xl font-bold text-indigo-600">{packingResult.optimizedCount}</div>
                    <div className="text-sm text-slate-600">{optimizeSize}×{optimizeSize} Optimized</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-xl">
                    <div className="text-2xl font-bold text-purple-600">{constraints.reduce((sum, c) => sum + c.count, 0)}</div>
                    <div className="text-sm text-slate-600">Constraints Met</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right side - Controls */}
          <div className="w-full xl:w-96">
            <ControlPanel
              gridSize={gridSize}
              onGridSizeChange={handleGridSizeChange}
              constraints={constraints}
              onConstraintsChange={setConstraints}
              optimizeSize={optimizeSize}
              onOptimizeSizeChange={setOptimizeSize}
              fillRemainingSpace={fillRemainingSpace}
              onFillRemainingSpaceChange={setFillRemainingSpace}
              onSolve={handleSolve}
              onClear={handleClear}
              isLoading={isLoading}
              currentGrid={inputGrid}
              onLoadPreset={handleLoadPreset}
            />
          </div>
        </div>

        {/* Modern Footer */}
        <footer className="text-center mt-20 pb-12">
          <div className="max-w-2xl mx-auto">
            {/* <p className="text-white/80 mb-4">
              Draw your shape on the input grid, configure your optimization settings, and click "Solve Packing" to see the intelligent solution.
            </p>
            <div className="flex items-center justify-center space-x-6 text-sm text-white/60">
              <span>Built with Next.js</span>
              <span>•</span>
              <span>Powered by Advanced Algorithms</span>
              <span>•</span>
              <span>Modern Design</span>
            </div> */}
          </div>
        </footer>
      </div>
    </div>
  )
}
