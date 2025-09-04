# Grid Packer - Square Packing Optimizer

A modern, beautiful web application that allows users to draw irregular shapes and optimize the placement of squares within those shapes using advanced algorithms and customizable constraints.

## ✨ Features

- **🎨 Modern SaaS Design**: Clean, professional interface inspired by Vercel and Figma
- **🖱️ Interactive Grid Drawing**: Intuitive click-and-drag drawing on responsive grids
- **📐 Flexible Square Sizes**: Support for 2×2, 3×3, 4×4, 5×5, and 6×6 squares
- **🎯 Smart Optimization**: Advanced algorithms to maximize your chosen square size
- **⚙️ Mandatory Constraints**: Set required minimum counts for specific square sizes
- **🎨 Visual Results**: Beautiful color-coded output with detailed analytics
- **📱 Responsive Design**: Seamless experience on desktop, tablet, and mobile
- **🌟 Modern UI/UX**: Glassmorphism effects, smooth animations, and gradient designs

## How to Use

1. **Set Grid Size**: Use the slider to choose your grid dimensions (10×10 to 50×50)
2. **Draw Your Shape**: Click and drag on the top grid to draw your desired shape
3. **Add Constraints**: Set mandatory square requirements (e.g., "must have 3 2×2 squares")
4. **Choose Optimization**: Select which square size you want to maximize
5. **Solve**: Click "Solve Packing" to run the optimization algorithm
6. **View Results**: See the color-coded optimal solution in the bottom grid

## 🛠️ Technology Stack

- **Framework**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **UI/UX**: Modern glassmorphism, gradients, and animations
- **Algorithm**: Custom greedy square packing optimizer
- **Deployment**: Optimized for Vercel with static export
- **Performance**: Responsive design with smooth interactions

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment

### Deploy to Vercel

1. Push your code to a GitHub repository
2. Connect your repository to Vercel
3. Vercel will automatically detect the Next.js configuration and deploy

### Manual Build

```bash
npm run build
```

The static files will be generated in the `out` directory.

## Algorithm Details

The square packing algorithm uses a greedy approach with the following strategy:

1. **Constraint Satisfaction**: First places all mandatory squares
2. **Optimization Phase**: Maximizes the target square size using best-fit placement
3. **Space Filling**: Fills remaining space with smaller squares
4. **Scoring System**: Uses position scoring based on:
   - Distance from corners/edges
   - Adjacency to existing squares
   - Random variation for diverse solutions

## Project Structure

```
grid-packer/
├── app/
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx            # Main application page
├── components/
│   ├── Grid.tsx            # Interactive grid component
│   └── ControlPanel.tsx    # Settings and controls
├── utils/
│   └── packingAlgorithm.ts # Square packing optimization
├── next.config.js          # Next.js configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── package.json           # Dependencies and scripts
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

