'use client'

import React, { useState, useEffect } from 'react'
import { SquareConstraint } from '@/utils/packingAlgorithm'
import { PresetManager, GridPreset } from '@/utils/presetManager'

interface ControlPanelProps {
  gridSize: number
  onGridSizeChange: (size: number) => void
  constraints: SquareConstraint[]
  onConstraintsChange: (constraints: SquareConstraint[]) => void
  optimizeSize: number
  onOptimizeSizeChange: (size: number) => void
  fillRemainingSpace: boolean
  onFillRemainingSpaceChange: (fill: boolean) => void
  onSolve: () => void
  onClear: () => void
  isLoading: boolean
  currentGrid: boolean[][]
  onLoadPreset: (preset: GridPreset) => void
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  gridSize,
  onGridSizeChange,
  constraints,
  onConstraintsChange,
  optimizeSize,
  onOptimizeSizeChange,
  fillRemainingSpace,
  onFillRemainingSpaceChange,
  onSolve,
  onClear,
  isLoading,
  currentGrid,
  onLoadPreset
}) => {
  const [presets, setPresets] = useState<GridPreset[]>([])
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [newPresetName, setNewPresetName] = useState('')
  const [saveError, setSaveError] = useState('')

  // Load presets on component mount
  useEffect(() => {
    setPresets(PresetManager.getPresets())
  }, [])

  const handleSavePreset = () => {
    setSaveError('')
    
    if (!PresetManager.isValidPresetName(newPresetName)) {
      setSaveError('Please enter a valid preset name (1-50 characters)')
      return
    }

    // Check if name already exists
    const existingPresets = PresetManager.getPresets()
    if (existingPresets.some(preset => preset.name.toLowerCase() === newPresetName.toLowerCase())) {
      setSaveError('A preset with this name already exists')
      return
    }

    try {
      const savedPreset = PresetManager.savePreset(newPresetName, currentGrid, gridSize)
      setPresets([...presets, savedPreset])
      setNewPresetName('')
      setShowSaveDialog(false)
      setSaveError('')
    } catch (error) {
      setSaveError('Failed to save preset. Please try again.')
    }
  }

  const handleDeletePreset = (id: string) => {
    PresetManager.deletePreset(id)
    setPresets(presets.filter(preset => preset.id !== id))
  }

  const handleLoadPreset = (preset: GridPreset) => {
    onLoadPreset(preset)
  }

  const isGridEmpty = () => {
    return currentGrid.every(row => row.every(cell => !cell))
  }
  const addConstraint = () => {
    const newConstraint: SquareConstraint = {
      size: 2,
      count: 1,
      isMandatory: true
    }
    onConstraintsChange([...constraints, newConstraint])
  }

  const updateConstraint = (index: number, updates: Partial<SquareConstraint>) => {
    const newConstraints = [...constraints]
    newConstraints[index] = { ...newConstraints[index], ...updates }
    onConstraintsChange(newConstraints)
  }

  const removeConstraint = (index: number) => {
    const newConstraints = constraints.filter((_, i) => i !== index)
    onConstraintsChange(newConstraints)
  }

  return (
    <div className="modern-card p-6 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Configuration</h2>
            <p className="text-sm text-slate-600">Customize your optimization settings</p>
          </div>
        </div>
      </div>
      
      {/* Grid Size */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-slate-700">Grid Size</label>
          <span className="text-sm font-mono text-slate-900 bg-slate-100 px-2 py-1 rounded-md">
            {gridSize}×{gridSize}
          </span>
        </div>
        <input
          type="range"
          min="10"
          max="50"
          value={gridSize}
          onChange={(e) => onGridSizeChange(Number(e.target.value))}
          className="modern-range"
        />
        <div className="flex justify-between text-xs text-slate-500">
          <span>10×10</span>
          <span>50×50</span>
        </div>
      </div>

      {/* Optimization Target */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-700">
          Optimization Target
        </label>
        <select
          value={optimizeSize}
          onChange={(e) => onOptimizeSizeChange(Number(e.target.value))}
          className="modern-select"
        >
          {[2, 3, 4, 5, 6].map(size => (
            <option key={size} value={size}>Maximize {size}×{size} squares</option>
          ))}
        </select>
      </div>

      {/* Constraints */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <label className="text-sm font-medium text-slate-700">Mandatory Constraints</label>
            <p className="text-xs text-slate-500">Force specific square sizes to be included</p>
          </div>
          <button
            onClick={addConstraint}
            className="px-3 py-1.5 text-xs bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-sm"
          >
            + Add
          </button>
        </div>
        
        {constraints.length === 0 && (
          <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl text-center bg-slate-50/50">
            <svg className="w-8 h-8 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <p className="text-sm text-slate-600 font-medium">No constraints set</p>
            <p className="text-xs text-slate-500">Click "Add" to require specific square sizes</p>
          </div>
        )}
        
        <div className="space-y-3">
          {constraints.map((constraint, index) => (
            <div key={index} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-purple-100 rounded-md flex items-center justify-center">
                    <span className="text-xs font-bold text-purple-600">{constraint.size}</span>
                  </div>
                  <span className="text-sm font-medium text-slate-800">
                    Require {constraint.count} × {constraint.size}×{constraint.size} square{constraint.count > 1 ? 's' : ''}
                  </span>
                </div>
                <button
                  onClick={() => removeConstraint(index)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded-md transition-all duration-200"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-600 font-medium mb-1">Square Size</label>
                  <select
                    value={constraint.size}
                    onChange={(e) => updateConstraint(index, { size: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-900"
                  >
                    {[2, 3, 4, 5, 6].map(size => (
                      <option key={size} value={size}>{size}×{size}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs text-slate-600 font-medium mb-1">Count Required</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={constraint.count}
                    onChange={(e) => updateConstraint(index, { count: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-900"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fill Remaining Space Option */}
      <div className="space-y-3">
        <label className="flex items-start space-x-3 cursor-pointer">
          <div className="flex items-center h-5">
            <input
              type="checkbox"
              checked={fillRemainingSpace}
              onChange={(e) => onFillRemainingSpaceChange(e.target.checked)}
              className="w-4 h-4 text-indigo-600 bg-white border-slate-300 rounded focus:ring-indigo-500 focus:ring-2"
            />
          </div>
          <div className="flex-1">
            <span className="text-sm font-medium text-slate-700">Fill remaining space</span>
            <p className="text-xs text-slate-500 mt-1">
              Use smaller squares to fill any leftover areas after placing target and mandatory squares
            </p>
          </div>
        </label>
      </div>

      {/* Preset Management */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <label className="text-sm font-medium text-slate-700">Grid Presets</label>
            <p className="text-xs text-slate-500">Save and load your grid configurations</p>
          </div>
          <button
            onClick={() => setShowSaveDialog(true)}
            disabled={isGridEmpty()}
            className="px-3 py-1.5 text-xs bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            💾 Save
          </button>
        </div>

        {/* Save Dialog */}
        {showSaveDialog && (
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">Preset Name</label>
              <input
                type="text"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="Enter preset name..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-slate-900"
                maxLength={50}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSavePreset()
                  } else if (e.key === 'Escape') {
                    setShowSaveDialog(false)
                    setNewPresetName('')
                    setSaveError('')
                  }
                }}
              />
              {saveError && (
                <p className="text-xs text-red-600 mt-1">{saveError}</p>
              )}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={handleSavePreset}
                className="flex-1 px-3 py-2 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 font-medium"
              >
                Save Preset
              </button>
              <button
                onClick={() => {
                  setShowSaveDialog(false)
                  setNewPresetName('')
                  setSaveError('')
                }}
                className="flex-1 px-3 py-2 text-xs bg-slate-300 text-slate-700 rounded-lg hover:bg-slate-400 transition-all duration-200 font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Presets List */}
        {presets.length === 0 ? (
          <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl text-center bg-slate-50/50">
            <svg className="w-8 h-8 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <p className="text-sm text-slate-600 font-medium">No saved presets</p>
            <p className="text-xs text-slate-500">Draw a shape and click "Save" to create your first preset</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {presets.map((preset) => (
              <div key={preset.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-sm flex-shrink-0"></div>
                      <span className="text-sm font-medium text-slate-800 truncate">{preset.name}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {preset.gridSize}×{preset.gridSize} • {new Date(preset.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleLoadPreset(preset)}
                      className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-all duration-200"
                      title="Load preset"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeletePreset(preset.id)}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-all duration-200"
                      title="Delete preset"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-4 border-t border-slate-200">
        <button
          onClick={onSolve}
          disabled={isLoading}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed relative flex items-center justify-center"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Optimizing...
            </>
          ) : (
            <>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Solve Packing
            </>
          )}
        </button>
        
        <button
          onClick={onClear}
          className="btn-secondary w-full flex items-center justify-center"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Clear Grid
        </button>
      </div>

      {/* Quick Guide */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
        <div className="flex items-start space-x-3">
          <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-900 mb-2">Quick Guide</h4>
            <div className="text-xs text-blue-700 space-y-1">
              <p>• Draw your shape on the input grid above</p>
              <p>• Set constraints for required square sizes</p>
              <p>• Choose your optimization target</p>
              <p>• Click "Solve Packing" to see results</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ControlPanel
