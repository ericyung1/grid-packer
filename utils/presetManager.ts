export interface GridPreset {
  id: string
  name: string
  grid: boolean[][]
  gridSize: number
  createdAt: Date
}

const PRESETS_STORAGE_KEY = 'grid-packer-presets'

export class PresetManager {
  static savePreset(name: string, grid: boolean[][], gridSize: number): GridPreset {
    const preset: GridPreset = {
      id: Date.now().toString(),
      name: name.trim(),
      grid: grid.map(row => [...row]), // Deep copy
      gridSize,
      createdAt: new Date()
    }

    const existingPresets = this.getPresets()
    const updatedPresets = [...existingPresets, preset]
    
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets))
    return preset
  }

  static getPresets(): GridPreset[] {
    try {
      const stored = localStorage.getItem(PRESETS_STORAGE_KEY)
      if (!stored) return []
      
      const presets = JSON.parse(stored) as GridPreset[]
      // Convert createdAt back to Date objects
      return presets.map(preset => ({
        ...preset,
        createdAt: new Date(preset.createdAt)
      }))
    } catch (error) {
      console.error('Error loading presets:', error)
      return []
    }
  }

  static deletePreset(id: string): void {
    const presets = this.getPresets()
    const filteredPresets = presets.filter(preset => preset.id !== id)
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(filteredPresets))
  }

  static updatePresetName(id: string, newName: string): void {
    const presets = this.getPresets()
    const updatedPresets = presets.map(preset => 
      preset.id === id ? { ...preset, name: newName.trim() } : preset
    )
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets))
  }

  static isValidPresetName(name: string): boolean {
    const trimmed = name.trim()
    return trimmed.length > 0 && trimmed.length <= 50
  }

  static getPresetById(id: string): GridPreset | null {
    const presets = this.getPresets()
    return presets.find(preset => preset.id === id) || null
  }
}
