'use client'

import React, { useState, useCallback, useRef } from 'react'

interface GridProps {
  size: number
  grid: boolean[][]
  onGridChange: (grid: boolean[][]) => void
  isResult?: boolean
  resultSquares?: ResultSquare[]
}

export interface ResultSquare {
  x: number
  y: number
  size: number
  color: string
  id: string
}

const Grid: React.FC<GridProps> = ({ 
  size, 
  grid, 
  onGridChange, 
  isResult = false, 
  resultSquares = [] 
}) => {
  const [isDrawing, setIsDrawing] = useState(false)
  const [drawMode, setDrawMode] = useState<'fill' | 'erase'>('fill')
  const gridRef = useRef<HTMLDivElement>(null)

  const handleMouseDown = useCallback((row: number, col: number) => {
    if (isResult) return
    
    setIsDrawing(true)
    const newGrid = [...grid]
    const newValue = !newGrid[row][col]
    newGrid[row][col] = newValue
    setDrawMode(newValue ? 'fill' : 'erase')
    onGridChange(newGrid)
  }, [grid, onGridChange, isResult])

  const handleMouseEnter = useCallback((row: number, col: number) => {
    if (!isDrawing || isResult) return
    
    const newGrid = [...grid]
    newGrid[row][col] = drawMode === 'fill'
    onGridChange(newGrid)
  }, [isDrawing, drawMode, grid, onGridChange, isResult])

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false)
  }, [])

  const getCellStyle = (row: number, col: number) => {
    if (isResult && resultSquares.length > 0) {
      const square = resultSquares.find(s => 
        row >= s.y && row < s.y + s.size && 
        col >= s.x && col < s.x + s.size
      )
      if (square) {
        const isTopEdge = row === square.y
        const isBottomEdge = row === square.y + square.size - 1
        const isLeftEdge = col === square.x
        const isRightEdge = col === square.x + square.size - 1
        
        return {
          backgroundColor: square.color,
          borderTop: isTopEdge ? '4px solid #000' : '1px solid rgba(0,0,0,0.2)',
          borderBottom: isBottomEdge ? '4px solid #000' : '1px solid rgba(0,0,0,0.2)',
          borderLeft: isLeftEdge ? '4px solid #000' : '1px solid rgba(0,0,0,0.2)',
          borderRight: isRightEdge ? '4px solid #000' : '1px solid rgba(0,0,0,0.2)',
          position: 'relative' as const
        }
      }
    }
    
    return grid[row][col] ? { backgroundColor: '#374151' } : {}
  }

  const getCellClasses = (row: number, col: number) => {
    if (isResult && resultSquares.length > 0) {
      const square = resultSquares.find(s => 
        row >= s.y && row < s.y + s.size && 
        col >= s.x && col < s.x + s.size
      )
      if (square) {
        return 'aspect-square relative' // No border classes for result squares - we handle borders in style
      }
    }
    
    let classes = 'grid-cell aspect-square'
    if (grid[row][col]) classes += ' filled'
    return classes
  }

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Grid Header */}
      <div className="text-center">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <div className={`w-3 h-3 rounded-full ${isResult ? 'bg-green-500' : 'bg-blue-500'}`}></div>
          <h3 className="text-lg font-semibold text-slate-900">
            {isResult ? 'Optimized Solution' : 'Input Canvas'}
          </h3>
        </div>
        <p className="text-sm text-slate-600">
          {isResult 
            ? 'Your optimized square packing result' 
            : 'Click and drag to draw your shape'
          }
        </p>
      </div>
      
      {/* Modern Grid Container */}
      <div className="relative">
        <div 
          ref={gridRef}
          className="inline-grid bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-lg"
          style={{ 
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            width: '500px',
            height: '500px'
          }}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {Array.from({ length: size }, (_, row) =>
            Array.from({ length: size }, (_, col) => (
              <div
                key={`${row}-${col}`}
                className={getCellClasses(row, col)}
                style={getCellStyle(row, col)}
                onMouseDown={() => handleMouseDown(row, col)}
                onMouseEnter={() => handleMouseEnter(row, col)}
              />
            ))
          )}
        </div>
        
        {/* Grid overlay for better visual feedback */}
        {!isResult && (
          <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
            <div className="flex items-center space-x-2 text-xs text-slate-500 bg-white px-3 py-1 rounded-full shadow-sm border border-slate-200">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              <span>Click & drag to draw</span>
            </div>
          </div>
        )}
        
        {isResult && resultSquares.length > 0 && (
          <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
            <div className="flex items-center space-x-2 text-xs text-slate-500 bg-white px-3 py-1 rounded-full shadow-sm border border-slate-200">
              <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>{resultSquares.length} squares placed</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Grid
