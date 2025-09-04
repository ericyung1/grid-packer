import { ResultSquare } from '@/components/Grid'

export interface SquareConstraint {
  size: number
  count: number
  isMandatory: boolean
}

export interface PackingResult {
  squares: ResultSquare[]
  totalSquares: number
  optimizedCount: number
}

// Color palette for different square sizes
const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
]

export class SquarePackingOptimizer {
  private grid: boolean[][]
  private size: number
  private constraints: SquareConstraint[]
  private optimizeSize: number
  private fillRemainingSpace: boolean

  constructor(
    grid: boolean[][],
    size: number,
    constraints: SquareConstraint[],
    optimizeSize: number,
    fillRemainingSpace: boolean = false
  ) {
    this.grid = grid.map(row => [...row]) // Deep copy
    this.size = size
    this.constraints = constraints
    this.optimizeSize = optimizeSize
    this.fillRemainingSpace = fillRemainingSpace
  }

  solve(): PackingResult {
    const result: ResultSquare[] = []
    const occupiedGrid = Array(this.size).fill(null).map(() => Array(this.size).fill(false))
    
    // First, place all mandatory squares
    for (const constraint of this.constraints) {
      for (let i = 0; i < constraint.count; i++) {
        const position = this.findBestPosition(constraint.size, occupiedGrid)
        if (position) {
          const square: ResultSquare = {
            x: position.x,
            y: position.y,
            size: constraint.size,
            color: COLORS[constraint.size % COLORS.length],
            id: `mandatory-${constraint.size}-${i}`
          }
          result.push(square)
          this.markOccupied(occupiedGrid, position.x, position.y, constraint.size)
        }
      }
    }

    // Then, maximize the target square size using a more systematic approach
    let optimizedCount = 0
    
    // Keep placing the optimization target until no more can be placed
    while (true) {
      const position = this.findBestPosition(this.optimizeSize, occupiedGrid)
      if (!position) break
      
      const square: ResultSquare = {
        x: position.x,
        y: position.y,
        size: this.optimizeSize,
        color: COLORS[(this.optimizeSize + 3) % COLORS.length],
        id: `optimized-${optimizedCount}`
      }
      result.push(square)
      this.markOccupied(occupiedGrid, position.x, position.y, this.optimizeSize)
      optimizedCount++
      
      // Safety check to prevent infinite loops
      if (optimizedCount > 200) break
    }

    // Only fill remaining space if the user wants to
    if (this.fillRemainingSpace) {
      const remainingSizes = [6, 5, 4, 3, 2].filter(s => s !== this.optimizeSize)
      
      for (const squareSize of remainingSizes) {
        let attempts = 0
        while (attempts < 50) {
          const position = this.findBestPosition(squareSize, occupiedGrid)
          if (!position) break
          
          const square: ResultSquare = {
            x: position.x,
            y: position.y,
            size: squareSize,
            color: COLORS[(squareSize + 1) % COLORS.length],
            id: `fill-${squareSize}-${attempts}`
          }
          result.push(square)
          this.markOccupied(occupiedGrid, position.x, position.y, squareSize)
          attempts++
        }
      }
    }

    return {
      squares: result,
      totalSquares: result.length,
      optimizedCount
    }
  }

  private getAllPossiblePositions(squareSize: number, occupiedGrid: boolean[][]): { x: number, y: number }[] {
    const positions: { x: number, y: number }[] = []

    for (let y = 0; y <= this.size - squareSize; y++) {
      for (let x = 0; x <= this.size - squareSize; x++) {
        if (this.canPlaceSquare(x, y, squareSize, occupiedGrid)) {
          positions.push({ x, y })
        }
      }
    }

    return positions
  }

  private findBestPosition(squareSize: number, occupiedGrid: boolean[][]): { x: number, y: number } | null {
    const candidates: { x: number, y: number, score: number }[] = []

    for (let y = 0; y <= this.size - squareSize; y++) {
      for (let x = 0; x <= this.size - squareSize; x++) {
        if (this.canPlaceSquare(x, y, squareSize, occupiedGrid)) {
          const score = this.calculatePlacementScore(x, y, squareSize, occupiedGrid)
          candidates.push({ x, y, score })
        }
      }
    }

    if (candidates.length === 0) return null

    // Sort by score (higher is better) and return the best position
    candidates.sort((a, b) => b.score - a.score)
    return { x: candidates[0].x, y: candidates[0].y }
  }

  private canPlaceSquare(x: number, y: number, size: number, occupiedGrid: boolean[][]): boolean {
    // Check if the square fits within bounds
    if (x + size > this.size || y + size > this.size) return false

    // Check if all cells in the square are available in the original shape and not occupied
    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        if (!this.grid[y + dy][x + dx] || occupiedGrid[y + dy][x + dx]) {
          return false
        }
      }
    }

    return true
  }

  private calculatePlacementScore(x: number, y: number, size: number, occupiedGrid: boolean[][]): number {
    let score = 0

    // Prefer positions that maximize density (closer to other squares)
    let adjacentCount = 0
    let cornerCount = 0
    
    // Check all edges of the square for adjacency
    for (let i = 0; i < size; i++) {
      // Top edge
      if (y > 0 && occupiedGrid[y - 1][x + i]) adjacentCount++
      // Bottom edge  
      if (y + size < this.size && occupiedGrid[y + size][x + i]) adjacentCount++
      // Left edge
      if (x > 0 && occupiedGrid[y + i][x - 1]) adjacentCount++
      // Right edge
      if (x + size < this.size && occupiedGrid[y + i][x + size]) adjacentCount++
    }
    
    // Check corners for better packing
    const corners = [
      [x - 1, y - 1], [x + size, y - 1],
      [x - 1, y + size], [x + size, y + size]
    ]
    
    for (const [cx, cy] of corners) {
      if (cx >= 0 && cx < this.size && cy >= 0 && cy < this.size && occupiedGrid[cy][cx]) {
        cornerCount++
      }
    }

    // Higher score for more adjacent squares (better packing)
    score += adjacentCount * 20
    score += cornerCount * 10
    
    // Prefer positions closer to top-left when no adjacency (consistent starting point)
    if (adjacentCount === 0) {
      const distanceFromTopLeft = Math.sqrt(x * x + y * y)
      score += 100 - distanceFromTopLeft
    }
    
    // Slight preference for positions that leave room for more squares of the same size
    const futureSpaceScore = this.calculateFutureSpaceScore(x, y, size, occupiedGrid)
    score += futureSpaceScore * 5

    return score
  }

  private calculateFutureSpaceScore(x: number, y: number, size: number, occupiedGrid: boolean[][]): number {
    // Create a temporary grid with this square placed
    const tempGrid = occupiedGrid.map(row => [...row])
    this.markOccupied(tempGrid, x, y, size)
    
    // Count how many squares of the same size could still be placed
    let futureSquares = 0
    for (let ty = 0; ty <= this.size - size; ty++) {
      for (let tx = 0; tx <= this.size - size; tx++) {
        if (this.canPlaceSquare(tx, ty, size, tempGrid)) {
          futureSquares++
        }
      }
    }
    
    return futureSquares
  }

  private markOccupied(occupiedGrid: boolean[][], x: number, y: number, size: number): void {
    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        occupiedGrid[y + dy][x + dx] = true
      }
    }
  }
}

export function optimizeSquarePacking(
  grid: boolean[][],
  size: number,
  constraints: SquareConstraint[],
  optimizeSize: number,
  fillRemainingSpace: boolean = false
): PackingResult {
  const optimizer = new SquarePackingOptimizer(grid, size, constraints, optimizeSize, fillRemainingSpace)
  return optimizer.solve()
}
